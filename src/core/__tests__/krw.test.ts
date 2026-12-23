import { CURRENCIES, CURRENCY_LIST, KRW } from '../currencies';
import { matchesCurrency } from '../currencyPick';
import { amountWordsTh, fmt, fmtThb, parseAmountInput } from '../format';
import { parsePriceFor } from '../parsePrice';
import { PHRASES, wrongChangeSentence } from '../phrases';
import { applyPayment, breakdown, planPayment, totalOf } from '../planner';
import { translateThai } from '../translate';

describe('วอนเกาหลีใต้ (KRW)', () => {
  test('เลือกประเทศและค้นหาในทริปได้', () => {
    expect(CURRENCIES.KRW).toBe(KRW);
    expect(CURRENCY_LIST.filter((c) => c.countryCode === 'KR')).toEqual([KRW]);
    for (const q of ['เกาหลี', 'วอน', 'krw', '₩']) expect(matchesCurrency(KRW, q)).toBe(true);
    expect(KRW.denominations.map((d) => d.value)).toEqual([50000, 10000, 5000, 1000, 500, 100, 50, 10, 5, 1]);
  });

  test('กรอกจำนวนเต็มและแปลงเป็นบาท', () => {
    expect(fmt(12500, KRW)).toBe('12,500');
    expect(amountWordsTh(12500, KRW)).toBe('12,500 วอน');
    expect(parseAmountInput('12,500', KRW)).toBe(12500);
    expect(parseAmountInput('12.5', KRW)).toBeNull();
    expect(fmtThb(12500, KRW, 0.0255)).toBe('318.75');
  });

  test('จ่ายพอดี จ่ายเกิน แล้วนำเงินทอนกลับเข้ากระเป๋า', () => {
    const cash = { n10000: 1, n1000: 2, c500: 1 };
    expect(planPayment(12500, cash, KRW)[0]).toMatchObject({ kind: 'exact', pieces: cash });
    const wallet = { n50000: 1 };
    const pay = planPayment(12500, wallet, KRW)[0];
    expect(pay.change).toBe(37500);
    expect(pay.changePieces).toEqual({ n10000: 3, n5000: 1, n1000: 2, c500: 1 });
    expect(totalOf(applyPayment(wallet, pay.pieces, pay.change, KRW), KRW)).toBe(37500);
    expect(breakdown(166, KRW)).toEqual({ c100: 1, c50: 1, c10: 1, c5: 1, c1: 1 });
  });

  test('กระเป๋าที่มีเฉพาะธนบัตรจำนวนมากยังคำนวณเงินทอนเป็นเหรียญได้', () => {
    const [pay] = planPayment(1234560, { n50000: 999 }, KRW);
    expect(pay.pieces).toEqual({ n50000: 25 });
    expect(totalOf(pay.changePieces, KRW)).toBe(15440);
  });

  test.each([
    ['총 12,500원입니다. 2만원 받았습니다.', 12500], ['₩1.5만', 15000],
    ['총 12,500원입니다.', 12500], ['만 이천오백 원이에요.', 12500],
    ['삼천오백 원이에요.', 3500], ['2만 5천 원입니다.', 25000],
    ['1만 2,000원', 12000], ['오만원', 50000], ['₩9,900', 9900],
    ['십이만 삼천사백오십육 원', 123456], ['1.5만 원', 15000], ['오천 원…?', 5000],
    ['2개에 3천 원, 합계는 6천 원입니다.', 6000], ['오천', 5000],
  ])('อ่านราคา %s เป็น %i วอน', (text, amount) => {
    expect(parsePriceFor(KRW.speechLang, text)?.amount).toBe(amount);
  });

  test.each(['감사합니다', '이거 얼마예요?', '직원이 왔어요', '0원', '5.5원', '1,23원', '만만 원', '일이 원'])('ไม่เดาราคาเมื่อได้ยิน %s', (text) => {
    expect(parsePriceFor(KRW.speechLang, text)).toBeNull();
  });

  test('ใช้บทสนทนาและประโยคตรวจเงินทอนภาษาเกาหลี', async () => {
    const lang = KRW.speechLang;
    expect(PHRASES[lang].map((p) => p.id)).toEqual(PHRASES['en-SG'].map((p) => p.id));
    expect(await translateThai('ขอจ่ายเป็นเงินสด', lang, null)).toMatchObject({ ok: true, result: { translated: '현금으로 낼게요.' } });
    expect(wrongChangeSentence(lang, '37,500')).toContain('37,500원');
  });
});
