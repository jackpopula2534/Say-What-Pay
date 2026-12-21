import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { CNY, CURRENCIES } from '../core/currencies';
import { applyPayment } from '../core/planner';
import { fetchRateToThb, LiveRate, RateSource, rateSourceOf } from '../core/rates';
import type { Category, Counts, Currency, HistoryEntry, PayOption } from '../core/types';

const KEY = 'payabroad/v1';

type RateMode = 'auto' | 'mine';
type RateCfg = { mode: RateMode; myRate: number; live?: LiveRate };

interface Persisted {
  currencyCode: string;
  /** กระเป๋าเงินแยกตามสกุลเงิน */
  wallets: Record<string, Counts>;
  rates: Record<string, RateCfg>;
  history: HistoryEntry[];
}

/** ข้อมูลรุ่นแรก (สกุลเงินเดียว) → รุ่นหลายสกุลเงิน */
function migrate(raw: Record<string, unknown>): Partial<Persisted> {
  if (raw.wallets) {
    const data = raw as Partial<Persisted>;
    const rates: Record<string, RateCfg> = {};
    for (const [k, v] of Object.entries(data.rates ?? {})) rates[k] = { ...v, mode: v.mode === 'mine' ? 'mine' : 'auto' };
    return { ...data, rates };
  }
  return {
    currencyCode: 'CNY',
    wallets: { CNY: (raw.wallet as Counts) ?? {} },
    rates: { CNY: { mode: raw.rateMode === 'mine' ? 'mine' : 'auto', myRate: (raw.myRate as number) ?? CNY.sampleRateToThb } },
    history: (raw.history as HistoryEntry[]) ?? [],
  };
}

/** การจ่ายเงินที่กำลังทำอยู่ (ไม่บันทึกลงเครื่องจนกว่าจะยืนยัน) */
export interface Session {
  amount: number;
  heard?: string;
  heardTh?: string;
  confidence?: number;
  option?: PayOption;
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
  confirmPayment: (option: PayOption, changeReceived: number) => void;
  setLastCategory: (c: Category) => void;
}

const empty: Persisted = { currencyCode: 'CNY', wallets: {}, rates: {}, history: [] };
const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<Persisted>(empty);
  const [ready, setReady] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [lastId, setLastId] = useState<string | null>(null);
  const loaded = useRef(false);
  const currency = CURRENCIES[data.currencyCode] ?? CNY;
  const code = currency.code;
  const wallet = useMemo(() => data.wallets[code] ?? {}, [data.wallets, code]);
  const rateCfg: RateCfg = data.rates[code] ?? { mode: 'auto', myRate: currency.sampleRateToThb };
  const [rateLoading, setRateLoading] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) setData({ ...empty, ...migrate(JSON.parse(raw) as Record<string, unknown>) });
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

  const confirmPayment = useCallback(
    (opt: PayOption, changeReceived: number) => {
      if (!session) return;
      const entry: HistoryEntry = {
        id: `${Date.now()}-${Math.round(Math.random() * 1e6)}`,
        at: Date.now(),
        currency: currency.code,
        amount: session.amount,
        paid: opt.paid,
        changeExpected: opt.change,
        changeReceived,
        rate,
        category: 'food',
        heard: session.heard,
      };
      setData((d) => ({
        ...d,
        wallets: { ...d.wallets, [code]: applyPayment(d.wallets[code] ?? {}, opt.pieces, changeReceived, currency) },
        history: [entry, ...d.history],
      }));
      setLastId(entry.id);
    },
    [session, currency, code, rate],
  );

  const setLastCategory = useCallback(
    (c: Category) => {
      setData((d) => ({ ...d, history: d.history.map((h) => (h.id === lastId ? { ...h, category: c } : h)) }));
    },
    [lastId],
  );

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
      setLastCategory,
    }),
    [data, wallet, rateCfg.mode, rateCfg.myRate, rateCfg.live, rateSource, rateLoading, refreshRate, ready, currency, rate, session, lastId, setCount, addCounts, setRate, setCurrency, confirmPayment, setLastCategory],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore must be used inside StoreProvider');
  return s;
}
