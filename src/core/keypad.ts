/**
 * แป้นตัวเลขในแอป: รับข้อความยอดเงินปัจจุบัน + ปุ่มที่กด แล้วคืนข้อความใหม่
 * key: '0'–'9', '.', 'del'
 */
export function keypadPress(value: string, key: string, decimals: number, maxDigits = 9): string {
  if (key === 'del') return value.slice(0, -1);
  if (key === '.') {
    if (decimals === 0 || value.includes('.')) return value;
    return value === '' ? '0.' : `${value}.`;
  }
  if (!/^\d$/.test(key)) return value;
  const [int, frac] = value.split('.');
  if (frac !== undefined) return frac.length >= decimals ? value : value + key;
  if (int === '0') return key; // ไม่ให้มีศูนย์นำหน้า
  if (int.length >= maxDigits) return value;
  return value + key;
}
