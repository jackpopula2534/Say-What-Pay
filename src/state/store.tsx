import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { CNY, CURRENCIES } from '../core/currencies';
import { applyPayment, applyPaymentPieces, changePiecesOf, replaceChange, totalOf } from '../core/planner';
import { fetchRateToThb, LiveRate, RateSource, rateSourceOf } from '../core/rates';
import { deleteTripIn, hideTripIn, resolveMainTrip, unhideTripIn } from '../core/trips';
import type { Attachment, Category, Counts, Currency, HistoryEntry, PayOption, Place, Trip } from '../core/types';

const KEY = 'payabroad/v1';

type RateMode = 'auto' | 'mine';
type RateCfg = { mode: RateMode; myRate: number; live?: LiveRate };

interface Persisted {
  currencyCode: string;
  /** กระเป๋าเงินแยกตามสกุลเงิน */
  wallets: Record<string, Counts>;
  rates: Record<string, RateCfg>;
  history: HistoryEntry[];
  trips: Trip[];
  /** ทริปหลัก: รายจ่ายใหม่บันทึกลงทริปนี้อัตโนมัติ */
  mainTripId: string | null;
}

/** ข้อมูลรุ่นแรก (สกุลเงินเดียว) → รุ่นหลายสกุลเงิน */
function migrate(raw: Record<string, unknown>): Partial<Persisted> {
  if (raw.wallets) {
    const data = raw as Partial<Persisted>;
    const rates: Record<string, RateCfg> = {};
    for (const [k, v] of Object.entries(data.rates ?? {})) rates[k] = { ...v, mode: v.mode === 'mine' ? 'mine' : 'auto' };
    return { ...data, rates, trips: Array.isArray(data.trips) ? data.trips : [], mainTripId: data.mainTripId ?? null };
  }
  return {
    currencyCode: 'CNY',
    wallets: { CNY: (raw.wallet as Counts) ?? {} },
    rates: { CNY: { mode: raw.rateMode === 'mine' ? 'mine' : 'auto', myRate: (raw.myRate as number) ?? CNY.sampleRateToThb } },
    history: (raw.history as HistoryEntry[]) ?? [],
    trips: [],
    mainTripId: null,
  };
}

/** การจ่ายเงินที่กำลังทำอยู่ (ไม่บันทึกลงเครื่องจนกว่าจะยืนยัน) */
export interface Session {
  amount: number;
  heard?: string;
  heardTh?: string;
  confidence?: number;
  option?: PayOption;
  /** ทริปที่เลือกเฉพาะการจ่ายครั้งนี้ (undefined = ใช้ทริปหลัก, null = ไม่ลงทริป) */
  tripId?: string | null;
  /** undefined = ยังไม่เคยลองหา (ให้ใส่อัตโนมัติได้), null = ผู้ใช้เลือกไม่ระบุ */
  place?: Place | null;
  attachments?: Attachment[];
}

interface Store {
  history: HistoryEntry[];
  wallet: Counts;
  rateMode: RateMode;
  myRate: number;
  /** ที่มาของอัตราที่ใช้อยู่: ของฉัน / อ้างอิงล่าสุด / อ้างอิงเก่าเกิน 24 ชม. / ค่าตัวอย่าง */
  rateSource: RateSource;
  liveRate?: LiveRate;
  rateLoading: boolean;
  refreshRate: () => Promise<boolean>;
  ready: boolean;
  /** เปิดข้อมูลที่บันทึกไว้ไม่ได้ (ไฟล์เสีย) — แอปเริ่มข้อมูลใหม่ และเก็บสำเนาข้อมูลเดิมไว้ที่ key สำรอง */
  loadFailed: boolean;
  currency: Currency;
  rate: number;
  session: Session | null;
  lastEntry: HistoryEntry | null;
  setCount: (id: string, count: number) => void;
  addCounts: (add: Counts) => void;
  setRate: (mode: RateMode, myRate?: number) => void;
  setCurrency: (code: string) => void;
  startSession: (s: Session) => void;
  updateSession: (patch: Partial<Session>) => void;
  clearSession: () => void;
  /** extra.pieces = ธนบัตร/เหรียญที่นับได้จริง, extra.pending = ยังไม่ได้รับเงินทอน */
  confirmPayment: (option: PayOption, changeReceived: number, extra?: { pieces?: Counts; pending?: boolean }) => void;
  /** บันทึก/แก้เงินทอนของรายการที่มีอยู่ ตามธนบัตร/เหรียญที่นับได้ ({} = ไม่ได้รับ) แล้วปรับกระเป๋าให้ตรง */
  resolveChange: (entryId: string, pieces: Counts) => void;
  setLastCategory: (c: Category) => void;
  trips: Trip[];
  /** ทริปหลักที่ยังใช้งานได้ (null ถ้าไม่มีหรือจบไปแล้ว) */
  mainTrip: Trip | null;
  /** ทริปที่การจ่ายครั้งนี้จะบันทึกลง */
  sessionTrip: Trip | null;
  updateEntry: (id: string, patch: Partial<HistoryEntry>) => void;
  createTrip: (input: Pick<Trip, 'name' | 'currency' | 'startAt' | 'endAt' | 'budgetThb'>, makeMain: boolean) => string;
  updateTrip: (id: string, patch: Partial<Trip>) => void;
  setMainTrip: (id: string | null) => void;
  endTrip: (id: string) => void;
  reopenTrip: (id: string) => void;
  /** ซ่อนทริป (กู้กลับได้) — lastHidden ใช้แสดงแถบ "เลิกทำ" */
  hideTrip: (id: string) => void;
  unhideTrip: (id: string) => void;
  lastHidden: { id: string; name: string } | null;
  clearLastHidden: () => void;
  /** ทริปที่เพิ่งกดจบ ใช้แสดงแถบ "เลิกทำ" (เลิกทำแล้วทริปกลับมาเดินทางต่อ และทริปหลักกลับเป็นค่าเดิม) */
  lastEnded: { id: string; name: string; mainTripId: string | null } | null;
  undoEndTrip: () => void;
  clearLastEnded: () => void;
  /** ลบทริปถาวร คืนรายจ่ายที่ถูกลบไปด้วย (ใช้ลบไฟล์แนบต่อ) */
  deleteTrip: (id: string, withEntries: boolean) => HistoryEntry[];
}

const empty: Persisted = { currencyCode: 'CNY', wallets: {}, rates: {}, history: [], trips: [], mainTripId: null };
const newId = () => `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<Persisted>(empty);
  const [ready, setReady] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [lastId, setLastId] = useState<string | null>(null);
  const loaded = useRef(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [lastHidden, setLastHidden] = useState<{ id: string; name: string } | null>(null);
  const [lastEnded, setLastEnded] = useState<{ id: string; name: string; mainTripId: string | null } | null>(null);
  const dataRef = useRef(data);
  dataRef.current = data;
  const currency = CURRENCIES[data.currencyCode] ?? CNY;
  const code = currency.code;
  const wallet = useMemo(() => data.wallets[code] ?? {}, [data.wallets, code]);
  const rateCfg: RateCfg = data.rates[code] ?? { mode: 'auto', myRate: currency.sampleRateToThb };
  const [rateLoading, setRateLoading] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then(async (raw) => {
        if (!raw) return;
        try {
          setData({ ...empty, ...migrate(JSON.parse(raw) as Record<string, unknown>) });
        } catch {
          // ข้อมูลเสีย: เก็บสำเนาดิบไว้ก่อนที่การบันทึกครั้งถัดไปจะเขียนทับ แล้วแจ้งผู้ใช้
          await AsyncStorage.setItem(`${KEY}:corrupt-${Date.now()}`, raw).catch(() => undefined);
          setLoadFailed(true);
        }
      })
      .catch(() => undefined)
      .finally(() => {
        loaded.current = true;
        setReady(true);
      });
  }, []);

  useEffect(() => {
    if (loaded.current) AsyncStorage.setItem(KEY, JSON.stringify(data)).catch(() => undefined);
  }, [data]);

  const setCount = useCallback((id: string, count: number) => {
    setData((d) => ({ ...d, wallets: { ...d.wallets, [code]: { ...(d.wallets[code] ?? {}), [id]: Math.max(0, Math.min(999, Math.floor(count) || 0)) } } }));
  }, [code]);

  const addCounts = useCallback((add: Counts) => {
    setData((d) => {
      const next = { ...(d.wallets[code] ?? {}) };
      for (const id of Object.keys(add)) next[id] = (next[id] ?? 0) + add[id];
      return { ...d, wallets: { ...d.wallets, [code]: next } };
    });
  }, [code]);

  const setRate = useCallback((mode: RateMode, myRate?: number) => {
    setData((d) => {
      const prev: RateCfg = d.rates[code] ?? { mode: 'auto', myRate: currency.sampleRateToThb };
      return { ...d, rates: { ...d.rates, [code]: { ...prev, mode, myRate: myRate && myRate > 0 ? myRate : prev.myRate } } };
    });
  }, [code, currency]);

  const setCurrency = useCallback((next: string) => {
    if (!CURRENCIES[next]) return;
    setSession(null);
    setData((d) => ({ ...d, currencyCode: next }));
  }, []);

  const refreshRate = useCallback(async () => {
    setRateLoading(true);
    const live = await fetchRateToThb(code);
    setRateLoading(false);
    if (!live) return false;
    setData((d) => {
      const prev: RateCfg = d.rates[code] ?? { mode: 'auto', myRate: currency.sampleRateToThb };
      return { ...d, rates: { ...d.rates, [code]: { ...prev, live } } };
    });
    return true;
  }, [code, currency]);

  // ดึงอัตราอ้างอิงเมื่อเปิดแอปและเมื่อเปลี่ยนสกุลเงิน (ล้มเหลวได้ เช่น ออฟไลน์ — ใช้ค่าล่าสุดที่เก็บไว้)
  useEffect(() => {
    if (ready) refreshRate();
  }, [ready, refreshRate]);

  const rateSource = rateSourceOf(rateCfg.mode, rateCfg.live, Date.now());
  const rate = rateCfg.mode === 'mine' ? rateCfg.myRate : rateCfg.live?.rate ?? currency.sampleRateToThb;

  const mainTrip = useMemo(() => resolveMainTrip(data.trips, data.mainTripId), [data.trips, data.mainTripId]);
  const sessionTrip = useMemo(() => (session?.tripId === undefined ? mainTrip : resolveMainTrip(data.trips, session.tripId)), [session?.tripId, mainTrip, data.trips]);

  const confirmPayment = useCallback(
    (opt: PayOption, changeReceived: number, extra?: { pieces?: Counts; pending?: boolean }) => {
      if (!session) return;
      const pending = !!extra?.pending;
      const pieces = pending ? undefined : extra?.pieces;
      const entry: HistoryEntry = {
        id: newId(),
        at: Date.now(),
        currency: currency.code,
        amount: session.amount,
        paid: opt.paid,
        changeExpected: opt.change,
        changeReceived: pending ? 0 : pieces ? totalOf(pieces, currency) : changeReceived,
        paidPieces: opt.pieces,
        ...(pieces ? { changePieces: pieces } : {}),
        ...(pending ? { changePending: true } : {}),
        rate,
        category: 'food',
        heard: session.heard,
        place: session.place ?? undefined,
        attachments: session.attachments,
        tripId: sessionTrip?.id,
      };
      setData((d) => ({
        ...d,
        wallets: { ...d.wallets, [code]: pending ? applyPaymentPieces(d.wallets[code] ?? {}, opt.pieces, {}) : pieces ? applyPaymentPieces(d.wallets[code] ?? {}, opt.pieces, pieces) : applyPayment(d.wallets[code] ?? {}, opt.pieces, changeReceived, currency) },
        history: [entry, ...d.history],
      }));
      setLastId(entry.id);
    },
    [session, currency, code, rate, sessionTrip],
  );

  const resolveChange = useCallback((entryId: string, pieces: Counts) => {
    setData((d) => {
      const entry = d.history.find((h) => h.id === entryId);
      const cur = entry && CURRENCIES[entry.currency];
      if (!entry || !cur) return d;
      const clean: Counts = {};
      for (const den of cur.denominations) if ((pieces[den.id] ?? 0) > 0) clean[den.id] = Math.floor(pieces[den.id]);
      const next: HistoryEntry = { ...entry, changeReceived: totalOf(clean, cur), changePieces: clean };
      delete next.changePending;
      return {
        ...d,
        wallets: { ...d.wallets, [entry.currency]: replaceChange(d.wallets[entry.currency] ?? {}, changePiecesOf(entry, cur), clean) },
        history: d.history.map((h) => (h.id === entryId ? next : h)),
      };
    });
  }, []);

  const setLastCategory = useCallback(
    (c: Category) => {
      setData((d) => ({ ...d, history: d.history.map((h) => (h.id === lastId ? { ...h, category: c } : h)) }));
    },
    [lastId],
  );

  const updateEntry = useCallback((id: string, patch: Partial<HistoryEntry>) => {
    setData((d) => ({ ...d, history: d.history.map((h) => (h.id === id ? { ...h, ...patch } : h)) }));
  }, []);

  const createTrip = useCallback((input: Pick<Trip, 'name' | 'currency' | 'startAt' | 'endAt' | 'budgetThb'>, makeMain: boolean) => {
    const trip: Trip = { ...input, name: input.name.trim(), id: newId(), createdAt: Date.now() };
    setData((d) => ({ ...d, trips: [trip, ...d.trips], mainTripId: makeMain || !resolveMainTrip(d.trips, d.mainTripId) ? trip.id : d.mainTripId }));
    return trip.id;
  }, []);

  const updateTrip = useCallback((id: string, patch: Partial<Trip>) => {
    setData((d) => ({ ...d, trips: d.trips.map((t) => (t.id === id ? { ...t, ...patch, id: t.id } : t)) }));
  }, []);

  const setMainTrip = useCallback((id: string | null) => {
    setData((d) => ({ ...d, mainTripId: id }));
  }, []);

  /** จบทริป: ไม่รับรายจ่ายใหม่ ถ้าเป็นทริปหลักให้ย้ายทริปหลักไปทริปที่ยังเดินทางอยู่ (ถ้ามี) */
  const endTrip = useCallback((id: string) => {
    const before = dataRef.current;
    const trip = before.trips.find((t) => t.id === id);
    if (trip && !trip.endedAt) setLastEnded({ id, name: trip.name, mainTripId: before.mainTripId });
    setData((d) => {
      const trips = d.trips.map((t) => (t.id === id ? { ...t, endedAt: Date.now() } : t));
      const next = d.mainTripId === id ? trips.find((t) => !t.endedAt)?.id ?? null : d.mainTripId;
      return { ...d, trips, mainTripId: next };
    });
  }, []);

  const undoEndTrip = useCallback(() => {
    setLastEnded((last) => {
      if (last) setData((d) => ({ ...d, trips: d.trips.map((t) => (t.id === last.id ? { ...t, endedAt: undefined } : t)), mainTripId: last.mainTripId }));
      return null;
    });
  }, []);
  const clearLastEnded = useCallback(() => setLastEnded(null), []);

  const reopenTrip = useCallback((id: string) => {
    setData((d) => ({ ...d, trips: d.trips.map((t) => (t.id === id ? { ...t, endedAt: undefined } : t)), mainTripId: resolveMainTrip(d.trips, d.mainTripId) ? d.mainTripId : id }));
  }, []);

  const hideTrip = useCallback((id: string) => {
    const trip = dataRef.current.trips.find((t) => t.id === id);
    if (!trip) return;
    setData((d) => ({ ...d, ...hideTripIn(d.trips, d.mainTripId, id, Date.now()) }));
    setLastHidden({ id, name: trip.name });
  }, []);

  const unhideTrip = useCallback((id: string) => {
    setData((d) => ({ ...d, ...unhideTripIn(d.trips, d.mainTripId, id) }));
    setLastHidden((h) => (h?.id === id ? null : h));
  }, []);

  const clearLastHidden = useCallback(() => setLastHidden(null), []);

  const deleteTrip = useCallback((id: string, withEntries: boolean) => {
    const d = dataRef.current;
    const r = deleteTripIn(d.trips, d.history, d.mainTripId, id, withEntries);
    setData((cur) => {
      const x = deleteTripIn(cur.trips, cur.history, cur.mainTripId, id, withEntries);
      return { ...cur, trips: x.trips, history: x.history, mainTripId: x.mainTripId };
    });
    setLastHidden((h) => (h?.id === id ? null : h));
    return r.removed;
  }, []);

  const value = useMemo<Store>(
    () => ({
      history: data.history,
      wallet,
      rateMode: rateCfg.mode,
      myRate: rateCfg.myRate,
      rateSource,
      liveRate: rateCfg.live,
      rateLoading,
      refreshRate,
      ready,
      loadFailed,
      currency,
      rate,
      session,
      lastEntry: data.history.find((h) => h.id === lastId) ?? null,
      setCount,
      addCounts,
      setRate,
      setCurrency,
      startSession: setSession,
      updateSession: (patch) => setSession((s) => (s ? { ...s, ...patch } : s)),
      clearSession: () => setSession(null),
      confirmPayment,
      resolveChange,
      setLastCategory,
      trips: data.trips,
      mainTrip,
      sessionTrip,
      updateEntry,
      createTrip,
      updateTrip,
      setMainTrip,
      endTrip,
      reopenTrip,
      hideTrip,
      unhideTrip,
      lastHidden,
      clearLastHidden,
      lastEnded,
      undoEndTrip,
      clearLastEnded,
      deleteTrip,
    }),
    [data, wallet, rateCfg.mode, rateCfg.myRate, rateCfg.live, rateSource, rateLoading, refreshRate, ready, loadFailed, currency, rate, session, lastId, setCount, addCounts, setRate, setCurrency, confirmPayment, resolveChange, setLastCategory, mainTrip, sessionTrip, updateEntry, createTrip, updateTrip, setMainTrip, endTrip, reopenTrip, hideTrip, unhideTrip, lastHidden, clearLastHidden, lastEnded, undoEndTrip, clearLastEnded, deleteTrip],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore must be used inside StoreProvider');
  return s;
}
