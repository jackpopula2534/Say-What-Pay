import type { ParsedPrice } from './parsePrice';

const digits = '영일이삼사오육칠팔구';
const units: Record<string, number> = { 십: 10, 백: 100, 천: 1000 };

// จำนวนที่อยู่ก่อนหรือหลัง 만 เช่น 십이, 2천5백, 2500
function section(text: string): number | null {
  if (!text) return 0;
  let sum = 0;
  let previous = Infinity;
  let end = 0;
  for (const match of text.matchAll(/(\d+|[영일이삼사오육칠팔구])?([천백십]|$)/g)) {
    const [piece, number, unit] = match;
    if (!piece) break;
    const scale = units[unit] ?? 1;
    if (match.index !== end || scale >= previous) return null;
    const n = !number ? 1 : digits.includes(number) ? digits.indexOf(number) : Number(number);
    if (n * scale >= previous) return null;
    sum += n * scale;
    previous = scale;
    end += piece.length;
  }
  return end === text.length ? sum : null;
}

function won(raw: string): number | null {
  const s = raw.replace(/\s/g, '');
  if (s.includes(',') && !/^\d{1,3}(,\d{3})+(만)?$|^.+만\d{1,3}(,\d{3})+$/.test(s)) return null;
  const parts = s.replace(/,/g, '').split('만');
  if (parts.length === 1) return section(parts[0]);
  if (parts.length !== 2) return null;
  const [before, after] = parts;
  const high = !before ? 1 : /^\d+\.\d{1,4}$/.test(before) ? Number(before) : section(before);
  const low = section(after);
  if (high === null || low === null || low >= 10000) return null;
  return Math.round(high * 10000) + low;
}

export function parsePriceKo(raw: string): ParsedPrice | null {
  const text = raw.normalize('NFKC').trim();
  const anchor = text.search(/총|합계|모두|전부|다 합해서/);
  const isTotal = anchor >= 0;
  const tail = isTotal ? text.slice(anchor) : text;
  const prices = [...tail.matchAll(/(?:^|[^가-힣\d.,-]|총|합계|모두|전부|해서|은|는|에|로)([\d영일이삼사오육칠팔구십백천만][\d영일이삼사오육칠팔구십백천만,.\s]*?)\s*원/g)];
  const price = isTotal ? prices[0] : prices[prices.length - 1];
  const symbol = tail.match(/₩\s*(\d[\d,]*(?:\.\d+)?(?:만|천|백)?)/);
  const bare = tail.match(/^(?:총|합계|모두|전부)?\s*([\d영일이삼사오육칠팔구십백천만][\d영일이삼사오육칠팔구십백천만,.\s]*?)(?:입니다|이에요|이요|이야|요)?[.!?]?$/);
  const number = price?.[1] ?? symbol?.[1] ?? bare?.[1];
  if (!number || (!price && !symbol && !/[\d십백천만]/.test(number))) return null;
  const amount = won(number);
  if (amount === null || !Number.isSafeInteger(amount) || amount <= 0) return null;
  const confidence = !price && !symbol ? 0.5 : /…|\.\.\.|\?/.test(raw) ? 0.6 : 0.96;
  return { amount, confidence, isTotal, matched: price ? number + '원' : symbol?.[0] ?? number };
}
