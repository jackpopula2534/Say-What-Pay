import type { Counts, Currency, Denomination, PayOption, PlanKind } from './types';

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

export function totalOf(counts: Counts, currency: Currency): number {
  return currency.denominations.reduce((sum, d) => sum + (counts[d.id] ?? 0) * d.value, 0);
}

export function pieceCount(counts: Counts): number {
  return Object.values(counts).reduce((a, b) => a + b, 0);
}

/** แตกจำนวนเงินเป็นชุดธนบัตร/เหรียญแบบใช้ชิ้นน้อย (ใช้แสดงตัวอย่างเงินทอน) */
export function breakdown(amount: number, currency: Currency): Counts {
  const out: Counts = {};
  let rest = amount;
  for (const d of currency.denominations) {
    const n = Math.floor(rest / d.value);
    if (n > 0) {
      out[d.id] = n;
      rest -= n * d.value;
    }
  }
  return out;
}

/**
 * หาชุดเงินที่ใช้ชิ้นน้อยที่สุดสำหรับทุกยอดรวมที่เป็นไปได้ จากเงินที่มีจริง
 * best[x] = จำนวนชิ้นน้อยสุดที่รวมได้ x หน่วย (หรือ -1 ถ้าทำไม่ได้)
 */
function reach(items: Denomination[], unit: number, cap: number) {
  const size = Math.floor(cap / unit);
  const best = new Int32Array(size + 1).fill(-1);
  const from = new Int32Array(size + 1).fill(-1);
  const via = new Int16Array(size + 1).fill(-1);
  best[0] = 0;
  items.forEach((it, idx) => {
    const v = it.value / unit;
    for (let x = size; x >= v; x--) {
      const p = best[x - v];
      if (p >= 0 && (best[x] < 0 || p + 1 < best[x])) {
        best[x] = p + 1;
        from[x] = x - v;
        via[x] = idx;
      }
    }
  });
  const trace = (x: number): Counts => {
    const out: Counts = {};
    while (x > 0) {
      const it = items[via[x]];
      out[it.id] = (out[it.id] ?? 0) + 1;
      x = from[x];
    }
    return out;
  };
  return { best, size, trace };
}

function expand(wallet: Counts, denoms: Denomination[]): Denomination[] {
  const items: Denomination[] = [];
  for (const d of denoms) for (let i = 0; i < (wallet[d.id] ?? 0); i++) items.push(d);
  return items;
}

function option(kind: PlanKind, pieces: Counts, amount: number, currency: Currency): PayOption {
  const paid = totalOf(pieces, currency);
  return { kind, pieces, pieceCount: pieceCount(pieces), paid, change: paid - amount, changePieces: breakdown(paid - amount, currency) };
}

const signature = (c: Counts) =>
  Object.keys(c).filter((k) => c[k] > 0).sort().map((k) => `${k}:${c[k]}`).join(',');

/**
 * แนะนำวิธีจ่ายจากเงินสดที่ผู้ใช้มีจริง เรียงจากดีที่สุด:
 *  exact   = จ่ายพอดี ใช้ชิ้นน้อยที่สุด
 *  closest = จ่ายเกินน้อยที่สุด (เมื่อจ่ายพอดีไม่ได้)
 *  single  = ธนบัตรใบเดียวที่เล็กที่สุดที่พอจ่าย
 *  notes   = ใช้ธนบัตรล้วน จ่ายเกินน้อยที่สุด
 * คืน [] เมื่อเงินไม่พอ หรือยอดไม่ถูกต้อง
 */
export function planPayment(amount: number, wallet: Counts, currency: Currency): PayOption[] {
  if (!Number.isFinite(amount) || amount <= 0) return [];
  const total = totalOf(wallet, currency);
  if (amount > total) return [];
  // คิดจากเงินที่มีจริง เช่น กระเป๋าที่มีแต่ธนบัตรวอนไม่ต้องไล่ทีละ 1 วอน
  const available = currency.denominations.filter((d) => (wallet[d.id] ?? 0) > 0);
  const unit = available.map((d) => d.value).reduce(gcd);
  const target = Math.ceil(amount / unit);
  const options: PayOption[] = [];
  const seen = new Set<string>();
  const add = (kind: PlanKind, pieces: Counts) => {
    const sig = signature(pieces);
    if (!sig || seen.has(sig)) return;
    seen.add(sig);
    options.push(option(kind, pieces, amount, currency));
  };

  // ถ้าจ่ายเกินตั้งแต่ชิ้นใหญ่สุดขึ้นไป ยังหยิบออกได้อีกอย่างน้อยหนึ่งชิ้น
  const cap = Math.ceil(amount) + available[0].value - 1;
  const all = reach(expand(wallet, available), unit, Math.min(total, cap));
  for (let x = target; x <= all.size; x++) {
    if (all.best[x] >= 0) {
      add(x * unit === amount ? 'exact' : 'closest', all.trace(x));
      break;
    }
  }

  const notes = available.filter((d) => d.kind === 'note');
  const single = [...notes].sort((a, b) => a.value - b.value).find((d) => d.value >= amount);
  if (single) add('single', { [single.id]: 1 });

  const noteItems = expand(wallet, notes);
  const noteTotal = noteItems.reduce((s, d) => s + d.value, 0);
  if (noteTotal >= amount) {
    const noteUnit = notes.map((d) => d.value).reduce(gcd);
    const r = reach(noteItems, noteUnit, Math.min(noteTotal, cap));
    for (let x = Math.ceil(amount / noteUnit); x <= r.size; x++) {
      if (r.best[x] >= 0) {
        add('notes', r.trace(x));
        break;
      }
    }
  }
  return options;
}

/**
 * แตกยอดเป็นชุดธนบัตร/เหรียญตัวอย่าง (ไม่จำกัดตามเงินในกระเป๋า)
 * ใช้แสดงให้ดูหรือศึกษาวิธีหยิบเงินแม้ยังไม่ได้เพิ่มเงินในกระเป๋าหรือเงินในกระเป๋าไม่พอ
 */
export function planIdeal(amount: number, currency: Currency): PayOption | null {
  if (!Number.isFinite(amount) || amount <= 0) return null;
  const unit = currency.denominations.map((d) => d.value).reduce(gcd);
  const rounded = Math.ceil(amount / unit) * unit;
  const pieces = breakdown(rounded, currency);
  if (pieceCount(pieces) === 0) return null;
  return option(rounded === amount ? 'exact' : 'closest', pieces, amount, currency);
}

/** กระเป๋าเงินหลังจ่าย: หักเงินที่ยื่นให้ แล้วเพิ่มเงินทอนที่ได้รับจริง */
export function applyPayment(wallet: Counts, paidPieces: Counts, changeReceived: number, currency: Currency): Counts {
  const next: Counts = { ...wallet };
  for (const id of Object.keys(paidPieces)) next[id] = Math.max(0, (next[id] ?? 0) - paidPieces[id]);
  const change = breakdown(Math.max(0, changeReceived), currency);
  for (const id of Object.keys(change)) next[id] = (next[id] ?? 0) + change[id];
  return next;
}

/** รวมสองชุดเงิน (sign = -1 คือหักออก) ไม่ให้ติดลบ และตัดรายการที่เป็นศูนย์ทิ้ง */
export function mergeCounts(a: Counts, b: Counts, sign: 1 | -1 = 1): Counts {
  const out: Counts = { ...a };
  for (const id of Object.keys(b)) out[id] = Math.max(0, (out[id] ?? 0) + sign * (b[id] ?? 0));
  for (const id of Object.keys(out)) if (!out[id]) delete out[id];
  return out;
}

/** ชุดเงินทอนของรายการ: ใช้ที่นับจริงถ้ามี ไม่งั้นประมาณจากยอดที่ได้รับ (รายการที่ยังรอทอนถือว่ายังไม่ได้อะไร) */
export function changePiecesOf(entry: { changeReceived: number; changePieces?: Counts; changePending?: boolean }, currency: Currency): Counts {
  if (entry.changePending) return {};
  return entry.changePieces ?? breakdown(Math.max(0, entry.changeReceived), currency);
}

/** หักเงินที่จ่ายออกจากกระเป๋า แล้วบวกเงินทอนตามธนบัตร/เหรียญที่นับได้จริง */
export function applyPaymentPieces(wallet: Counts, paidPieces: Counts, changePieces: Counts): Counts {
  return mergeCounts(mergeCounts(wallet, paidPieces, -1), changePieces);
}

/** แก้เงินทอนย้อนหลัง: ถอนชุดเดิมออกจากกระเป๋า แล้วใส่ชุดใหม่ */
export function replaceChange(wallet: Counts, oldPieces: Counts, newPieces: Counts): Counts {
  return mergeCounts(mergeCounts(wallet, oldPieces, -1), newPieces);
}

/** ยอดเงินทอนที่ยังรอรับของสกุลเงินหนึ่ง */
export function pendingChangeTotal(history: { currency: string; changeExpected: number; changePending?: boolean }[], code: string): number {
  return history.reduce((sum, h) => (h.changePending && h.currency === code ? sum + h.changeExpected : sum), 0);
}

/** เทียบเงินทอนที่นับได้กับที่ควรได้ */
export function changeDiff(received: number, expected: number): { state: 'none' | 'exact' | 'short' | 'over'; diff: number } {
  if (received <= 0) return { state: 'none', diff: expected };
  if (received === expected) return { state: 'exact', diff: 0 };
  return received < expected ? { state: 'short', diff: expected - received } : { state: 'over', diff: received - expected };
}
