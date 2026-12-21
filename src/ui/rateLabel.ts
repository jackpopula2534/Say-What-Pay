import { useStore } from '../state/store';
import { useTheme } from './theme';

const when = (ms: number) => {
  const d = new Date(ms);
  return `${d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short' })} ${d.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })}`;
};

const trim = (rate: number) => (rate >= 1 ? rate.toFixed(4) : rate.toFixed(6)).replace(/0+$/, '').replace(/\.$/, '');

/** ข้อความและสีบอกที่มาของอัตราแลกเปลี่ยนที่ใช้อยู่ */
export function useRateLabel(): { text: string; short: string; color: string; warn: boolean } {
  const t = useTheme();
  const { currency, rate, rateSource, liveRate } = useStore();
  const head = `1 ${currency.code} = ${trim(rate)} THB`;
  switch (rateSource) {
    case 'mine':
      return { text: `${head} · อัตราของฉัน`, short: 'อัตราของฉัน', color: t.brand, warn: false };
    case 'live':
      return { text: `${head} · อัตราอ้างอิง อัปเดต ${when(liveRate!.fetchedAt)}`, short: `อัตราอ้างอิง ${when(liveRate!.fetchedAt)}`, color: t.brand, warn: false };
    case 'stale':
      return { text: `${head} · อัตราเก่า อัปเดตล่าสุด ${when(liveRate!.fetchedAt)}`, short: `อัตราเก่า ${when(liveRate!.fetchedAt)}`, color: t.amber, warn: true };
    default:
      return { text: `${head} · ค่าตัวอย่าง ยังดึงอัตราจริงไม่ได้`, short: 'ค่าตัวอย่าง', color: t.amber, warn: true };
  }
}
