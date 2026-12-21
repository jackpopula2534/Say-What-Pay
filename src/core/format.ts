import type { Currency } from './types';

export function fmt(minor: number, currency: Currency): string {
  return (minor / currency.minorPerUnit).toLocaleString('en-US', { minimumFractionDigits: currency.decimals, maximumFractionDigits: currency.decimals });
}

export function fmtBaht(thb: number): string {
  return thb.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function toThb(minor: number, currency: Currency, rate: number): number {
  return (minor / currency.minorPerUnit) * rate;
}

export function fmtThb(minor: number, currency: Currency, rate: number): string {
  return fmtBaht(toThb(minor, currency, rate));
}

/** ค่าเริ่มต้นในช่องกรอก เช่น 6850 → "68.50", 1200 เยน → "1200" */
export function toInputText(minor: number, currency: Currency): string {
  return (minor / currency.minorPerUnit).toFixed(currency.decimals);
}

/** 6850 → "68 หยวน 5 เจี่ยว" */
export function amountWordsTh(minor: number, currency: Currency): string {
  const unit = Math.floor(minor / currency.minorPerUnit);
  const rest = minor % currency.minorPerUnit;
  const parts: string[] = [];
  if (unit > 0 || rest === 0) parts.push(`${unit.toLocaleString('en-US')} ${currency.unitTh}`);
  if (rest > 0) {
    if (currency.subUnitTh && rest % 10 === 0) parts.push(`${rest / 10} ${currency.subUnitTh}`);
    else parts.push(`${(rest / currency.minorPerUnit).toFixed(currency.decimals).slice(1)} ${currency.unitTh}`);
  }
  return parts.join(' ');
}

/** รับข้อความที่ผู้ใช้พิมพ์ เช่น "68.5" → 6850 (null ถ้าไม่ถูกต้อง) ตั้ง allowZero สำหรับช่องที่เป็น 0 ได้ */
export function parseAmountInput(text: string, currency: Currency, allowZero = false): number | null {
  const clean = text.replace(/,/g, '').trim();
  const pattern = currency.decimals > 0 ? new RegExp(`^\\d+(\\.\\d{0,${currency.decimals}})?$`) : /^\d+$/;
  if (!pattern.test(clean)) return null;
  const minor = Math.round(Number(clean) * currency.minorPerUnit);
  return minor > 0 || (allowZero && minor === 0) ? minor : null;
}
