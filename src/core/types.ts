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
  countryCode: 'CN' | 'JP' | 'US' | 'SG' | 'VN' | 'KR';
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

export type Category = 'food' | 'transport' | 'lodging' | 'shopping' | 'other';

/** สถานที่ที่จ่ายเงิน: ชื่อที่แสดง + พิกัด (ถ้ามี) */
export interface Place {
  name: string;
  detail?: string;
  lat?: number;
  lng?: number;
  /** บันทึกตอนออฟไลน์: มีแค่พิกัด รอเติมชื่อสถานที่เมื่อมีเน็ต */
  pending?: boolean;
}

/** ไฟล์แนบของรายจ่าย เก็บเป็นชื่อไฟล์ในโฟลเดอร์ attachments ของแอป (ไม่เก็บ path เต็ม เพราะ path ของแอปเปลี่ยนได้เมื่ออัปเดต) */
export interface Attachment {
  id: string;
  file: string;
  kind: 'image' | 'pdf';
  name?: string;
}

export interface Trip {
  id: string;
  name: string;
  /** สกุลเงินหลักของทริป */
  currency: string;
  startAt: number;
  endAt?: number;
  budgetThb?: number;
  /** เวลาที่กดจบทริป (ทริปที่จบแล้วไม่รับรายจ่ายใหม่) */
  endedAt?: number;
  /** เวลาที่ซ่อนทริป (ทริปที่ซ่อนไม่แสดงในรายการและตัวเลือก แต่รายจ่ายยังอยู่ครบ) */
  hiddenAt?: number;
  createdAt: number;
}

export interface HistoryEntry {
  id: string;
  at: number;
  currency: string;
  amount: number;
  paid: number;
  changeExpected: number;
  changeReceived: number;
  /** ชุดเงินที่หยิบจ่าย (รายการเก่าไม่มี) */
  paidPieces?: Counts;
  /** ธนบัตร/เหรียญที่ได้รับทอนจริงตามที่นับ (ไม่มี = แอปประมาณเป็นชุดชิ้นน้อยสุด) */
  changePieces?: Counts;
  /** ยังไม่ได้รับเงินทอน: กระเป๋ายังไม่ถูกบวกเงินทอนจนกว่าจะยืนยัน */
  changePending?: boolean;
  rate: number;
  category: Category;
  heard?: string;
  tags?: string[];
  note?: string;
  place?: Place;
  attachments?: Attachment[];
  /** ทริปที่รายจ่ายนี้อยู่ (ไม่มี = ยังไม่จัดทริป) */
  tripId?: string;
}
