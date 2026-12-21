import type { BanknoteId } from '../../assets/notes';

export type DenomKind = 'note' | 'coin';

export type DenominationSpec = {
  id: string;
  /** มูลค่าเป็นหน่วยย่อยที่สุดของสกุลเงิน (CNY: เฟิน, 1 หยวน = 100) */
  value: number;
  label: string; // ตัวเลขบนภาพเงิน เช่น "100", "0.5"
  name: string; // ชื่อเต็มภาษาไทย
  short: string; // ชื่อสั้น
  hint: string; // จุดสังเกต เช่น สี
} & (
  | { kind: 'note'; artwork: BanknoteId }
  | { kind: 'coin'; colors: [string, string, string]; ink: string }
);

export type Denomination = DenominationSpec & { unitLabel: string };

export interface Currency {
  code: string;
  nameTh: string;
  symbol: string;
  countryCode: 'CN' | 'JP' | 'US' | 'SG' | 'VN';
  unitTh: string; // หยวน
  subUnitTh?: string; // เจี่ยว (ถ้ามีหน่วยย่อย)
  minorPerUnit: number; // 100
  decimals: number; // จำนวนทศนิยมที่แสดง
  /** ภาษาที่ใช้พูดกับผู้ขาย (BCP 47) */
  speechLang: string;
  languageTh: string;
  /** รองรับการฟังราคาด้วยเสียงแล้วหรือยัง */
  canListen: boolean;
  denominations: Denomination[]; // เรียงจากมากไปน้อย
  sampleRateToThb: number;
}

/** จำนวนของแต่ละชนิดเงิน key = Denomination.id */
export type Counts = Record<string, number>;

export type PlanKind = 'exact' | 'closest' | 'single' | 'notes';

export interface PayOption {
  kind: PlanKind;
  pieces: Counts;
  pieceCount: number;
  paid: number;
  change: number;
  changePieces: Counts;
}

export type Category = 'food' | 'transport' | 'shopping' | 'other';

export interface HistoryEntry {
  id: string;
  at: number;
  currency: string;
  amount: number;
  paid: number;
  changeExpected: number;
  changeReceived: number;
  rate: number;
  category: Category;
  heard?: string;
}
