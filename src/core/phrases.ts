/** กลุ่มคำศัพท์/ประโยคสนทนา แยกตามสถานการณ์ */
export type PhraseGroupId = 'shopping' | 'food' | 'travel' | 'greeting' | 'compliment' | 'help';

export interface PhraseGroup {
  id: PhraseGroupId;
  label: string;      // ชื่อสั้นบนปุ่มเลือกหมวด
  title: string;      // ชื่อเต็มบนหัวข้อกลุ่ม
  subtitle: string;   // คำอธิบายสั้น
}

export const PHRASE_GROUPS: PhraseGroup[] = [
  { id: 'shopping', label: 'ซื้อของ', title: 'การซื้อของและจ่ายเงิน', subtitle: 'ถามราคา จ่ายเงินสด และเช็กเงินทอน' },
  { id: 'food', label: 'อาหาร เครื่องดื่ม', title: 'การสั่งอาหารและเครื่องดื่ม', subtitle: 'ขอเมนู สั่งอาหาร และเรียกเก็บเงิน' },
  { id: 'travel', label: 'เดินทาง ถามทาง', title: 'การเดินทางและถามทาง', subtitle: 'ถามทาง หาห้องน้ำ และซื้อตั๋ว' },
  { id: 'greeting', label: 'ทักทาย', title: 'การทักทายและทั่วไป', subtitle: 'ทักทาย ขอบคุณ และแนะนำตัว' },
  { id: 'compliment', label: 'ชม', title: 'คำชมและคำยกย่อง', subtitle: 'ชมความสวยงาม น่ารัก และดูดี' },
  { id: 'help', label: 'ขอความช่วยเหลือ', title: 'ขอความช่วยเหลือ', subtitle: 'ขอความช่วยเหลือ ฉุกเฉิน และติดต่อสถานทูต' },
];

/** ประโยคสำเร็จรูปสำหรับสื่อสาร แยกตามภาษา (key = Currency.speechLang) */
export interface Phrase {
  id: string;
  group: PhraseGroupId;
  th: string;
  local: string;
  reading: string;    // คำอ่าน (พินอิน / โรมาจิ)
  readingTh: string;  // คำอ่านสะกดแบบภาษาไทย
}

const zh: Phrase[] = [
  // การซื้อของและจ่ายเงิน
  { id: 'total', group: 'shopping', th: 'ทั้งหมดเท่าไร', local: '一共多少钱？', reading: 'Yīgòng duōshao qián?', readingTh: 'อี๋-ก้ง ตัว-เส่า เฉียน' },
  { id: 'change', group: 'shopping', th: 'เงินทอนเท่าไร', local: '找我多少钱？', reading: 'Zhǎo wǒ duōshao qián?', readingTh: 'เจ่า-หว่อ ตัว-เส่า เฉียน' },
  { id: 'cash', group: 'shopping', th: 'ขอจ่ายเป็นเงินสด', local: '我用现金付。', reading: 'Wǒ yòng xiànjīn fù.', readingTh: 'หว่อ-ย่ง เสี้ยน-จิน ฟู่' },
  { id: 'tax', group: 'shopping', th: 'ราคานี้รวมภาษีแล้วหรือยัง', local: '这个价格含税吗？', reading: 'Zhège jiàgé hán shuì ma?', readingTh: 'เจ้อ-เก้อ เจี้ย-เก๋อ หาน-ซุ่ย มะ' },
  { id: 'discount', group: 'shopping', th: 'ลดราคาได้ไหม', local: '可以便宜一点吗？', reading: 'Kěyǐ piányi yìdiǎn ma?', readingTh: 'เขอ-อี่ เผียน-อี๋ อี้-เตี่ยน มะ' },
  { id: 'bag', group: 'shopping', th: 'ขอถุงใส่ของหน่อย', local: '请给我一个袋子。', reading: 'Qǐng gěi wǒ yígè dàizi.', readingTh: 'ฉิ่ง-เก่ย-หว่อ อี๋-เก้อ ไต้-จึ' },
  { id: 'again', group: 'shopping', th: 'ช่วยพูดอีกครั้งได้ไหม', local: '请再说一遍，好吗？', reading: 'Qǐng zài shuō yí biàn, hǎo ma?', readingTh: 'ฉิ่ง-ไจ้-ซัว อี๋-เปี้ยน ห่าว-มะ' },
  { id: 'write', group: 'shopping', th: 'ช่วยเขียนราคาให้ดูหน่อย', local: '请把价格写给我看。', reading: 'Qǐng bǎ jiàgé xiě gěi wǒ kàn.', readingTh: 'ฉิ่ง-ป่า เจี้ย-เก๋อ เสี่ย-เก่ย-หว่อ-คั่น' },
  { id: 'wrong', group: 'shopping', th: 'เงินทอนไม่ถูกต้อง', local: '找的钱不对。', reading: 'Zhǎo de qián bú duì.', readingTh: 'เจ่า-เตอ-เฉียน ปู๋-ตุ้ย' },
  { id: 'credit_card', group: 'shopping', th: 'จ่ายด้วยบัตรได้ไหม', local: '可以刷卡吗？', reading: 'Kěyǐ shuākǎ ma?', readingTh: 'เขอ-อี่ ซัว-ข่า มะ' },
  { id: 'receipt', group: 'shopping', th: 'ขอใบเสร็จด้วย', local: '请给我发票。', reading: 'Qǐng gěi wǒ fāpiào.', readingTh: 'ฉิ่ง-เก่ย-หว่อ ฟา-เพี่ยว' },
  { id: 'try_on', group: 'shopping', th: 'ลองได้ไหม', local: '可以试穿吗？', reading: 'Kěyǐ shìchuān ma?', readingTh: 'เขอ-อี่ ซื่อ-ชวน มะ' },
  { id: 'other_size', group: 'shopping', th: 'มีไซส์อื่นไหม', local: '有别的尺码吗？', reading: 'Yǒu bié de chǐmǎ ma?', readingTh: 'โหย่ว เปี๋ย-เตอ ฉื่อ-หม่า มะ' },
  { id: 'other_color', group: 'shopping', th: 'มีสีอื่นไหม', local: '有别的颜色吗？', reading: 'Yǒu bié de yánsè ma?', readingTh: 'โหย่ว เปี๋ย-เตอ เหยียน-เซ่อ มะ' },
  { id: 'return', group: 'shopping', th: 'คืนสินค้าได้ไหม', local: '可以退货吗？', reading: 'Kěyǐ tuìhuò ma?', readingTh: 'เขอ-อี่ ทุ่ย-ฮั่ว มะ' },
  { id: 'too_expensive', group: 'shopping', th: 'แพงไป', local: '太贵了。', reading: 'Tài guì le.', readingTh: 'ไท่-กุ้ย-เลอ' },
  { id: 'gift_wrap', group: 'shopping', th: 'ห่อเป็นของขวัญได้ไหม', local: '可以包装成礼物吗？', reading: 'Kěyǐ bāozhuāng chéng lǐwù ma?', readingTh: 'เขอ-อี่ เปา-จวง เฉิง หลี่-อู้ มะ' },
  { id: 'genuine', group: 'shopping', th: 'ของแท้ไหม', local: '这是真的吗？', reading: 'Zhè shì zhēn de ma?', readingTh: 'เจ้อ-ซื่อ เจิน-เตอ มะ' },
  { id: 'cheaper', group: 'shopping', th: 'มีถูกกว่านี้ไหม', local: '有更便宜的吗？', reading: 'Yǒu gèng piányi de ma?', readingTh: 'โหย่ว เกิ้ง เผียน-อี๋ เตอ มะ' },

  // การสั่งอาหารและเครื่องดื่ม
  { id: 'menu', group: 'food', th: 'ขอเมนูหน่อย', local: '请给我菜单。', reading: 'Qǐng gěi wǒ càidān.', readingTh: 'ฉิ่ง-เก่ย-หว่อ ไช่-ตาน' },
  { id: 'order_this', group: 'food', th: 'เอาอันนี้หนึ่งที่', local: '我要一份这个。', reading: 'Wǒ yào yífèn zhège.', readingTh: 'หว่อ-เย่า อี๋-เฟิ่น เจ้อ-เก้อ' },
  { id: 'no_spicy', group: 'food', th: 'ไม่ใส่เผ็ด', local: '不要辣。', reading: 'Bú yào là.', readingTh: 'ปู๋-เย่า-ล่า' },
  { id: 'water', group: 'food', th: 'ขอน้ำเปล่าหน่อย', local: '请给我一杯水。', reading: 'Qǐng gěi wǒ yìbēi shuǐ.', readingTh: 'ฉิ่ง-เก่ย-หว่อ อี้-เปย-สุ่ย' },
  { id: 'ice', group: 'food', th: 'ขอน้ำแข็งหน่อย', local: '请给我一些冰块。', reading: 'Qǐng gěi wǒ yìxiē bīngkuài.', readingTh: 'ฉิ่ง-เก่ย-หว่อ อี้-เซีย ปิง-ไคว่' },
  { id: 'bill', group: 'food', th: 'เช็กบิลด้วย', local: '买单。', reading: 'Mǎidān.', readingTh: 'หม่าย-ตาน' },
  { id: 'delicious', group: 'food', th: 'อร่อยมาก', local: '非常好吃！', reading: 'Fēicháng hǎochī!', readingTh: 'เฟย-ฉาง ห่าว-ชือ' },
  { id: 'recommend', group: 'food', th: 'แนะนำอะไรดี', local: '有什么推荐吗？', reading: 'Yǒu shénme tuījiàn ma?', readingTh: 'โหย่ว เสิน-เมอ ทุย-เจี้ยน มะ' },
  { id: 'vegetarian', group: 'food', th: 'กินมังสวิรัติ', local: '我吃素。', reading: 'Wǒ chī sù.', readingTh: 'หว่อ-ชือ-ซู่' },
  { id: 'allergy', group: 'food', th: 'แพ้อาหารทะเล', local: '我对海鲜过敏。', reading: 'Wǒ duì hǎixiān guòmǐn.', readingTh: 'หว่อ-ตุ้ย ห่าย-เซียน กั่ว-หมิ่น' },
  { id: 'takeaway', group: 'food', th: 'ห่อกลับบ้าน', local: '打包带走。', reading: 'Dǎbāo dàizǒu.', readingTh: 'ต่า-เปา ไต้-โจ่ว' },
  { id: 'more_rice', group: 'food', th: 'ขอข้าวเพิ่ม', local: '再来一碗饭。', reading: 'Zài lái yì wǎn fàn.', readingTh: 'ไจ้-หลาย อี๋-หวาน-ฟ่าน' },
  { id: 'chopsticks', group: 'food', th: 'ขอตะเกียบ', local: '请给我筷子。', reading: 'Qǐng gěi wǒ kuàizi.', readingTh: 'ฉิ่ง-เก่ย-หว่อ ไคว่-จึ' },
  { id: 'less_spicy', group: 'food', th: 'เผ็ดน้อยหน่อย', local: '少放辣。', reading: 'Shǎo fàng là.', readingTh: 'เส่า-ฟ่าง-ล่า' },
  { id: 'hot_drink', group: 'food', th: 'ขอร้อน', local: '要热的。', reading: 'Yào rè de.', readingTh: 'เย่า-เร่อ-เตอ' },
  { id: 'cold_drink', group: 'food', th: 'ขอเย็น', local: '要冰的。', reading: 'Yào bīng de.', readingTh: 'เย่า-ปิง-เตอ' },
  { id: 'spoon_fork', group: 'food', th: 'ขอช้อนส้อม', local: '请给我勺子和叉子。', reading: 'Qǐng gěi wǒ sháozi hé chāzi.', readingTh: 'ฉิ่ง-เก่ย-หว่อ เสา-จึ เหอ ชา-จึ' },
  { id: 'tissue', group: 'food', th: 'ขอกระดาษทิชชู่', local: '请给我纸巾。', reading: 'Qǐng gěi wǒ zhǐjīn.', readingTh: 'ฉิ่ง-เก่ย-หว่อ จื่อ-จิน' },
  { id: 'no_sugar', group: 'food', th: 'ไม่ใส่น้ำตาล', local: '不加糖。', reading: 'Bù jiā táng.', readingTh: 'ปู้-เจีย-ถัง' },
  { id: 'beer', group: 'food', th: 'ขอเบียร์', local: '请给我一杯啤酒。', reading: 'Qǐng gěi wǒ yìbēi píjiǔ.', readingTh: 'ฉิ่ง-เก่ย-หว่อ อี้-เปย ผี-จิ่ว' },

  // การเดินทางและถามทาง
  { id: 'restroom', group: 'travel', th: 'ห้องน้ำอยู่ที่ไหน', local: '洗手间在哪里？', reading: 'Xǐshǒujiān zài nǎlǐ?', readingTh: 'สี-โส่ว-เจียน ไจ้-หน่า-หลี่' },
  { id: 'station', group: 'travel', th: 'สถานีรถไฟอยู่ที่ไหน', local: '地铁站在哪里？', reading: 'Dìtiězhàn zài nǎlǐ?', readingTh: 'ตี้-เถี่ย-จั้น ไจ้-หน่า-หลี่' },
  { id: 'where_this', group: 'travel', th: 'ที่นี่ไปยังไง', local: '请问这里怎么走？', reading: 'Qǐngwèn zhèlǐ zěnme zǒu?', readingTh: 'ฉิ่ง-เวิ่น เจ้อ-หลี่ เจิ่น-เมอ-โจ่ว' },
  { id: 'fare', group: 'travel', th: 'ไปที่นี่เท่าไร', local: '去这里多少钱？', reading: 'Qù zhèlǐ duōshao qián?', readingTh: 'ชวี่ เจ้อ-หลี่ ตัว-เส่า เฉียน' },
  { id: 'ticket', group: 'travel', th: 'ขอซื้อตั๋วหนึ่งใบ', local: '我要买一张票。', reading: 'Wǒ yào mǎi yìzhāng piào.', readingTh: 'หว่อ-เย่า-หม่าย อี้-จาง-เพี่ยว' },
  { id: 'how_far', group: 'travel', th: 'เดินไปไกลไหม', local: '走路远吗？', reading: 'Zǒulù yuǎn ma?', readingTh: 'โจ่ว-ลู่ หย่วน-มะ' },
  { id: 'taxi', group: 'travel', th: 'เรียกแท็กซี่ให้หน่อย', local: '请帮我叫出租车。', reading: 'Qǐng bāng wǒ jiào chūzūchē.', readingTh: 'ฉิ่ง-ปัง-หว่อ เจี้ยว ชู-จู-เชอ' },
  { id: 'airport', group: 'travel', th: 'สนามบินอยู่ที่ไหน', local: '机场在哪里？', reading: 'Jīchǎng zài nǎlǐ?', readingTh: 'จี-ฉ่าง ไจ้-หน่า-หลี่' },
  { id: 'hotel', group: 'travel', th: 'โรงแรมอยู่ที่ไหน', local: '酒店在哪里？', reading: 'Jiǔdiàn zài nǎlǐ?', readingTh: 'จิ่ว-เตี้ยน ไจ้-หน่า-หลี่' },
  { id: 'turn_left', group: 'travel', th: 'เลี้ยวซ้าย', local: '左转。', reading: 'Zuǒ zhuǎn.', readingTh: 'จั่ว-จ่วน' },
  { id: 'turn_right', group: 'travel', th: 'เลี้ยวขวา', local: '右转。', reading: 'Yòu zhuǎn.', readingTh: 'โย่ว-จ่วน' },
  { id: 'wifi', group: 'travel', th: 'มี wifi ไหม', local: '有wifi吗？', reading: 'Yǒu wifi ma?', readingTh: 'โหย่ว ไวไฟ มะ' },
  { id: 'go_straight', group: 'travel', th: 'ตรงไป', local: '直走。', reading: 'Zhí zǒu.', readingTh: 'จื๋อ-โจ่ว' },
  { id: 'stop_here', group: 'travel', th: 'จอดตรงนี้', local: '在这里停。', reading: 'Zài zhèlǐ tíng.', readingTh: 'ไจ้ เจ้อ-หลี่ ถิง' },
  { id: 'take_photo', group: 'travel', th: 'ช่วยถ่ายรูปให้หน่อย', local: '请帮我拍照。', reading: 'Qǐng bāng wǒ pāizhào.', readingTh: 'ฉิ่ง-ปัง-หว่อ พาย-เจ้า' },
  { id: 'convenience_store', group: 'travel', th: 'ร้านสะดวกซื้ออยู่ไหน', local: '便利店在哪里？', reading: 'Biànlìdiàn zài nǎlǐ?', readingTh: 'เปี้ยน-ลี่-เตี้ยน ไจ้-หน่า-หลี่' },
  { id: 'hospital', group: 'travel', th: 'โรงพยาบาลอยู่ที่ไหน', local: '医院在哪里？', reading: 'Yīyuàn zài nǎlǐ?', readingTh: 'อี-ย่วน ไจ้-หน่า-หลี่' },
  { id: 'pharmacy', group: 'travel', th: 'ร้านขายยาอยู่ไหน', local: '药店在哪里？', reading: 'Yàodiàn zài nǎlǐ?', readingTh: 'เย่า-เตี้ยน ไจ้-หน่า-หลี่' },
  { id: 'police', group: 'travel', th: 'สถานีตำรวจอยู่ที่ไหน', local: '警察局在哪里？', reading: 'Jǐngchájú zài nǎlǐ?', readingTh: 'จิ่ง-ฉา-จวี๋ ไจ้-หน่า-หลี่' },
  { id: 'atm', group: 'travel', th: 'ตู้ ATM อยู่ไหน', local: 'ATM在哪里？', reading: 'ATM zài nǎlǐ?', readingTh: 'เอทีเอ็ม ไจ้-หน่า-หลี่' },

  // การทักทายและทั่วไป
  { id: 'hello', group: 'greeting', th: 'สวัสดี', local: '你好。', reading: 'Nǐ hǎo.', readingTh: 'หนี-ฮ่าว' },
  { id: 'excuse', group: 'greeting', th: 'ขอโทษ / ขออนุญาต', local: '不好意思。', reading: 'Bù hǎoyìsi.', readingTh: 'ปู้-ห่าว-อี้-สึ' },
  { id: 'thanks', group: 'greeting', th: 'ขอบคุณ', local: '谢谢。', reading: 'Xièxie.', readingTh: 'เซี่ย-เซี่ย' },
  { id: 'no_problem', group: 'greeting', th: 'ไม่เป็นไร', local: '没关系。', reading: 'Méi guānxi.', readingTh: 'เหมย-กวน-สิ' },
  { id: 'no_speak', group: 'greeting', th: 'ฉันพูดภาษาจีนไม่ได้', local: '我不会说中文。', reading: 'Wǒ bú huì shuō Zhōngwén.', readingTh: 'หว่อ-ปู๋-ฮุ่ย ซัว-จง-เหวิน' },
  { id: 'help', group: 'greeting', th: 'ช่วยหน่อยได้ไหม', local: '可以帮我一下吗？', reading: 'Kěyǐ bāng wǒ yíxià ma?', readingTh: 'เขอ-อี่ ปัง-หว่อ อี๋-เซี่ย มะ' },
  { id: 'goodbye', group: 'greeting', th: 'ลาก่อน', local: '再见。', reading: 'Zàijiàn.', readingTh: 'ไจ้-เจี้ยน' },
  { id: 'yes', group: 'greeting', th: 'ใช่ / ได้', local: '是的。', reading: 'Shì de.', readingTh: 'ซื่อ-เตอ' },
  { id: 'no', group: 'greeting', th: 'ไม่', local: '不是。', reading: 'Bú shì.', readingTh: 'ปู๋-ซื่อ' },
  { id: 'wait', group: 'greeting', th: 'รอสักครู่', local: '请等一下。', reading: 'Qǐng děng yíxià.', readingTh: 'ฉิ่ง-เติ่ง อี๋-เซี่ย' },
  { id: 'understand', group: 'greeting', th: 'เข้าใจแล้ว', local: '我明白了。', reading: 'Wǒ míngbai le.', readingTh: 'หว่อ-หมิง-ป๋าย-เลอ' },
  { id: 'dont_understand', group: 'greeting', th: 'ไม่เข้าใจ', local: '我不明白。', reading: 'Wǒ bù míngbai.', readingTh: 'หว่อ-ปู้-หมิง-ป๋าย' },
  { id: 'nice_meet', group: 'greeting', th: 'ยินดีที่ได้รู้จัก', local: '很高兴认识你。', reading: 'Hěn gāoxìng rènshi nǐ.', readingTh: 'เหิ่น-เกา-ซิ่ง เริ่น-ซือ-หนี' },
  { id: 'my_name', group: 'greeting', th: 'ฉันชื่อ...', local: '我叫...', reading: 'Wǒ jiào...', readingTh: 'หว่อ-เจี้ยว...' },
  { id: 'from_thailand', group: 'greeting', th: 'มาจากประเทศไทย', local: '我来自泰国。', reading: 'Wǒ láizì Tàiguó.', readingTh: 'หว่อ-หลาย-จึ ไท่-กว๋อ' },
  { id: 'please', group: 'greeting', th: 'ได้โปรด / กรุณา', local: '请。', reading: 'Qǐng.', readingTh: 'ฉิ่ง' },
  { id: 'sorry_bother', group: 'greeting', th: 'ขอโทษที่รบกวน', local: '打扰一下。', reading: 'Dǎrǎo yíxià.', readingTh: 'ต่า-เหร่า อี๋-เซี่ย' },
  { id: 'emergency', group: 'greeting', th: 'ช่วยด้วย! (ฉุกเฉิน)', local: '救命！', reading: 'Jiùmìng!', readingTh: 'จิ้ว-หมิ่ง' },

  // คำชมและคำยกย่อง
  { id: 'cute', group: 'compliment', th: 'น่ารัก', local: '好可爱！', reading: 'Hǎo kě\'ài!', readingTh: 'ห่าว-เขอ-อ้าย' },
  { id: 'beautiful', group: 'compliment', th: 'สวย', local: '好漂亮！', reading: 'Hǎo piàoliang!', readingTh: 'ห่าว-เพี่ยว-เลี่ยง' },
  { id: 'handsome', group: 'compliment', th: 'หล่อ', local: '好帅！', reading: 'Hǎo shuài!', readingTh: 'ห่าว-ซ่วย' },
  { id: 'good_looking', group: 'compliment', th: 'ดูดี', local: '很好看！', reading: 'Hěn hǎokàn!', readingTh: 'เหิ่น-ห่าว-คั่น' },
  { id: 'cool', group: 'compliment', th: 'เท่', local: '好酷！', reading: 'Hǎo kù!', readingTh: 'ห่าว-คู่' },
  { id: 'amazing', group: 'compliment', th: 'เยี่ยมมาก', local: '太棒了！', reading: 'Tài bàng le!', readingTh: 'ไท่-ป้าง-เลอ' },
  { id: 'talented', group: 'compliment', th: 'เก่งมาก', local: '好厉害！', reading: 'Hǎo lìhai!', readingTh: 'ห่าว-ลี่-ไห' },
  { id: 'kind', group: 'compliment', th: 'ใจดี', local: '你真好！', reading: 'Nǐ zhēn hǎo!', readingTh: 'หนี-เจิน-ห่าว' },
  { id: 'stylish', group: 'compliment', th: 'แต่งตัวดี', local: '穿得真好看！', reading: 'Chuān de zhēn hǎokàn!', readingTh: 'ชวน-เตอ เจิน-ห่าว-คั่น' },
  { id: 'friendly', group: 'compliment', th: 'เป็นมิตร', local: '你很友好！', reading: 'Nǐ hěn yǒuhǎo!', readingTh: 'หนี-เหิ่น-โหย่ว-ห่าว' },
  { id: 'smart', group: 'compliment', th: 'ฉลาดมาก', local: '好聪明！', reading: 'Hǎo cōngming!', readingTh: 'ห่าว-ชง-หมิง' },
  { id: 'hardworking', group: 'compliment', th: 'ขยันมาก', local: '很努力！', reading: 'Hěn nǔlì!', readingTh: 'เหิ่น-นู่-ลี่' },
  { id: 'warm', group: 'compliment', th: 'อบอุ่น', local: '很温暖！', reading: 'Hěn wēnnuǎn!', readingTh: 'เหิ่น-เวิน-หน่วน' },
  { id: 'fun', group: 'compliment', th: 'สนุกด้วย', local: '很有趣！', reading: 'Hěn yǒuqù!', readingTh: 'เหิ่น-โหย่ว-ชวี่' },

  // ขอความช่วยเหลือ
  { id: 'help_me', group: 'help', th: 'ช่วยด้วย', local: '救命！', reading: 'Jiùmìng!', readingTh: 'จิ่ว-มิ่ง' },
  { id: 'need_help', group: 'help', th: 'ฉันต้องการความช่วยเหลือ', local: '我需要帮助。', reading: 'Wǒ xūyào bāngzhù.', readingTh: 'หว่อ-ซวี-เย่า ปัง-จู้' },
  { id: 'can_help', group: 'help', th: 'ช่วยฉันหน่อยได้ไหม', local: '可以帮我吗？', reading: 'Kěyǐ bāng wǒ ma?', readingTh: 'เขอ-อี่ ปัง-หว่อ มะ' },
  { id: 'lost_way', group: 'help', th: 'ฉันหลงทาง', local: '我迷路了。', reading: 'Wǒ mílù le.', readingTh: 'หว่อ-หมี-ลู่-เลอ' },
  { id: 'lost_item', group: 'help', th: 'ฉันทำของหาย', local: '我的东西丢了。', reading: 'Wǒ de dōngxi diū le.', readingTh: 'หว่อ-เตอ ตง-ซี ติว-เลอ' },
  { id: 'not_well', group: 'help', th: 'ฉันไม่สบาย', local: '我不舒服。', reading: 'Wǒ bù shūfu.', readingTh: 'หว่อ-ปู้ ซู-ฟู' },
  { id: 'call_ambulance', group: 'help', th: 'ช่วยเรียกรถพยาบาล', local: '请叫救护车。', reading: 'Qǐng jiào jiùhùchē.', readingTh: 'ฉิ่ง-เจี้ยว จิ่ว-ฮู่-เชอ' },
  { id: 'call_police', group: 'help', th: 'ช่วยเรียกตำรวจ', local: '请叫警察。', reading: 'Qǐng jiào jǐngchá.', readingTh: 'ฉิ่ง-เจี้ยว จิ่ง-ฉา' },
  { id: 'need_interpreter', group: 'help', th: 'ฉันต้องการล่าม', local: '我需要翻译。', reading: 'Wǒ xūyào fānyì.', readingTh: 'หว่อ-ซวี-เย่า ฟาน-อี้' },
  { id: 'translate_this', group: 'help', th: 'ช่วยแปลให้หน่อย', local: '请帮我翻译。', reading: 'Qǐng bāng wǒ fānyì.', readingTh: 'ฉิ่ง-ปัง-หว่อ ฟาน-อี้' },
  { id: 'write_down', group: 'help', th: 'ช่วยเขียนให้ดูหน่อย', local: '请写下来。', reading: 'Qǐng xiě xiàlái.', readingTh: 'ฉิ่ง-เสี่ย เซี่ย-หลาย' },
  { id: 'contact_embassy', group: 'help', th: 'ฉันต้องการติดต่อสถานทูต', local: '我需要联系大使馆。', reading: 'Wǒ xūyào liánxì dàshǐguǎn.', readingTh: 'หว่อ-ซวี-เย่า เหลียน-ซี่ ต้า-สื่อ-ก่วน' },
  { id: 'lost_passport', group: 'help', th: 'ฉันทำพาสปอร์ตหาย', local: '我的护照丢了。', reading: 'Wǒ de hùzhào diū le.', readingTh: 'หว่อ-เตอ ฮู่-เจ้า ติว-เลอ' },
  { id: 'lost_bag', group: 'help', th: 'ฉันทำกระเป๋าหาย', local: '我的包丢了。', reading: 'Wǒ de bāo diū le.', readingTh: 'หว่อ-เตอ-เปา ติว-เลอ' },
  { id: 'speak_thai', group: 'help', th: 'มีคนพูดภาษาไทยไหม', local: '有人会说泰语吗？', reading: 'Yǒu rén huì shuō Tàiyǔ ma?', readingTh: 'โหย่ว-เหริน ฮุ่ย-ซัว ไท่-อวี่ มะ' },
  { id: 'contact_for_me', group: 'help', th: 'ช่วยติดต่อให้หน่อย', local: '请帮我联系。', reading: 'Qǐng bāng wǒ liánxì.', readingTh: 'ฉิ่ง-ปัง-หว่อ เหลียน-ซี่' },
  { id: 'stolen', group: 'help', th: 'ของฉันถูกขโมย', local: '我的东西被偷了。', reading: 'Wǒ de dōngxi bèi tōu le.', readingTh: 'หว่อ-เตอ ตง-ซี เป้ย-โถว-เลอ' },
  { id: 'accident', group: 'help', th: 'เกิดอุบัติเหตุ', local: '发生了事故。', reading: 'Fāshēng le shìgù.', readingTh: 'ฟา-เซิง-เลอ ซื่อ-กู้' },
];

const ja: Phrase[] = [
  // การซื้อของและจ่ายเงิน
  { id: 'total', group: 'shopping', th: 'ทั้งหมดเท่าไร', local: '全部でいくらですか。', reading: 'Zenbu de ikura desu ka.', readingTh: 'เซ็ม-บุ-เดะ อิ-คุ-ระ เดส-กะ' },
  { id: 'change', group: 'shopping', th: 'เงินทอนเท่าไร', local: 'おつりはいくらですか。', reading: 'Otsuri wa ikura desu ka.', readingTh: 'โอะ-ซึ-ริ-วะ อิ-คุ-ระ เดส-กะ' },
  { id: 'cash', group: 'shopping', th: 'ขอจ่ายเป็นเงินสด', local: '現金で払います。', reading: 'Genkin de haraimasu.', readingTh: 'เก็ง-กิง-เดะ ฮะ-ไร-มัส' },
  { id: 'tax', group: 'shopping', th: 'ราคานี้รวมภาษีแล้วหรือยัง', local: 'これは税込みですか。', reading: 'Kore wa zeikomi desu ka.', readingTh: 'โคะ-เระ-วะ เซ-โคะ-มิ เดส-กะ' },
  { id: 'discount', group: 'shopping', th: 'ลดราคาได้ไหม', local: '少し安くなりますか。', reading: 'Sukoshi yasuku narimasu ka.', readingTh: 'สุ-โคะ-ชิ ยะ-สุ-คุ นะ-ริ-มัส-กะ' },
  { id: 'bag', group: 'shopping', th: 'ขอถุงใส่ของหน่อย', local: '袋をください。', reading: 'Fukuro o kudasai.', readingTh: 'ฟุ-คุ-โระ โอะ คุ-ดะ-ไซ' },
  { id: 'again', group: 'shopping', th: 'ช่วยพูดอีกครั้งได้ไหม', local: 'もう一度言ってください。', reading: 'Mō ichido itte kudasai.', readingTh: 'โม-อิ-จิ-โดะ อิต-เตะ คุ-ดะ-ไซ' },
  { id: 'write', group: 'shopping', th: 'ช่วยเขียนราคาให้ดูหน่อย', local: '値段を書いてください。', reading: 'Nedan o kaite kudasai.', readingTh: 'เนะ-ดัง โอะ ไค-เตะ คุ-ดะ-ไซ' },
  { id: 'wrong', group: 'shopping', th: 'เงินทอนไม่ถูกต้อง', local: 'おつりが違います。', reading: 'Otsuri ga chigaimasu.', readingTh: 'โอะ-ซึ-ริ-งะ จิ-งา-อิ-มัส' },
  { id: 'credit_card', group: 'shopping', th: 'จ่ายด้วยบัตรได้ไหม', local: 'カードで払えますか。', reading: 'Kādo de haraemasu ka.', readingTh: 'คา-โดะ-เดะ ฮะ-ระ-เอะ-มัส-กะ' },
  { id: 'receipt', group: 'shopping', th: 'ขอใบเสร็จด้วย', local: 'レシートをください。', reading: 'Reshīto o kudasai.', readingTh: 'เระ-ชี-โตะ โอะ คุ-ดะ-ไซ' },
  { id: 'try_on', group: 'shopping', th: 'ลองได้ไหม', local: '試着できますか。', reading: 'Shichaku dekimasu ka.', readingTh: 'ชิ-ชะ-คุ เดะ-คิ-มัส-กะ' },
  { id: 'other_size', group: 'shopping', th: 'มีไซส์อื่นไหม', local: '他のサイズはありますか。', reading: 'Hoka no saizu wa arimasu ka.', readingTh: 'โฮะ-คะ-โนะ ไซ-ซึ วะ อะ-ริ-มัส-กะ' },
  { id: 'other_color', group: 'shopping', th: 'มีสีอื่นไหม', local: '他の色はありますか。', reading: 'Hoka no iro wa arimasu ka.', readingTh: 'โฮะ-คะ-โนะ อิ-โระ วะ อะ-ริ-มัส-กะ' },
  { id: 'return', group: 'shopping', th: 'คืนสินค้าได้ไหม', local: '返品できますか。', reading: 'Henpin dekimasu ka.', readingTh: 'เฮ็ม-ปิง เดะ-คิ-มัส-กะ' },
  { id: 'too_expensive', group: 'shopping', th: 'แพงไป', local: '高すぎます。', reading: 'Takasugimasu.', readingTh: 'ทะ-คะ-สุ-กิ-มัส' },
  { id: 'gift_wrap', group: 'shopping', th: 'ห่อเป็นของขวัญได้ไหม', local: 'ギフト包装できますか。', reading: 'Gifuto hōsō dekimasu ka.', readingTh: 'กิ-ฟุ-โตะ โฮ-โซ เดะ-คิ-มัส-กะ' },
  { id: 'genuine', group: 'shopping', th: 'ของแท้ไหม', local: '本物ですか。', reading: 'Honmono desu ka.', readingTh: 'ฮง-โมะ-โนะ เดส-กะ' },
  { id: 'cheaper', group: 'shopping', th: 'มีถูกกว่านี้ไหม', local: 'もっと安いのはありますか。', reading: 'Motto yasui no wa arimasu ka.', readingTh: 'มต-โตะ ยะ-สุ-อิ โนะ วะ อะ-ริ-มัส-กะ' },

  // การสั่งอาหารและเครื่องดื่ม
  { id: 'menu', group: 'food', th: 'ขอเมนูหน่อย', local: 'メニューをください。', reading: 'Menyū o kudasai.', readingTh: 'เมะ-นิว โอะ คุ-ดะ-ไซ' },
  { id: 'order_this', group: 'food', th: 'เอาอันนี้หนึ่งที่', local: 'これを一つください。', reading: 'Kore o hitotsu kudasai.', readingTh: 'โคะ-เระ โอะ ฮิ-โตะ-สึ คุ-ดะ-ไซ' },
  { id: 'no_spicy', group: 'food', th: 'ไม่ใส่เผ็ด', local: '辛くしないでください。', reading: 'Karaku shinaide kudasai.', readingTh: 'คะ-ระ-คุ ชิ-ไน-เดะ คุ-ดะ-ไซ' },
  { id: 'water', group: 'food', th: 'ขอน้ำเปล่าหน่อย', local: 'お水をください。', reading: 'Omizu o kudasai.', readingTh: 'โอะ-มิ-ซึ โอะ คุ-ดะ-ไซ' },
  { id: 'ice', group: 'food', th: 'ขอน้ำแข็งหน่อย', local: '氷をください。', reading: 'Kōri o kudasai.', readingTh: 'โค-ริ โอะ คุ-ดะ-ไซ' },
  { id: 'bill', group: 'food', th: 'เช็กบิลด้วย', local: 'お会計をお願いします。', reading: 'Okaikei o onegaishimasu.', readingTh: 'โอะ-ไค-เค โอะ โอะ-เนะ-ไง-ชิ-มัส' },
  { id: 'delicious', group: 'food', th: 'อร่อยมาก', local: 'とても美味しいです！', reading: 'Totemo oishii desu!', readingTh: 'โทะ-เตะ-โมะ โอะ-อิ-ชี เดส' },
  { id: 'recommend', group: 'food', th: 'แนะนำอะไรดี', local: 'おすすめは何ですか。', reading: 'Osusume wa nan desu ka.', readingTh: 'โอะ-สุ-สุ-เมะ วะ นัง เดส-กะ' },
  { id: 'vegetarian', group: 'food', th: 'กินมังสวิรัติ', local: '私はベジタリアンです。', reading: 'Watashi wa bejitarian desu.', readingTh: 'วะ-ตะ-ชิ วะ เบะ-จิ-ตะ-ริ-อัง เดส' },
  { id: 'allergy', group: 'food', th: 'แพ้อาหารทะเล', local: '海鮮アレルギーがあります。', reading: 'Kaisen arerugī ga arimasu.', readingTh: 'ไค-เซ็ง อะ-เระ-รุ-กี งะ อะ-ริ-มัส' },
  { id: 'takeaway', group: 'food', th: 'ห่อกลับบ้าน', local: 'テイクアウトでお願いします。', reading: 'Teikuauto de onegaishimasu.', readingTh: 'เท-คุ-เอา-โตะ เดะ โอะ-เนะ-ไง-ชิ-มัส' },
  { id: 'more_rice', group: 'food', th: 'ขอข้าวเพิ่ม', local: 'ご飯をおかわりください。', reading: 'Gohan o okawari kudasai.', readingTh: 'โกะ-ฮัง โอะ โอะ-คะ-วะ-ริ คุ-ดะ-ไซ' },
  { id: 'chopsticks', group: 'food', th: 'ขอตะเกียบ', local: 'お箸をください。', reading: 'Ohashi o kudasai.', readingTh: 'โอะ-ฮะ-ชิ โอะ คุ-ดะ-ไซ' },
  { id: 'less_spicy', group: 'food', th: 'เผ็ดน้อยหน่อย', local: '辛さ控えめでお願いします。', reading: 'Karasa hikaeme de onegaishimasu.', readingTh: 'คะ-ระ-ซะ ฮิ-คะ-เอะ-เมะ เดะ โอะ-เนะ-ไง-ชิ-มัส' },
  { id: 'hot_drink', group: 'food', th: 'ขอร้อน', local: 'ホットでお願いします。', reading: 'Hotto de onegaishimasu.', readingTh: 'ฮต-โตะ เดะ โอะ-เนะ-ไง-ชิ-มัส' },
  { id: 'cold_drink', group: 'food', th: 'ขอเย็น', local: 'アイスでお願いします。', reading: 'Aisu de onegaishimasu.', readingTh: 'อะ-อิ-สุ เดะ โอะ-เนะ-ไง-ชิ-มัส' },
  { id: 'spoon_fork', group: 'food', th: 'ขอช้อนส้อม', local: 'スプーンとフォークをください。', reading: 'Supūn to fōku o kudasai.', readingTh: 'สุ-ปุน-โตะ โฟ-คุ โอะ คุ-ดะ-ไซ' },
  { id: 'tissue', group: 'food', th: 'ขอกระดาษทิชชู่', local: 'ティッシュをください。', reading: 'Tisshu o kudasai.', readingTh: 'ทิส-ชุ โอะ คุ-ดะ-ไซ' },
  { id: 'no_sugar', group: 'food', th: 'ไม่ใส่น้ำตาล', local: '砂糖なしでお願いします。', reading: 'Satō nashi de onegaishimasu.', readingTh: 'ซะ-โต นะ-ชิ เดะ โอะ-เนะ-ไง-ชิ-มัส' },
  { id: 'beer', group: 'food', th: 'ขอเบียร์', local: 'ビールをください。', reading: 'Bīru o kudasai.', readingTh: 'บี-รุ โอะ คุ-ดะ-ไซ' },

  // การเดินทางและถามทาง
  { id: 'restroom', group: 'travel', th: 'ห้องน้ำอยู่ที่ไหน', local: 'トイレはどこですか。', reading: 'Toire wa doko desu ka.', readingTh: 'โท-อิ-เระ วะ โดะ-โคะ เดส-กะ' },
  { id: 'station', group: 'travel', th: 'สถานีรถไฟอยู่ที่ไหน', local: '駅はどこですか。', reading: 'Eki wa doko desu ka.', readingTh: 'เอะ-กิ วะ โดะ-โคะ เดส-กะ' },
  { id: 'where_this', group: 'travel', th: 'ที่นี่ไปยังไง', local: 'ここへはどう行きますか。', reading: 'Koko e wa dō ikimasu ka.', readingTh: 'โคะ-โคะ-เอะ วะ โด-อิ-กิ-มัส-กะ' },
  { id: 'fare', group: 'travel', th: 'ไปที่นี่เท่าไร', local: 'ここまでいくらですか。', reading: 'Koko made ikura desu ka.', readingTh: 'โคะ-โคะ-มะ-เดะ อิ-คุ-ระ เดส-กะ' },
  { id: 'ticket', group: 'travel', th: 'ขอซื้อตั๋วหนึ่งใบ', local: '切符を一枚ください。', reading: 'Kippu o ichimai kudasai.', readingTh: 'คิป-ปุ โอะ อิ-จิ-ไม คุ-ดะ-ไซ' },
  { id: 'how_far', group: 'travel', th: 'เดินไปไกลไหม', local: '歩いて遠いですか。', reading: 'Aruite tōi desu ka.', readingTh: 'อะ-รุ-อิ-เตะ โท-อิ เดส-กะ' },
  { id: 'taxi', group: 'travel', th: 'เรียกแท็กซี่ให้หน่อย', local: 'タクシーを呼んでください。', reading: 'Takushī o yonde kudasai.', readingTh: 'ทะ-คุ-ชี โอะ ยน-เดะ คุ-ดะ-ไซ' },
  { id: 'airport', group: 'travel', th: 'สนามบินอยู่ที่ไหน', local: '空港はどこですか。', reading: 'Kūkō wa doko desu ka.', readingTh: 'คู-โค วะ โดะ-โคะ เดส-กะ' },
  { id: 'hotel', group: 'travel', th: 'โรงแรมอยู่ที่ไหน', local: 'ホテルはどこですか。', reading: 'Hoteru wa doko desu ka.', readingTh: 'โฮะ-เตะ-รุ วะ โดะ-โคะ เดส-กะ' },
  { id: 'turn_left', group: 'travel', th: 'เลี้ยวซ้าย', local: '左に曲がってください。', reading: 'Hidari ni magatte kudasai.', readingTh: 'ฮิ-ดะ-ริ นิ มะ-กัต-เตะ คุ-ดะ-ไซ' },
  { id: 'turn_right', group: 'travel', th: 'เลี้ยวขวา', local: '右に曲がってください。', reading: 'Migi ni magatte kudasai.', readingTh: 'มิ-กิ นิ มะ-กัต-เตะ คุ-ดะ-ไซ' },
  { id: 'wifi', group: 'travel', th: 'มี wifi ไหม', local: 'WiFiはありますか。', reading: 'Waifai wa arimasu ka.', readingTh: 'ไว-ไฟ วะ อะ-ริ-มัส-กะ' },
  { id: 'go_straight', group: 'travel', th: 'ตรงไป', local: 'まっすぐ行ってください。', reading: 'Massugu itte kudasai.', readingTh: 'มัส-สุ-กุ อิต-เตะ คุ-ดะ-ไซ' },
  { id: 'stop_here', group: 'travel', th: 'จอดตรงนี้', local: 'ここで止めてください。', reading: 'Koko de tomete kudasai.', readingTh: 'โคะ-โคะ-เดะ โทะ-เมะ-เตะ คุ-ดะ-ไซ' },
  { id: 'take_photo', group: 'travel', th: 'ช่วยถ่ายรูปให้หน่อย', local: '写真を撮ってもらえますか。', reading: 'Shashin o totte moraemasu ka.', readingTh: 'ชะ-ชิน โอะ ทต-เตะ โมะ-ระ-เอะ-มัส-กะ' },
  { id: 'convenience_store', group: 'travel', th: 'ร้านสะดวกซื้ออยู่ไหน', local: 'コンビニはどこですか。', reading: 'Konbini wa doko desu ka.', readingTh: 'คม-บิ-นิ วะ โดะ-โคะ เดส-กะ' },
  { id: 'hospital', group: 'travel', th: 'โรงพยาบาลอยู่ที่ไหน', local: '病院はどこですか。', reading: 'Byōin wa doko desu ka.', readingTh: 'เบียว-อิน วะ โดะ-โคะ เดส-กะ' },
  { id: 'pharmacy', group: 'travel', th: 'ร้านขายยาอยู่ไหน', local: '薬局はどこですか。', reading: 'Yakkyoku wa doko desu ka.', readingTh: 'ยัก-เคียว-คุ วะ โดะ-โคะ เดส-กะ' },
  { id: 'police', group: 'travel', th: 'สถานีตำรวจอยู่ที่ไหน', local: '交番はどこですか。', reading: 'Kōban wa doko desu ka.', readingTh: 'โค-บัง วะ โดะ-โคะ เดส-กะ' },
  { id: 'atm', group: 'travel', th: 'ตู้ ATM อยู่ไหน', local: 'ATMはどこですか。', reading: 'ATM wa doko desu ka.', readingTh: 'เอทีเอ็ม วะ โดะ-โคะ เดส-กะ' },

  // การทักทายและทั่วไป
  { id: 'hello', group: 'greeting', th: 'สวัสดี', local: 'こんにちは。', reading: 'Konnichiwa.', readingTh: 'คอน-นิ-จิ-วะ' },
  { id: 'excuse', group: 'greeting', th: 'ขอโทษ / ขออนุญาต', local: 'すみません。', reading: 'Sumimasen.', readingTh: 'สุ-มิ-มะ-เซ็น' },
  { id: 'thanks', group: 'greeting', th: 'ขอบคุณ', local: 'ありがとうございます。', reading: 'Arigatō gozaimasu.', readingTh: 'อะ-ริ-งา-โตะ โกะ-ไซ-มัส' },
  { id: 'no_problem', group: 'greeting', th: 'ไม่เป็นไร', local: '大丈夫です。', reading: 'Daijōbu desu.', readingTh: 'ได-โจ-บุ เดส' },
  { id: 'no_speak', group: 'greeting', th: 'ฉันพูดภาษาญี่ปุ่นไม่ได้', local: '日本語が話せません。', reading: 'Nihongo ga hanasemasen.', readingTh: 'นิ-ฮง-โงะ-งะ ฮะ-นะ-เซะ-มะ-เซ็น' },
  { id: 'help', group: 'greeting', th: 'ช่วยหน่อยได้ไหม', local: '助けていただけますか。', reading: 'Tasukete itadakemasu ka.', readingTh: 'ทะ-สุ-เกะ-เตะ อิ-ทะ-ดะ-เกะ-มัส-กะ' },
  { id: 'goodbye', group: 'greeting', th: 'ลาก่อน', local: 'さようなら。', reading: 'Sayōnara.', readingTh: 'ซะ-โย-นะ-ระ' },
  { id: 'yes', group: 'greeting', th: 'ใช่ / ได้', local: 'はい。', reading: 'Hai.', readingTh: 'ไฮ' },
  { id: 'no', group: 'greeting', th: 'ไม่', local: 'いいえ。', reading: 'Iie.', readingTh: 'อี-เอะ' },
  { id: 'wait', group: 'greeting', th: 'รอสักครู่', local: 'ちょっと待ってください。', reading: 'Chotto matte kudasai.', readingTh: 'จ็อต-โตะ มัต-เตะ คุ-ดะ-ไซ' },
  { id: 'understand', group: 'greeting', th: 'เข้าใจแล้ว', local: 'わかりました。', reading: 'Wakarimashita.', readingTh: 'วะ-คะ-ริ-มะ-ชิ-ตะ' },
  { id: 'dont_understand', group: 'greeting', th: 'ไม่เข้าใจ', local: 'わかりません。', reading: 'Wakarimasen.', readingTh: 'วะ-คะ-ริ-มะ-เซ็น' },
  { id: 'nice_meet', group: 'greeting', th: 'ยินดีที่ได้รู้จัก', local: 'はじめまして。', reading: 'Hajimemashite.', readingTh: 'ฮะ-จิ-เมะ-มะ-ชิ-เตะ' },
  { id: 'my_name', group: 'greeting', th: 'ฉันชื่อ...', local: '私の名前は...です。', reading: 'Watashi no namae wa...desu.', readingTh: 'วะ-ตะ-ชิ โนะ นะ-มะ-เอะ วะ...เดส' },
  { id: 'from_thailand', group: 'greeting', th: 'มาจากประเทศไทย', local: 'タイから来ました。', reading: 'Tai kara kimashita.', readingTh: 'ทะ-อิ คะ-ระ คิ-มะ-ชิ-ตะ' },
  { id: 'please', group: 'greeting', th: 'ได้โปรด / กรุณา', local: 'お願いします。', reading: 'Onegaishimasu.', readingTh: 'โอะ-เนะ-ไง-ชิ-มัส' },
  { id: 'sorry_bother', group: 'greeting', th: 'ขอโทษที่รบกวน', local: 'お邪魔します。', reading: 'Ojama shimasu.', readingTh: 'โอะ-จะ-มะ ชิ-มัส' },
  { id: 'emergency', group: 'greeting', th: 'ช่วยด้วย! (ฉุกเฉิน)', local: '助けて！', reading: 'Tasukete!', readingTh: 'ทะ-สุ-เกะ-เตะ' },

  // คำชมและคำยกย่อง
  { id: 'cute', group: 'compliment', th: 'น่ารัก', local: 'かわいい！', reading: 'Kawaii!', readingTh: 'คะ-วะ-อิ-อิ' },
  { id: 'beautiful', group: 'compliment', th: 'สวย', local: 'きれい！', reading: 'Kirei!', readingTh: 'คิ-เร' },
  { id: 'handsome', group: 'compliment', th: 'หล่อ', local: 'かっこいい！', reading: 'Kakkoii!', readingTh: 'คัก-โค-อิ-อิ' },
  { id: 'good_looking', group: 'compliment', th: 'ดูดี', local: 'すてき！', reading: 'Suteki!', readingTh: 'สุ-เตะ-คิ' },
  { id: 'cool', group: 'compliment', th: 'เท่', local: 'クール！', reading: 'Kūru!', readingTh: 'คู-รุ' },
  { id: 'amazing', group: 'compliment', th: 'เยี่ยมมาก', local: 'すごい！', reading: 'Sugoi!', readingTh: 'สุ-โกะ-อิ' },
  { id: 'talented', group: 'compliment', th: 'เก่งมาก', local: '上手ですね！', reading: 'Jōzu desu ne!', readingTh: 'โจ-ซึ เดส เนะ' },
  { id: 'kind', group: 'compliment', th: 'ใจดี', local: '優しいですね！', reading: 'Yasashii desu ne!', readingTh: 'ยะ-ซะ-ชี เดส เนะ' },
  { id: 'stylish', group: 'compliment', th: 'แต่งตัวดี', local: 'おしゃれですね！', reading: 'Oshare desu ne!', readingTh: 'โอะ-ชะ-เระ เดส เนะ' },
  { id: 'friendly', group: 'compliment', th: 'เป็นมิตร', local: '親切ですね！', reading: 'Shinsetsu desu ne!', readingTh: 'ชิน-เซ็ตสึ เดส เนะ' },
  { id: 'smart', group: 'compliment', th: 'ฉลาดมาก', local: '頭がいいですね！', reading: 'Atama ga ii desu ne!', readingTh: 'อะ-ทะ-มะ งะ อี เดส เนะ' },
  { id: 'hardworking', group: 'compliment', th: 'ขยันมาก', local: '頑張っていますね！', reading: 'Ganbatte imasu ne!', readingTh: 'กัม-บัต-เตะ อิ-มัส เนะ' },
  { id: 'warm', group: 'compliment', th: 'อบอุ่น', local: '心が温かいですね！', reading: 'Kokoro ga atatakai desu ne!', readingTh: 'โคะ-โคะ-โระ งะ อะ-ทะ-ทะ-ไค เดส เนะ' },
  { id: 'fun', group: 'compliment', th: 'สนุกด้วย', local: '面白いですね！', reading: 'Omoshiroi desu ne!', readingTh: 'โอะ-โมะ-ชิ-โรย เดส เนะ' },

  // ขอความช่วยเหลือ
  { id: 'help_me', group: 'help', th: 'ช่วยด้วย', local: '助けて！', reading: 'Tasukete!', readingTh: 'ทะ-สุ-เกะ-เตะ' },
  { id: 'need_help', group: 'help', th: 'ฉันต้องการความช่วยเหลือ', local: '助けが必要です。', reading: 'Tasuke ga hitsuyō desu.', readingTh: 'ทะ-สุ-เกะ งะ ฮิ-ซึ-โย เดส' },
  { id: 'can_help', group: 'help', th: 'ช่วยฉันหน่อยได้ไหม', local: '手伝ってもらえますか。', reading: 'Tetsudatte moraemasu ka.', readingTh: 'เท็ต-สึ-ดัต-เตะ โมะ-ระ-เอะ-มัส กะ' },
  { id: 'lost_way', group: 'help', th: 'ฉันหลงทาง', local: '道に迷いました。', reading: 'Michi ni mayoimashita.', readingTh: 'มิ-ชิ นิ มะ-โยย-มะ-ชิ-ตะ' },
  { id: 'lost_item', group: 'help', th: 'ฉันทำของหาย', local: '物をなくしました。', reading: 'Mono o nakushimashita.', readingTh: 'โมะ-โนะ โอะ นะ-คุ-ชิ-มะ-ชิ-ตะ' },
  { id: 'not_well', group: 'help', th: 'ฉันไม่สบาย', local: '具合が悪いです。', reading: 'Guai ga warui desu.', readingTh: 'กุ-ไอ งะ วะ-รุ-อิ เดส' },
  { id: 'call_ambulance', group: 'help', th: 'ช่วยเรียกรถพยาบาล', local: '救急車を呼んでください。', reading: 'Kyūkyūsha o yonde kudasai.', readingTh: 'คิว-คิว-ชะ โอะ โยน-เดะ คุ-ดะ-ไซ' },
  { id: 'call_police', group: 'help', th: 'ช่วยเรียกตำรวจ', local: '警察を呼んでください。', reading: 'Keisatsu o yonde kudasai.', readingTh: 'เค-ซัต-สึ โอะ โยน-เดะ คุ-ดะ-ไซ' },
  { id: 'need_interpreter', group: 'help', th: 'ฉันต้องการล่าม', local: '通訳が必要です。', reading: 'Tsūyaku ga hitsuyō desu.', readingTh: 'ซือ-ยะ-คุ งะ ฮิ-ซึ-โย เดส' },
  { id: 'translate_this', group: 'help', th: 'ช่วยแปลให้หน่อย', local: '翻訳してください。', reading: 'Hon\'yaku shite kudasai.', readingTh: 'ฮง-ยะ-คุ ชิ-เตะ คุ-ดะ-ไซ' },
  { id: 'write_down', group: 'help', th: 'ช่วยเขียนให้ดูหน่อย', local: '書いてください。', reading: 'Kaite kudasai.', readingTh: 'ไค-เตะ คุ-ดะ-ไซ' },
  { id: 'contact_embassy', group: 'help', th: 'ฉันต้องการติดต่อสถานทูต', local: '大使館に連絡したいです。', reading: 'Taishikan ni renraku shitai desu.', readingTh: 'ไท-ชิ-คัน นิ เร็น-ระ-คุ ชิ-ไต เดส' },
  { id: 'lost_passport', group: 'help', th: 'ฉันทำพาสปอร์ตหาย', local: 'パスポートをなくしました。', reading: 'Pasupōto o nakushimashita.', readingTh: 'พะ-สุ-โพ-โตะ โอะ นะ-คุ-ชิ-มะ-ชิ-ตะ' },
  { id: 'lost_bag', group: 'help', th: 'ฉันทำกระเป๋าหาย', local: 'かばんをなくしました。', reading: 'Kaban o nakushimashita.', readingTh: 'คะ-บัน โอะ นะ-คุ-ชิ-มะ-ชิ-ตะ' },
  { id: 'speak_thai', group: 'help', th: 'มีคนพูดภาษาไทยไหม', local: 'タイ語を話せる人はいますか。', reading: 'Taigo o hanaseru hito wa imasu ka.', readingTh: 'ไท-โกะ โอะ ฮะ-นะ-เซะ-รุ ฮิ-โตะ วะ อิ-มัส กะ' },
  { id: 'contact_for_me', group: 'help', th: 'ช่วยติดต่อให้หน่อย', local: '連絡してください。', reading: 'Renraku shite kudasai.', readingTh: 'เร็น-ระ-คุ ชิ-เตะ คุ-ดะ-ไซ' },
  { id: 'stolen', group: 'help', th: 'ของฉันถูกขโมย', local: '盗まれました。', reading: 'Nusumaremashita.', readingTh: 'นุ-สุ-มะ-เระ-มะ-ชิ-ตะ' },
  { id: 'accident', group: 'help', th: 'เกิดอุบัติเหตุ', local: '事故がありました。', reading: 'Jiko ga arimashita.', readingTh: 'จิ-โกะ งะ อะ-ริ-มะ-ชิ-ตะ' },
];

const vi: Phrase[] = [
  // การซื้อของและจ่ายเงิน
  { id: 'total', group: 'shopping', th: 'ทั้งหมดเท่าไร', local: 'Tổng cộng bao nhiêu tiền?', reading: 'Tong cong bao nhieu tien?', readingTh: 'ต๋ง-ก่ง บาว-เญียว เตี่ยน' },
  { id: 'change', group: 'shopping', th: 'เงินทอนเท่าไร', local: 'Tiền thối lại bao nhiêu?', reading: 'Tien thoi lai bao nhieu?', readingTh: 'เตี่ยน-โท้ย-หล่าย บาว-เญียว' },
  { id: 'cash', group: 'shopping', th: 'ขอจ่ายเป็นเงินสด', local: 'Tôi trả bằng tiền mặt.', reading: 'Toi tra bang tien mat.', readingTh: 'โตย-จ๋า บั่ง เตี่ยน-หมัด' },
  { id: 'tax', group: 'shopping', th: 'ราคานี้รวมภาษีแล้วหรือยัง', local: 'Giá này đã bao gồm thuế chưa?', reading: 'Gia nay da bao gom thue chua?', readingTh: 'ซ้า-หนั่ย ด๊า บาว-โหม เถว้ เจือ' },
  { id: 'discount', group: 'shopping', th: 'ลดราคาได้ไหม', local: 'Giảm giá một chút được không?', reading: 'Giam gia mot chut duoc khong?', readingTh: 'ส๋าม-ซ้า หมต-จุ๊ต เดือก-คง' },
  { id: 'bag', group: 'shopping', th: 'ขอถุงใส่ของหน่อย', local: 'Cho tôi xin một cái túi.', reading: 'Cho toi xin mot cai tui.', readingTh: 'จอ-โตย-ซิน หมต-ก๊าย-ตุ๊ย' },
  { id: 'again', group: 'shopping', th: 'ช่วยพูดอีกครั้งได้ไหม', local: 'Làm ơn nói lại được không?', reading: 'Lam on noi lai duoc khong?', readingTh: 'หล่าม-เอิน น้อย-หล่าย เดือก-คง' },
  { id: 'write', group: 'shopping', th: 'ช่วยเขียนราคาให้ดูหน่อย', local: 'Làm ơn viết giá ra cho tôi xem.', reading: 'Lam on viet gia ra cho toi xem.', readingTh: 'หล่าม-เอิน เวี๊ยต-ซ้า ซา จอ-โตย-แซม' },
  { id: 'wrong', group: 'shopping', th: 'เงินทอนไม่ถูกต้อง', local: 'Tiền thối lại không đúng.', reading: 'Tien thoi lai khong dung.', readingTh: 'เตี่ยน-โท้ย-หล่าย คง-ดุ๊ง' },
  { id: 'credit_card', group: 'shopping', th: 'จ่ายด้วยบัตรได้ไหม', local: 'Có thể thanh toán bằng thẻ không?', reading: 'Co the thanh toan bang the khong?', readingTh: 'ก๊อ-เท ทัญ-โต๋าน บั่ง-เท้ คง' },
  { id: 'receipt', group: 'shopping', th: 'ขอใบเสร็จด้วย', local: 'Cho tôi hóa đơn.', reading: 'Cho toi hoa don.', readingTh: 'จอ-โตย ฮว้า-เดิน' },
  { id: 'try_on', group: 'shopping', th: 'ลองได้ไหม', local: 'Tôi có thể thử được không?', reading: 'Toi co the thu duoc khong?', readingTh: 'โตย-ก๊อ-เท ถู๋-เดือก-คง' },
  { id: 'other_size', group: 'shopping', th: 'มีไซส์อื่นไหม', local: 'Có size khác không?', reading: 'Co size khac khong?', readingTh: 'ก๊อ ไซ ค๊าก คง' },
  { id: 'other_color', group: 'shopping', th: 'มีสีอื่นไหม', local: 'Có màu khác không?', reading: 'Co mau khac khong?', readingTh: 'ก๊อ ม่าว ค๊าก คง' },
  { id: 'return', group: 'shopping', th: 'คืนสินค้าได้ไหม', local: 'Tôi có thể trả lại được không?', reading: 'Toi co the tra lai duoc khong?', readingTh: 'โตย-ก๊อ-เท จ๋า-หล่าย เดือก-คง' },
  { id: 'too_expensive', group: 'shopping', th: 'แพงไป', local: 'Đắt quá.', reading: 'Dat qua.', readingTh: 'ดั๊ด-กว๊า' },
  { id: 'gift_wrap', group: 'shopping', th: 'ห่อเป็นของขวัญได้ไหม', local: 'Có thể gói quà được không?', reading: 'Co the goi qua duoc khong?', readingTh: 'ก๊อ-เท ก๊อย-กว่า เดือก-คง' },
  { id: 'genuine', group: 'shopping', th: 'ของแท้ไหม', local: 'Đây là hàng thật không?', reading: 'Day la hang that khong?', readingTh: 'เดย-หล่า ห่าง-ทัด คง' },
  { id: 'cheaper', group: 'shopping', th: 'มีถูกกว่านี้ไหม', local: 'Có cái rẻ hơn không?', reading: 'Co cai re hon khong?', readingTh: 'ก๊อ-ก๊าย แซ่-เหิน คง' },

  // การสั่งอาหารและเครื่องดื่ม
  { id: 'menu', group: 'food', th: 'ขอเมนูหน่อย', local: 'Cho tôi xem thực đơn.', reading: 'Cho toi xem thuc don.', readingTh: 'จอ-โตย-แซม ถึก-เดิน' },
  { id: 'order_this', group: 'food', th: 'เอาอันนี้หนึ่งที่', local: 'Cho tôi một phần món này.', reading: 'Cho toi mot phan mon nay.', readingTh: 'จอ-โตย หมต-ฝั่น ม้อน-หนั่ย' },
  { id: 'no_spicy', group: 'food', th: 'ไม่ใส่เผ็ด', local: 'Không cay nhé.', reading: 'Khong cay nhe.', readingTh: 'คง-กาย แญ้' },
  { id: 'water', group: 'food', th: 'ขอน้ำเปล่าหน่อย', local: 'Cho tôi một ly nước lọc.', reading: 'Cho toi mot ly nuoc loc.', readingTh: 'จอ-โตย หมต-ลี เนื้อก-หลอก' },
  { id: 'ice', group: 'food', th: 'ขอน้ำแข็งหน่อย', local: 'Cho tôi thêm đá nhé.', reading: 'Cho toi them da nhe.', readingTh: 'จอ-โตย เทม-ด๊า แญ้' },
  { id: 'bill', group: 'food', th: 'เช็กบิลด้วย', local: 'Tính tiền giúp tôi.', reading: 'Tinh tien giup toi.', readingTh: 'ติ๊ญ-เตี่ยน ซุ๊ป-โตย' },
  { id: 'delicious', group: 'food', th: 'อร่อยมาก', local: 'Rất ngon!', reading: 'Rat ngon!', readingTh: 'ซัต-งอน' },
  { id: 'recommend', group: 'food', th: 'แนะนำอะไรดี', local: 'Bạn giới thiệu món gì?', reading: 'Ban gioi thieu mon gi?', readingTh: 'บัญ-เหยย-เถียว ม้อน-ซี' },
  { id: 'vegetarian', group: 'food', th: 'กินมังสวิรัติ', local: 'Tôi ăn chay.', reading: 'Toi an chay.', readingTh: 'โตย-อาน-จาย' },
  { id: 'allergy', group: 'food', th: 'แพ้อาหารทะเล', local: 'Tôi bị dị ứng hải sản.', reading: 'Toi bi di ung hai san.', readingTh: 'โตย-บี่-ดี-อึง ห่าย-ซ๋าน' },
  { id: 'takeaway', group: 'food', th: 'ห่อกลับบ้าน', local: 'Cho tôi mang về.', reading: 'Cho toi mang ve.', readingTh: 'จอ-โตย มัง-เว๊' },
  { id: 'more_rice', group: 'food', th: 'ขอข้าวเพิ่ม', local: 'Cho thêm cơm.', reading: 'Cho them com.', readingTh: 'จอ-เทม-เกิม' },
  { id: 'chopsticks', group: 'food', th: 'ขอตะเกียบ', local: 'Cho tôi đũa.', reading: 'Cho toi dua.', readingTh: 'จอ-โตย-ดว่า' },
  { id: 'less_spicy', group: 'food', th: 'เผ็ดน้อยหน่อย', local: 'Ít cay thôi.', reading: 'It cay thoi.', readingTh: 'อิด-กาย-ทอย' },
  { id: 'hot_drink', group: 'food', th: 'ขอร้อน', local: 'Cho nóng.', reading: 'Cho nong.', readingTh: 'จอ-น้อง' },
  { id: 'cold_drink', group: 'food', th: 'ขอเย็น', local: 'Cho lạnh.', reading: 'Cho lanh.', readingTh: 'จอ-หลั่ญ' },
  { id: 'spoon_fork', group: 'food', th: 'ขอช้อนส้อม', local: 'Cho tôi thìa và nĩa.', reading: 'Cho toi thia va nia.', readingTh: 'จอ-โตย เทีย-หว่า-เนีย' },
  { id: 'tissue', group: 'food', th: 'ขอกระดาษทิชชู่', local: 'Cho tôi khăn giấy.', reading: 'Cho toi khan giay.', readingTh: 'จอ-โตย ค๋าน-ซ๊าย' },
  { id: 'no_sugar', group: 'food', th: 'ไม่ใส่น้ำตาล', local: 'Không đường.', reading: 'Khong duong.', readingTh: 'คง-เดือง' },
  { id: 'beer', group: 'food', th: 'ขอเบียร์', local: 'Cho tôi một ly bia.', reading: 'Cho toi mot ly bia.', readingTh: 'จอ-โตย หมต-ลี เบีย' },

  // การเดินทางและถามทาง
  { id: 'restroom', group: 'travel', th: 'ห้องน้ำอยู่ที่ไหน', local: 'Nhà vệ sinh ở đâu?', reading: 'Nha ve sinh o dau?', readingTh: 'หญ่า-เหวะ-ซิญ เอ๋อ-เดา' },
  { id: 'station', group: 'travel', th: 'สถานีรถไฟอยู่ที่ไหน', local: 'Nhà ga ở đâu?', reading: 'Nha ga o dau?', readingTh: 'หญ่า-กา เอ๋อ-เดา' },
  { id: 'where_this', group: 'travel', th: 'ที่นี่ไปยังไง', local: 'Cho hỏi đi đến đây thế nào?', reading: 'Cho hoi di den day the nao?', readingTh: 'จอ-หอย ดี-เด๊น-เดย เท้-หน่าว' },
  { id: 'fare', group: 'travel', th: 'ไปที่นี่เท่าไร', local: 'Đi đến đây bao nhiêu tiền?', reading: 'Di den day bao nhieu tien?', readingTh: 'ดี-เด๊น-เดย บาว-เญียว เตี่ยน' },
  { id: 'ticket', group: 'travel', th: 'ขอซื้อตั๋วหนึ่งใบ', local: 'Cho tôi mua một vé.', reading: 'Cho toi mua mot ve.', readingTh: 'จอ-โตย มัว หมต-แว้' },
  { id: 'how_far', group: 'travel', th: 'เดินไปไกลไหม', local: 'Đi bộ có xa không?', reading: 'Di bo co xa khong?', readingTh: 'ดี-โบะ ก๊อ ซา คง' },
  { id: 'taxi', group: 'travel', th: 'เรียกแท็กซี่ให้หน่อย', local: 'Gọi taxi giúp tôi.', reading: 'Goi taxi giup toi.', readingTh: 'กอย-แท็กซี่ ซุ๊ป-โตย' },
  { id: 'airport', group: 'travel', th: 'สนามบินอยู่ที่ไหน', local: 'Sân bay ở đâu?', reading: 'San bay o dau?', readingTh: 'ซัน-บาย เอ๋อ-เดา' },
  { id: 'hotel', group: 'travel', th: 'โรงแรมอยู่ที่ไหน', local: 'Khách sạn ở đâu?', reading: 'Khach san o dau?', readingTh: 'ค๊าก-ซ๋าน เอ๋อ-เดา' },
  { id: 'turn_left', group: 'travel', th: 'เลี้ยวซ้าย', local: 'Rẽ trái.', reading: 'Re trai.', readingTh: 'แซ่-จ๊าย' },
  { id: 'turn_right', group: 'travel', th: 'เลี้ยวขวา', local: 'Rẽ phải.', reading: 'Re phai.', readingTh: 'แซ่-ฟ่าย' },
  { id: 'wifi', group: 'travel', th: 'มี wifi ไหม', local: 'Có wifi không?', reading: 'Co wifi khong?', readingTh: 'ก๊อ ไวไฟ คง' },
  { id: 'go_straight', group: 'travel', th: 'ตรงไป', local: 'Đi thẳng.', reading: 'Di thang.', readingTh: 'ดี-ทั่ง' },
  { id: 'stop_here', group: 'travel', th: 'จอดตรงนี้', local: 'Dừng ở đây.', reading: 'Dung o day.', readingTh: 'ซุ่ง-เอ๋อ-เดย' },
  { id: 'take_photo', group: 'travel', th: 'ช่วยถ่ายรูปให้หน่อย', local: 'Chụp ảnh giúp tôi được không?', reading: 'Chup anh giup toi duoc khong?', readingTh: 'จุบ-อั๊ญ ซุ๊ป-โตย เดือก-คง' },
  { id: 'convenience_store', group: 'travel', th: 'ร้านสะดวกซื้ออยู่ไหน', local: 'Cửa hàng tiện lợi ở đâu?', reading: 'Cua hang tien loi o dau?', readingTh: 'กวา-ห่าง เตี่ยน-เลย เอ๋อ-เดา' },
  { id: 'hospital', group: 'travel', th: 'โรงพยาบาลอยู่ที่ไหน', local: 'Bệnh viện ở đâu?', reading: 'Benh vien o dau?', readingTh: 'เบ็ญ-เวียน เอ๋อ-เดา' },
  { id: 'pharmacy', group: 'travel', th: 'ร้านขายยาอยู่ไหน', local: 'Nhà thuốc ở đâu?', reading: 'Nha thuoc o dau?', readingTh: 'หญ่า-ถูก เอ๋อ-เดา' },
  { id: 'police', group: 'travel', th: 'สถานีตำรวจอยู่ที่ไหน', local: 'Đồn công an ở đâu?', reading: 'Don cong an o dau?', readingTh: 'ด๋อน-กง-อาน เอ๋อ-เดา' },
  { id: 'atm', group: 'travel', th: 'ตู้ ATM อยู่ไหน', local: 'ATM ở đâu?', reading: 'ATM o dau?', readingTh: 'เอทีเอ็ม เอ๋อ-เดา' },

  // การทักทายและทั่วไป
  { id: 'hello', group: 'greeting', th: 'สวัสดี', local: 'Xin chào.', reading: 'Xin chao.', readingTh: 'ซิน-จ่าว' },
  { id: 'excuse', group: 'greeting', th: 'ขอโทษ / ขออนุญาต', local: 'Xin lỗi.', reading: 'Xin loi.', readingTh: 'ซิน-โหลย' },
  { id: 'thanks', group: 'greeting', th: 'ขอบคุณ', local: 'Cảm ơn.', reading: 'Cam on.', readingTh: 'ก๋าม-เอิน' },
  { id: 'no_problem', group: 'greeting', th: 'ไม่เป็นไร', local: 'Không sao đâu.', reading: 'Khong sao dau.', readingTh: 'คง-ซาว-เดา' },
  { id: 'no_speak', group: 'greeting', th: 'ฉันพูดภาษาเวียดนามไม่ได้', local: 'Tôi không nói được tiếng Việt.', reading: 'Toi khong noi duoc tieng Viet.', readingTh: 'โตย-คง-น้อย-เดือก เตี๊ยง-เหวียด' },
  { id: 'help', group: 'greeting', th: 'ช่วยหน่อยได้ไหม', local: 'Giúp tôi một chút được không?', reading: 'Giup toi mot chut duoc khong?', readingTh: 'ซุ๊ป-โตย หมต-จุ๊ต เดือก-คง' },
  { id: 'goodbye', group: 'greeting', th: 'ลาก่อน', local: 'Tạm biệt.', reading: 'Tam biet.', readingTh: 'ต๋าม-เบียด' },
  { id: 'yes', group: 'greeting', th: 'ใช่ / ได้', local: 'Vâng.', reading: 'Vang.', readingTh: 'หวั่ง' },
  { id: 'no', group: 'greeting', th: 'ไม่', local: 'Không.', reading: 'Khong.', readingTh: 'คง' },
  { id: 'wait', group: 'greeting', th: 'รอสักครู่', local: 'Chờ một chút.', reading: 'Cho mot chut.', readingTh: 'เจอ-หมต-จุ๊ต' },
  { id: 'understand', group: 'greeting', th: 'เข้าใจแล้ว', local: 'Tôi hiểu rồi.', reading: 'Toi hieu roi.', readingTh: 'โตย-เหียว-ซ่อย' },
  { id: 'dont_understand', group: 'greeting', th: 'ไม่เข้าใจ', local: 'Tôi không hiểu.', reading: 'Toi khong hieu.', readingTh: 'โตย-คง-เหียว' },
  { id: 'nice_meet', group: 'greeting', th: 'ยินดีที่ได้รู้จัก', local: 'Rất vui được gặp bạn.', reading: 'Rat vui duoc gap ban.', readingTh: 'ซัต-วุย เดือก-กั๊บ บัญ' },
  { id: 'my_name', group: 'greeting', th: 'ฉันชื่อ...', local: 'Tên tôi là...', reading: 'Ten toi la...', readingTh: 'เต็น-โตย-หล่า...' },
  { id: 'from_thailand', group: 'greeting', th: 'มาจากประเทศไทย', local: 'Tôi đến từ Thái Lan.', reading: 'Toi den tu Thai Lan.', readingTh: 'โตย-เด๊น-ตือ ไท-ลัน' },
  { id: 'please', group: 'greeting', th: 'ได้โปรด / กรุณา', local: 'Xin vui lòng.', reading: 'Xin vui long.', readingTh: 'ซิน-วุย-หลง' },
  { id: 'sorry_bother', group: 'greeting', th: 'ขอโทษที่รบกวน', local: 'Xin lỗi làm phiền.', reading: 'Xin loi lam phien.', readingTh: 'ซิน-โหลย หล่าม-เฟียน' },
  { id: 'emergency', group: 'greeting', th: 'ช่วยด้วย! (ฉุกเฉิน)', local: 'Cứu tôi!', reading: 'Cuu toi!', readingTh: 'กวู้-โตย' },

  // คำชมและคำยกย่อง
  { id: 'cute', group: 'compliment', th: 'น่ารัก', local: 'Dễ thương quá!', reading: 'De thuong qua!', readingTh: 'แย๊-เทือง กว๊า' },
  { id: 'beautiful', group: 'compliment', th: 'สวย', local: 'Đẹp quá!', reading: 'Dep qua!', readingTh: 'แด๊ป กว๊า' },
  { id: 'handsome', group: 'compliment', th: 'หล่อ', local: 'Đẹp trai quá!', reading: 'Dep trai qua!', readingTh: 'แด๊ป-จาย กว๊า' },
  { id: 'good_looking', group: 'compliment', th: 'ดูดี', local: 'Trông rất đẹp!', reading: 'Trong rat dep!', readingTh: 'จ๊ง-ซัต-แด๊ป' },
  { id: 'cool', group: 'compliment', th: 'เท่', local: 'Ngầu quá!', reading: 'Ngau qua!', readingTh: 'เงา กว๊า' },
  { id: 'amazing', group: 'compliment', th: 'เยี่ยมมาก', local: 'Tuyệt vời!', reading: 'Tuyet voi!', readingTh: 'ตุ๊เหยด-เหวย' },
  { id: 'talented', group: 'compliment', th: 'เก่งมาก', local: 'Giỏi quá!', reading: 'Gioi qua!', readingTh: 'เหยย-กว๊า' },
  { id: 'kind', group: 'compliment', th: 'ใจดี', local: 'Bạn tốt quá!', reading: 'Ban tot qua!', readingTh: 'บัญ-ต๊ด-กว๊า' },
  { id: 'stylish', group: 'compliment', th: 'แต่งตัวดี', local: 'Ăn mặc đẹp quá!', reading: 'An mac dep qua!', readingTh: 'อาน-หมัก-แด๊ป-กว๊า' },
  { id: 'friendly', group: 'compliment', th: 'เป็นมิตร', local: 'Bạn thân thiện quá!', reading: 'Ban than thien qua!', readingTh: 'บัญ-ทัน-เทียน-กว๊า' },
  { id: 'smart', group: 'compliment', th: 'ฉลาดมาก', local: 'Thông minh quá!', reading: 'Thong minh qua!', readingTh: 'ทง-มิญ กว๊า' },
  { id: 'hardworking', group: 'compliment', th: 'ขยันมาก', local: 'Chăm chỉ quá!', reading: 'Cham chi qua!', readingTh: 'จัม-จี่ กว๊า' },
  { id: 'warm', group: 'compliment', th: 'อบอุ่น', local: 'Ấm áp quá!', reading: 'Am ap qua!', readingTh: 'อั๊ม-อั๊บ กว๊า' },
  { id: 'fun', group: 'compliment', th: 'สนุกด้วย', local: 'Vui vẻ quá!', reading: 'Vui ve qua!', readingTh: 'วุย-แว่ กว๊า' },

  // ขอความช่วยเหลือ
  { id: 'help_me', group: 'help', th: 'ช่วยด้วย', local: 'Cứu tôi!', reading: 'Cuu toi!', readingTh: 'กวู้-โตย' },
  { id: 'need_help', group: 'help', th: 'ฉันต้องการความช่วยเหลือ', local: 'Tôi cần giúp đỡ.', reading: 'Toi can giup do.', readingTh: 'โตย-กั๋น จู๊บ-เด๊าะ' },
  { id: 'can_help', group: 'help', th: 'ช่วยฉันหน่อยได้ไหม', local: 'Bạn có thể giúp tôi không?', reading: 'Ban co the giup toi khong?', readingTh: 'บัญ-ก๊อ-เท๊ะ จู๊บ-โตย คง' },
  { id: 'lost_way', group: 'help', th: 'ฉันหลงทาง', local: 'Tôi bị lạc.', reading: 'Toi bi lac.', readingTh: 'โตย-บิ๊-หลัก' },
  { id: 'lost_item', group: 'help', th: 'ฉันทำของหาย', local: 'Tôi bị mất đồ.', reading: 'Toi bi mat do.', readingTh: 'โตย-บิ๊-มัด-เด๊าะ' },
  { id: 'not_well', group: 'help', th: 'ฉันไม่สบาย', local: 'Tôi không khỏe.', reading: 'Toi khong khoe.', readingTh: 'โตย-คง-เคว๊ะ' },
  { id: 'call_ambulance', group: 'help', th: 'ช่วยเรียกรถพยาบาล', local: 'Xin gọi xe cấp cứu.', reading: 'Xin goi xe cap cuu.', readingTh: 'ซิน-กอย เซ-กั๊บ-กวู' },
  { id: 'call_police', group: 'help', th: 'ช่วยเรียกตำรวจ', local: 'Xin gọi cảnh sát.', reading: 'Xin goi canh sat.', readingTh: 'ซิน-กอย ก๋าย-ซัด' },
  { id: 'need_interpreter', group: 'help', th: 'ฉันต้องการล่าม', local: 'Tôi cần phiên dịch.', reading: 'Toi can phien dich.', readingTh: 'โตย-กั๋น เฟียน-หยิก' },
  { id: 'translate_this', group: 'help', th: 'ช่วยแปลให้หน่อย', local: 'Xin dịch giúp tôi.', reading: 'Xin dich giup toi.', readingTh: 'ซิน-หยิก จู๊บ-โตย' },
  { id: 'write_down', group: 'help', th: 'ช่วยเขียนให้ดูหน่อย', local: 'Xin viết ra giúp tôi.', reading: 'Xin viet ra giup toi.', readingTh: 'ซิน-เหวียด-ซ่า จู๊บ-โตย' },
  { id: 'contact_embassy', group: 'help', th: 'ฉันต้องการติดต่อสถานทูต', local: 'Tôi cần liên lạc đại sứ quán.', reading: 'Toi can lien lac dai su quan.', readingTh: 'โตย-กั๋น เลียน-หลัก ด่าย-ซือ-กวัน' },
  { id: 'lost_passport', group: 'help', th: 'ฉันทำพาสปอร์ตหาย', local: 'Tôi bị mất hộ chiếu.', reading: 'Toi bi mat ho chieu.', readingTh: 'โตย-บิ๊-มัด โห-เจี๊ยว' },
  { id: 'lost_bag', group: 'help', th: 'ฉันทำกระเป๋าหาย', local: 'Tôi bị mất túi.', reading: 'Toi bi mat tui.', readingTh: 'โตย-บิ๊-มัด ตุย' },
  { id: 'speak_thai', group: 'help', th: 'มีคนพูดภาษาไทยไหม', local: 'Có ai nói tiếng Thái không?', reading: 'Co ai noi tieng Thai khong?', readingTh: 'ก๊อ-อ๋าย น๊อย เตี๊ยง-ไท คง' },
  { id: 'contact_for_me', group: 'help', th: 'ช่วยติดต่อให้หน่อย', local: 'Xin liên lạc giúp tôi.', reading: 'Xin lien lac giup toi.', readingTh: 'ซิน เลียน-หลัก จู๊บ-โตย' },
  { id: 'stolen', group: 'help', th: 'ของฉันถูกขโมย', local: 'Tôi bị trộm.', reading: 'Toi bi trom.', readingTh: 'โตย-บิ๊-จ๊ม' },
  { id: 'accident', group: 'help', th: 'เกิดอุบัติเหตุ', local: 'Có tai nạn.', reading: 'Co tai nan.', readingTh: 'ก๊อ-ไต-หนัน' },
];

const sg: Phrase[] = [
  // การซื้อของและจ่ายเงิน
  { id: 'total', group: 'shopping', th: 'ทั้งหมดเท่าไร', local: 'How much is the total?', reading: 'How much is the total?', readingTh: 'ฮาว-มัช-อิส-เดอะ-โท-เทิล' },
  { id: 'change', group: 'shopping', th: 'เงินทอนเท่าไร', local: 'How much is my change?', reading: 'How much is my change?', readingTh: 'ฮาว-มัช-อิส-มาย-เชนจ์' },
  { id: 'cash', group: 'shopping', th: 'ขอจ่ายเป็นเงินสด', local: 'I\'ll pay by cash.', reading: 'I\'ll pay by cash.', readingTh: 'ไอล-เพย์-บาย-แคช' },
  { id: 'tax', group: 'shopping', th: 'ราคานี้รวมภาษีแล้วหรือยัง', local: 'Is this price inclusive of GST?', reading: 'Is this price inclusive of GST?', readingTh: 'อิส-ดิส-ไพรซ์-อิน-คลู-ซีฟ-ออฟ-จีเอสที' },
  { id: 'discount', group: 'shopping', th: 'ลดราคาได้ไหม', local: 'Can I get a discount?', reading: 'Can I get a discount?', readingTh: 'แคน-ไอ-เก็ต-อะ-ดิส-เคาท์' },
  { id: 'bag', group: 'shopping', th: 'ขอถุงใส่ของหน่อย', local: 'Can I have a bag, please?', reading: 'Can I have a bag, please?', readingTh: 'แคน-ไอ-แฮฟ-อะ-แบ็ก-พลีส' },
  { id: 'again', group: 'shopping', th: 'ช่วยพูดอีกครั้งได้ไหม', local: 'Could you say that again?', reading: 'Could you say that again?', readingTh: 'คุด-ยู-เซย์-แดท-อะ-เกน' },
  { id: 'write', group: 'shopping', th: 'ช่วยเขียนราคาให้ดูหน่อย', local: 'Could you write the price?', reading: 'Could you write the price?', readingTh: 'คุด-ยู-ไรท์-เดอะ-ไพรซ์' },
  { id: 'wrong', group: 'shopping', th: 'เงินทอนไม่ถูกต้อง', local: 'The change is not correct.', reading: 'The change is not correct.', readingTh: 'เดอะ-เชนจ์-อิส-น็อท-คอ-เร็กท์' },
  { id: 'credit_card', group: 'shopping', th: 'จ่ายด้วยบัตรได้ไหม', local: 'Can I pay by card?', reading: 'Can I pay by card?', readingTh: 'แคน-ไอ-เพย์-บาย-คาร์ด' },
  { id: 'receipt', group: 'shopping', th: 'ขอใบเสร็จด้วย', local: 'Can I have the receipt?', reading: 'Can I have the receipt?', readingTh: 'แคน-ไอ-แฮฟ-เดอะ-รี-ซีท' },
  { id: 'try_on', group: 'shopping', th: 'ลองได้ไหม', local: 'Can I try this on?', reading: 'Can I try this on?', readingTh: 'แคน-ไอ-ทราย-ดิส-ออน' },
  { id: 'other_size', group: 'shopping', th: 'มีไซส์อื่นไหม', local: 'Do you have other sizes?', reading: 'Do you have other sizes?', readingTh: 'ดู-ยู-แฮฟ-อา-เธอร์-ไซส์' },
  { id: 'other_color', group: 'shopping', th: 'มีสีอื่นไหม', local: 'Do you have other colors?', reading: 'Do you have other colors?', readingTh: 'ดู-ยู-แฮฟ-อา-เธอร์-คัล-เลอร์ส' },
  { id: 'return', group: 'shopping', th: 'คืนสินค้าได้ไหม', local: 'Can I return this?', reading: 'Can I return this?', readingTh: 'แคน-ไอ-รี-เทิร์น-ดิส' },
  { id: 'too_expensive', group: 'shopping', th: 'แพงไป', local: 'It\'s too expensive.', reading: 'It\'s too expensive.', readingTh: 'อิทส์-ทู-เอ็กซ์-เพน-ซีฟ' },
  { id: 'gift_wrap', group: 'shopping', th: 'ห่อเป็นของขวัญได้ไหม', local: 'Can you gift wrap this?', reading: 'Can you gift wrap this?', readingTh: 'แคน-ยู-กิฟท์-แรป-ดิส' },
  { id: 'genuine', group: 'shopping', th: 'ของแท้ไหม', local: 'Is this genuine?', reading: 'Is this genuine?', readingTh: 'อิส-ดิส-เจน-ยู-อิน' },
  { id: 'cheaper', group: 'shopping', th: 'มีถูกกว่านี้ไหม', local: 'Do you have something cheaper?', reading: 'Do you have something cheaper?', readingTh: 'ดู-ยู-แฮฟ-ซัม-ธิง-ชี-เพอร์' },

  // การสั่งอาหารและเครื่องดื่ม
  { id: 'menu', group: 'food', th: 'ขอเมนูหน่อย', local: 'Can I see the menu?', reading: 'Can I see the menu?', readingTh: 'แคน-ไอ-ซี-เดอะ-เมน-นู' },
  { id: 'order_this', group: 'food', th: 'เอาอันนี้หนึ่งที่', local: 'I\'ll have this one, please.', reading: 'I\'ll have this one, please.', readingTh: 'ไอล-แฮฟ-ดิส-วัน-พลีส' },
  { id: 'no_spicy', group: 'food', th: 'ไม่ใส่เผ็ด', local: 'No spicy, please.', reading: 'No spicy, please.', readingTh: 'โน-สไป-ซี-พลีส' },
  { id: 'water', group: 'food', th: 'ขอน้ำเปล่าหน่อย', local: 'Can I have some water?', reading: 'Can I have some water?', readingTh: 'แคน-ไอ-แฮฟ-ซัม-วอ-เทอร์' },
  { id: 'ice', group: 'food', th: 'ขอน้ำแข็งหน่อย', local: 'Can I have some ice?', reading: 'Can I have some ice?', readingTh: 'แคน-ไอ-แฮฟ-ซัม-ไอซ์' },
  { id: 'bill', group: 'food', th: 'เช็กบิลด้วย', local: 'Bill, please.', reading: 'Bill, please.', readingTh: 'บิล-พลีส' },
  { id: 'delicious', group: 'food', th: 'อร่อยมาก', local: 'This is delicious!', reading: 'This is delicious!', readingTh: 'ดิส-อิส-ดี-ลิ-เชียส' },
  { id: 'recommend', group: 'food', th: 'แนะนำอะไรดี', local: 'What do you recommend?', reading: 'What do you recommend?', readingTh: 'ว็อท-ดู-ยู-เรค-คอม-เมนด์' },
  { id: 'vegetarian', group: 'food', th: 'กินมังสวิรัติ', local: 'I\'m vegetarian.', reading: 'I\'m vegetarian.', readingTh: 'ไอม-เวจ-จิ-แท-เรียน' },
  { id: 'allergy', group: 'food', th: 'แพ้อาหารทะเล', local: 'I\'m allergic to seafood.', reading: 'I\'m allergic to seafood.', readingTh: 'ไอม-อะ-เลอร์-จิก-ทู-ซี-ฟู้ด' },
  { id: 'takeaway', group: 'food', th: 'ห่อกลับบ้าน', local: 'Takeaway, please.', reading: 'Takeaway, please.', readingTh: 'เทค-อะ-เวย์-พลีส' },
  { id: 'more_rice', group: 'food', th: 'ขอข้าวเพิ่ม', local: 'More rice, please.', reading: 'More rice, please.', readingTh: 'มอร์-ไรซ์-พลีส' },
  { id: 'chopsticks', group: 'food', th: 'ขอตะเกียบ', local: 'Chopsticks, please.', reading: 'Chopsticks, please.', readingTh: 'ช็อป-สติ๊กส์-พลีส' },
  { id: 'less_spicy', group: 'food', th: 'เผ็ดน้อยหน่อย', local: 'Less spicy, please.', reading: 'Less spicy, please.', readingTh: 'เลส-สไป-ซี-พลีส' },
  { id: 'hot_drink', group: 'food', th: 'ขอร้อน', local: 'Hot, please.', reading: 'Hot, please.', readingTh: 'ฮ็อท-พลีส' },
  { id: 'cold_drink', group: 'food', th: 'ขอเย็น', local: 'Cold, please.', reading: 'Cold, please.', readingTh: 'โคลด์-พลีส' },
  { id: 'spoon_fork', group: 'food', th: 'ขอช้อนส้อม', local: 'Spoon and fork, please.', reading: 'Spoon and fork, please.', readingTh: 'สปูน-แอนด์-ฟอร์ค-พลีส' },
  { id: 'tissue', group: 'food', th: 'ขอกระดาษทิชชู่', local: 'Tissue, please.', reading: 'Tissue, please.', readingTh: 'ทิช-ชู-พลีส' },
  { id: 'no_sugar', group: 'food', th: 'ไม่ใส่น้ำตาล', local: 'No sugar, please.', reading: 'No sugar, please.', readingTh: 'โน-ชู-การ์-พลีส' },
  { id: 'beer', group: 'food', th: 'ขอเบียร์', local: 'A beer, please.', reading: 'A beer, please.', readingTh: 'อะ-เบียร์-พลีส' },

  // การเดินทางและถามทาง
  { id: 'restroom', group: 'travel', th: 'ห้องน้ำอยู่ที่ไหน', local: 'Where is the toilet?', reading: 'Where is the toilet?', readingTh: 'แวร์-อิส-เดอะ-ทอย-เล็ท' },
  { id: 'station', group: 'travel', th: 'สถานี MRT อยู่ที่ไหน', local: 'Where is the MRT station?', reading: 'Where is the MRT station?', readingTh: 'แวร์-อิส-เดอะ-เอ็มอาร์ที-สเตชั่น' },
  { id: 'where_this', group: 'travel', th: 'ที่นี่ไปยังไง', local: 'How do I get here?', reading: 'How do I get here?', readingTh: 'ฮาว-ดู-ไอ-เก็ท-เฮียร์' },
  { id: 'fare', group: 'travel', th: 'ไปที่นี่เท่าไร', local: 'How much to go here?', reading: 'How much to go here?', readingTh: 'ฮาว-มัช-ทู-โก-เฮียร์' },
  { id: 'ticket', group: 'travel', th: 'ขอซื้อตั๋วหนึ่งใบ', local: 'One ticket, please.', reading: 'One ticket, please.', readingTh: 'วัน-ทิค-เค็ท-พลีส' },
  { id: 'how_far', group: 'travel', th: 'เดินไปไกลไหม', local: 'Is it far to walk?', reading: 'Is it far to walk?', readingTh: 'อิส-อิท-ฟาร์-ทู-วอล์ค' },
  { id: 'taxi', group: 'travel', th: 'เรียกแท็กซี่ให้หน่อย', local: 'Can you call me a taxi?', reading: 'Can you call me a taxi?', readingTh: 'แคน-ยู-คอล-มี-อะ-แท็ก-ซี' },
  { id: 'airport', group: 'travel', th: 'สนามบินอยู่ที่ไหน', local: 'Where is the airport?', reading: 'Where is the airport?', readingTh: 'แวร์-อิส-เดอะ-แอร์-พอร์ท' },
  { id: 'hotel', group: 'travel', th: 'โรงแรมอยู่ที่ไหน', local: 'Where is the hotel?', reading: 'Where is the hotel?', readingTh: 'แวร์-อิส-เดอะ-โฮ-เทล' },
  { id: 'turn_left', group: 'travel', th: 'เลี้ยวซ้าย', local: 'Turn left.', reading: 'Turn left.', readingTh: 'เทิร์น-เลฟท์' },
  { id: 'turn_right', group: 'travel', th: 'เลี้ยวขวา', local: 'Turn right.', reading: 'Turn right.', readingTh: 'เทิร์น-ไรท์' },
  { id: 'wifi', group: 'travel', th: 'มี wifi ไหม', local: 'Do you have wifi?', reading: 'Do you have wifi?', readingTh: 'ดู-ยู-แฮฟ-ไว-ไฟ' },
  { id: 'go_straight', group: 'travel', th: 'ตรงไป', local: 'Go straight.', reading: 'Go straight.', readingTh: 'โก-สเตรท' },
  { id: 'stop_here', group: 'travel', th: 'จอดตรงนี้', local: 'Stop here, please.', reading: 'Stop here, please.', readingTh: 'สต็อป-เฮียร์-พลีส' },
  { id: 'take_photo', group: 'travel', th: 'ช่วยถ่ายรูปให้หน่อย', local: 'Could you take a photo?', reading: 'Could you take a photo?', readingTh: 'คุด-ยู-เทค-อะ-โฟ-โต' },
  { id: 'convenience_store', group: 'travel', th: 'ร้านสะดวกซื้ออยู่ไหน', local: 'Where is a convenience store?', reading: 'Where is a convenience store?', readingTh: 'แวร์-อิส-อะ-คอน-วี-เนียนซ์-สโตร์' },
  { id: 'hospital', group: 'travel', th: 'โรงพยาบาลอยู่ที่ไหน', local: 'Where is the hospital?', reading: 'Where is the hospital?', readingTh: 'แวร์-อิส-เดอะ-ฮอส-พิ-ทอล' },
  { id: 'pharmacy', group: 'travel', th: 'ร้านขายยาอยู่ไหน', local: 'Where is a pharmacy?', reading: 'Where is a pharmacy?', readingTh: 'แวร์-อิส-อะ-ฟาร์-มา-ซี' },
  { id: 'police', group: 'travel', th: 'สถานีตำรวจอยู่ที่ไหน', local: 'Where is the police station?', reading: 'Where is the police station?', readingTh: 'แวร์-อิส-เดอะ-โพ-ลีส-สเตชั่น' },
  { id: 'atm', group: 'travel', th: 'ตู้ ATM อยู่ไหน', local: 'Where is an ATM?', reading: 'Where is an ATM?', readingTh: 'แวร์-อิส-แอน-เอทีเอ็ม' },

  // การทักทายและทั่วไป
  { id: 'hello', group: 'greeting', th: 'สวัสดี', local: 'Hello!', reading: 'Hello!', readingTh: 'เฮล-โล' },
  { id: 'excuse', group: 'greeting', th: 'ขอโทษ / ขออนุญาต', local: 'Excuse me.', reading: 'Excuse me.', readingTh: 'เอ็กซ์-คิวส-มี' },
  { id: 'thanks', group: 'greeting', th: 'ขอบคุณ', local: 'Thank you!', reading: 'Thank you!', readingTh: 'แธงค์-ยู' },
  { id: 'no_problem', group: 'greeting', th: 'ไม่เป็นไร', local: 'No problem!', reading: 'No problem!', readingTh: 'โน-พรอบ-เบลม' },
  { id: 'no_speak', group: 'greeting', th: 'ฉันพูดภาษาอังกฤษได้นิดหน่อย', local: 'I speak a little English.', reading: 'I speak a little English.', readingTh: 'ไอ-สปีค-อะ-ลิท-เทิล-อิง-ลิช' },
  { id: 'understand', group: 'greeting', th: 'เข้าใจแล้ว', local: 'I understand.', reading: 'I understand.', readingTh: 'ไอ-อัน-เดอร์-สแตนด์' },
  { id: 'not_understand', group: 'greeting', th: 'ไม่เข้าใจ', local: 'I don\'t understand.', reading: 'I don\'t understand.', readingTh: 'ไอ-โดนท์-อัน-เดอร์-สแตนด์' },
  { id: 'slow', group: 'greeting', th: 'ช่วยพูดช้าลงหน่อย', local: 'Could you speak slower?', reading: 'Could you speak slower?', readingTh: 'คุด-ยู-สปีค-สโลว์-เวอร์' },
  { id: 'sorry', group: 'greeting', th: 'ขอโทษ', local: 'Sorry!', reading: 'Sorry!', readingTh: 'ซอ-รี' },
  { id: 'goodbye', group: 'greeting', th: 'ลาก่อน', local: 'Goodbye!', reading: 'Goodbye!', readingTh: 'กุด-บาย' },
  { id: 'nice_meet', group: 'greeting', th: 'ยินดีที่ได้รู้จัก', local: 'Nice to meet you!', reading: 'Nice to meet you!', readingTh: 'ไนซ์-ทู-มีท-ยู' },
  { id: 'my_name', group: 'greeting', th: 'ฉันชื่อ...', local: 'My name is...', reading: 'My name is...', readingTh: 'มาย-เนม-อิส...' },
  { id: 'from_thailand', group: 'greeting', th: 'มาจากประเทศไทย', local: 'I\'m from Thailand.', reading: 'I\'m from Thailand.', readingTh: 'ไอม-ฟรอม-ไท-แลนด์' },
  { id: 'please', group: 'greeting', th: 'ได้โปรด / กรุณา', local: 'Please.', reading: 'Please.', readingTh: 'พลีส' },
  { id: 'sorry_bother', group: 'greeting', th: 'ขอโทษที่รบกวน', local: 'Sorry to bother you.', reading: 'Sorry to bother you.', readingTh: 'ซอ-รี-ทู-บอธ-เธอร์-ยู' },
  { id: 'emergency', group: 'greeting', th: 'ช่วยด้วย! (ฉุกเฉิน)', local: 'Help!', reading: 'Help!', readingTh: 'เฮลป์' },

  // คำชมและคำยกย่อง
  { id: 'cute', group: 'compliment', th: 'น่ารัก', local: 'So cute!', reading: 'So cute!', readingTh: 'โซ-คิวท์' },
  { id: 'beautiful', group: 'compliment', th: 'สวย', local: 'Beautiful!', reading: 'Beautiful!', readingTh: 'บิว-ทิ-ฟูล' },
  { id: 'handsome', group: 'compliment', th: 'หล่อ', local: 'Handsome!', reading: 'Handsome!', readingTh: 'แฮนด์-ซัม' },
  { id: 'good_looking', group: 'compliment', th: 'ดูดี', local: 'You look great!', reading: 'You look great!', readingTh: 'ยู-ลุค-เกรท' },
  { id: 'cool', group: 'compliment', th: 'เท่', local: 'Cool!', reading: 'Cool!', readingTh: 'คูล' },
  { id: 'amazing', group: 'compliment', th: 'เยี่ยมมาก', local: 'Amazing!', reading: 'Amazing!', readingTh: 'อะ-เม-ซิง' },
  { id: 'talented', group: 'compliment', th: 'เก่งมาก', local: 'You\'re so talented!', reading: 'You\'re so talented!', readingTh: 'ยัวร์-โซ-ทา-เลน-เทด' },
  { id: 'kind', group: 'compliment', th: 'ใจดี', local: 'You\'re so kind!', reading: 'You\'re so kind!', readingTh: 'ยัวร์-โซ-ไคนด์' },
  { id: 'stylish', group: 'compliment', th: 'แต่งตัวดี', local: 'Very stylish!', reading: 'Very stylish!', readingTh: 'เวรี-สไต-ลิช' },
  { id: 'friendly', group: 'compliment', th: 'เป็นมิตร', local: 'You\'re so friendly!', reading: 'You\'re so friendly!', readingTh: 'ยัวร์-โซ-เฟรนด์-ลี' },
  { id: 'smart', group: 'compliment', th: 'ฉลาดมาก', local: 'So smart!', reading: 'So smart!', readingTh: 'โซ-สมาร์ท' },
  { id: 'hardworking', group: 'compliment', th: 'ขยันมาก', local: 'Very hardworking!', reading: 'Very hardworking!', readingTh: 'เวรี-ฮาร์ด-เวิร์ค-กิง' },
  { id: 'warm', group: 'compliment', th: 'อบอุ่น', local: 'So warm!', reading: 'So warm!', readingTh: 'โซ-วอร์ม' },
  { id: 'fun', group: 'compliment', th: 'สนุกด้วย', local: 'So fun!', reading: 'So fun!', readingTh: 'โซ-ฟัน' },

  // ขอความช่วยเหลือ
  { id: 'help_me', group: 'help', th: 'ช่วยด้วย', local: 'Help!', reading: 'Help!', readingTh: 'เฮลป์' },
  { id: 'need_help', group: 'help', th: 'ฉันต้องการความช่วยเหลือ', local: 'I need help.', reading: 'I need help.', readingTh: 'ไอ-นีด-เฮลป์' },
  { id: 'can_help', group: 'help', th: 'ช่วยฉันหน่อยได้ไหม', local: 'Can you help me?', reading: 'Can you help me?', readingTh: 'แคน-ยู-เฮลป์-มี' },
  { id: 'lost_way', group: 'help', th: 'ฉันหลงทาง', local: 'I\'m lost.', reading: 'I\'m lost.', readingTh: 'ไอม-ลอสท์' },
  { id: 'lost_item', group: 'help', th: 'ฉันทำของหาย', local: 'I lost my belongings.', reading: 'I lost my belongings.', readingTh: 'ไอ-ลอสท์-มาย-บี-ลอง-กิงส์' },
  { id: 'not_well', group: 'help', th: 'ฉันไม่สบาย', local: 'I\'m not feeling well.', reading: 'I\'m not feeling well.', readingTh: 'ไอม-น็อท-ฟีล-ลิง-เวลล์' },
  { id: 'call_ambulance', group: 'help', th: 'ช่วยเรียกรถพยาบาล', local: 'Please call an ambulance.', reading: 'Please call an ambulance.', readingTh: 'พลีส-คอล-แอน-แอม-บิว-แลนซ์' },
  { id: 'call_police', group: 'help', th: 'ช่วยเรียกตำรวจ', local: 'Please call the police.', reading: 'Please call the police.', readingTh: 'พลีส-คอล-เดอะ-โพ-ลีส' },
  { id: 'need_interpreter', group: 'help', th: 'ฉันต้องการล่าม', local: 'I need an interpreter.', reading: 'I need an interpreter.', readingTh: 'ไอ-นีด-แอน-อิน-เทอร์-พรี-เทอร์' },
  { id: 'translate_this', group: 'help', th: 'ช่วยแปลให้หน่อย', local: 'Could you translate this?', reading: 'Could you translate this?', readingTh: 'คุด-ยู-ทราน-สเลท-ดิส' },
  { id: 'write_down', group: 'help', th: 'ช่วยเขียนให้ดูหน่อย', local: 'Could you write it down?', reading: 'Could you write it down?', readingTh: 'คุด-ยู-ไรท์-อิท-ดาวน์' },
  { id: 'contact_embassy', group: 'help', th: 'ฉันต้องการติดต่อสถานทูต', local: 'I need to contact the embassy.', reading: 'I need to contact the embassy.', readingTh: 'ไอ-นีด-ทู-คอน-แทค-เดอะ-เอ็ม-บา-ซี' },
  { id: 'lost_passport', group: 'help', th: 'ฉันทำพาสปอร์ตหาย', local: 'I lost my passport.', reading: 'I lost my passport.', readingTh: 'ไอ-ลอสท์-มาย-พาส-พอร์ท' },
  { id: 'lost_bag', group: 'help', th: 'ฉันทำกระเป๋าหาย', local: 'I lost my bag.', reading: 'I lost my bag.', readingTh: 'ไอ-ลอสท์-มาย-แบ็ก' },
  { id: 'speak_thai', group: 'help', th: 'มีคนพูดภาษาไทยไหม', local: 'Does anyone speak Thai?', reading: 'Does anyone speak Thai?', readingTh: 'ดัส-เอ-นี-วัน-สปีค-ไท' },
  { id: 'contact_for_me', group: 'help', th: 'ช่วยติดต่อให้หน่อย', local: 'Could you contact for me?', reading: 'Could you contact for me?', readingTh: 'คุด-ยู-คอน-แทค-ฟอร์-มี' },
  { id: 'stolen', group: 'help', th: 'ของฉันถูกขโมย', local: 'My belongings were stolen.', reading: 'My belongings were stolen.', readingTh: 'มาย-บี-ลอง-กิงส์-เวอร์-สโต-เลน' },
  { id: 'accident', group: 'help', th: 'เกิดอุบัติเหตุ', local: 'There\'s been an accident.', reading: 'There\'s been an accident.', readingTh: 'แธร์ส-บีน-แอน-แอค-ซิ-เดนท์' },
];

const ko: Phrase[] = [
  // การซื้อของและจ่ายเงิน
  { id: 'total', group: 'shopping', th: 'ทั้งหมดเท่าไร', local: '전부 얼마예요?', reading: 'Jeonbu eolmayeyo?', readingTh: 'ชอนบู ออลมาเยโย' },
  { id: 'change', group: 'shopping', th: 'เงินทอนเท่าไร', local: '거스름돈이 얼마예요?', reading: 'Geoseureumdon-i eolmayeyo?', readingTh: 'คอซือรึมโดนี ออลมาเยโย' },
  { id: 'cash', group: 'shopping', th: 'ขอจ่ายเป็นเงินสด', local: '현금으로 낼게요.', reading: 'Hyeongeumeuro naelgeyo.', readingTh: 'ฮยอนกือมือโร แนลเกโย' },
  { id: 'tax', group: 'shopping', th: 'ราคานี้รวมภาษีแล้วหรือยัง', local: '세금이 포함된 가격인가요?', reading: 'Segeumi pohamdoen gagyeogingayo?', readingTh: 'เซกือมี โพฮัมดเวน คากยอกินกาโย' },
  { id: 'discount', group: 'shopping', th: 'ลดราคาได้ไหม', local: '조금 깎아 주실 수 있어요?', reading: 'Jogeum kkakka jusil su isseoyo?', readingTh: 'โชกึม กักกา จูชิล ซู อิซซอโย' },
  { id: 'bag', group: 'shopping', th: 'ขอถุงใส่ของหน่อย', local: '봉투 하나 주세요.', reading: 'Bongtu hana juseyo.', readingTh: 'พงทู ฮานา จูเซโย' },
  { id: 'again', group: 'shopping', th: 'ช่วยพูดอีกครั้งได้ไหม', local: '다시 한번 말씀해 주세요.', reading: 'Dasi hanbeon malsseumhae juseyo.', readingTh: 'ทาชี ฮันบอน มัลซึมแฮ จูเซโย' },
  { id: 'write', group: 'shopping', th: 'ช่วยเขียนราคาให้ดูหน่อย', local: '가격을 적어 주세요.', reading: 'Gagyeogeul jeogeo juseyo.', readingTh: 'คากยอกึล ชอกอ จูเซโย' },
  { id: 'wrong', group: 'shopping', th: 'เงินทอนไม่ถูกต้อง', local: '거스름돈이 맞지 않아요.', reading: 'Geoseureumdon-i matji anayo.', readingTh: 'คอซือรึมโดนี มัดจี อานาโย' },
  { id: 'credit_card', group: 'shopping', th: 'จ่ายด้วยบัตรได้ไหม', local: '카드로 결제해도 돼요?', reading: 'Kadeuro gyeoljehaedo dwaeyo?', readingTh: 'คาดือโร คยอลเจแฮโด ดแวโย' },
  { id: 'receipt', group: 'shopping', th: 'ขอใบเสร็จด้วย', local: '영수증 주세요.', reading: 'Yeongsujeung juseyo.', readingTh: 'ยองซูจึง จูเซโย' },
  { id: 'try_on', group: 'shopping', th: 'ลองได้ไหม', local: '입어 봐도 돼요?', reading: 'Ibeo bwado dwaeyo?', readingTh: 'อีบอ พวาโด ดแวโย' },
  { id: 'other_size', group: 'shopping', th: 'มีไซส์อื่นไหม', local: '다른 사이즈 있어요?', reading: 'Dareun saijeu isseoyo?', readingTh: 'ทารึน ซาอีจือ อิซซอโย' },
  { id: 'other_color', group: 'shopping', th: 'มีสีอื่นไหม', local: '다른 색상 있어요?', reading: 'Dareun saeksang isseoyo?', readingTh: 'ทารึน แซกซัง อิซซอโย' },
  { id: 'return', group: 'shopping', th: 'คืนสินค้าได้ไหม', local: '반품할 수 있어요?', reading: 'Banpumhal su isseoyo?', readingTh: 'พันพุมฮัล ซู อิซซอโย' },
  { id: 'too_expensive', group: 'shopping', th: 'แพงไป', local: '너무 비싸요.', reading: 'Neomu bissayo.', readingTh: 'นอมู พีซาโย' },
  { id: 'gift_wrap', group: 'shopping', th: 'ห่อเป็นของขวัญได้ไหม', local: '선물 포장해 주실 수 있어요?', reading: 'Seonmul pojanghae jusil su isseoyo?', readingTh: 'ซอนมุล โพจังแฮ จูชิล ซู อิซซอโย' },
  { id: 'genuine', group: 'shopping', th: 'ของแท้ไหม', local: '정품인가요?', reading: 'Jeongpumingayo?', readingTh: 'ชองพุมอินกาโย' },
  { id: 'cheaper', group: 'shopping', th: 'มีถูกกว่านี้ไหม', local: '더 싼 거 있어요?', reading: 'Deo ssan geo isseoyo?', readingTh: 'ทอ ซัน คอ อิซซอโย' },

  // การสั่งอาหารและเครื่องดื่ม
  { id: 'menu', group: 'food', th: 'ขอเมนูหน่อย', local: '메뉴판 주세요.', reading: 'Menyupan juseyo.', readingTh: 'เมนยูพัน จูเซโย' },
  { id: 'order_this', group: 'food', th: 'เอาอันนี้หนึ่งที่', local: '이거 하나 주세요.', reading: 'Igeo hana juseyo.', readingTh: 'อีกอ ฮานา จูเซโย' },
  { id: 'no_spicy', group: 'food', th: 'ไม่ใส่เผ็ด', local: '맵지 않게 해 주세요.', reading: 'Maepji anke hae juseyo.', readingTh: 'แมบจี อันเค แฮ จูเซโย' },
  { id: 'water', group: 'food', th: 'ขอน้ำเปล่าหน่อย', local: '물 좀 주세요.', reading: 'Mul jom juseyo.', readingTh: 'มุล จม จูเซโย' },
  { id: 'ice', group: 'food', th: 'ขอน้ำแข็งหน่อย', local: '얼음 좀 주세요.', reading: 'Eoreum jom juseyo.', readingTh: 'ออรึม จม จูเซโย' },
  { id: 'bill', group: 'food', th: 'เช็กบิลด้วย', local: '계산해 주세요.', reading: 'Gyesanhae juseyo.', readingTh: 'คเยซันแฮ จูเซโย' },
  { id: 'delicious', group: 'food', th: 'อร่อยมาก', local: '정말 맛있어요.', reading: 'Jeongmal masisseoyo.', readingTh: 'ชองมัล มาชิซซอโย' },
  { id: 'recommend', group: 'food', th: 'แนะนำอะไรดี', local: '뭐가 맛있어요?', reading: 'Mwoga masisseoyo?', readingTh: 'มวอกา มาชิซซอโย' },
  { id: 'vegetarian', group: 'food', th: 'กินมังสวิรัติ', local: '저는 채식주의자예요.', reading: 'Jeoneun chaesikjuuijayeyo.', readingTh: 'ชอนึน แชชิกจูอีจาเยโย' },
  { id: 'allergy', group: 'food', th: 'แพ้อาหารทะเล', local: '해산물 알레르기가 있어요.', reading: 'Haesanmul allereugiga isseoyo.', readingTh: 'แฮซันมุล อัลเลรึกีกา อิซซอโย' },
  { id: 'takeaway', group: 'food', th: 'ห่อกลับบ้าน', local: '포장해 주세요.', reading: 'Pojanghae juseyo.', readingTh: 'โพจังแฮ จูเซโย' },
  { id: 'more_rice', group: 'food', th: 'ขอข้าวเพิ่ม', local: '밥 좀 더 주세요.', reading: 'Bap jom deo juseyo.', readingTh: 'พับ จม ทอ จูเซโย' },
  { id: 'chopsticks', group: 'food', th: 'ขอตะเกียบ', local: '젓가락 주세요.', reading: 'Jeotgarak juseyo.', readingTh: 'ช็อดการัก จูเซโย' },
  { id: 'less_spicy', group: 'food', th: 'เผ็ดน้อยหน่อย', local: '덜 맵게 해 주세요.', reading: 'Deol maepge hae juseyo.', readingTh: 'ทอล แมบเก แฮ จูเซโย' },
  { id: 'hot_drink', group: 'food', th: 'ขอร้อน', local: '따뜻한 걸로 주세요.', reading: 'Ttatteuthan geollo juseyo.', readingTh: 'ตาตึทัน คอลโล จูเซโย' },
  { id: 'cold_drink', group: 'food', th: 'ขอเย็น', local: '차가운 걸로 주세요.', reading: 'Chagaun geollo juseyo.', readingTh: 'ชากาอุน คอลโล จูเซโย' },
  { id: 'spoon_fork', group: 'food', th: 'ขอช้อนส้อม', local: '숟가락이랑 포크 주세요.', reading: 'Sutgaragirang pokeu juseyo.', readingTh: 'ซุดการากีรัง โพคึ จูเซโย' },
  { id: 'tissue', group: 'food', th: 'ขอกระดาษทิชชู่', local: '휴지 주세요.', reading: 'Hyuji juseyo.', readingTh: 'ฮยูจี จูเซโย' },
  { id: 'no_sugar', group: 'food', th: 'ไม่ใส่น้ำตาล', local: '설탕은 빼 주세요.', reading: 'Seoltangeun ppae juseyo.', readingTh: 'ซอลทังงึน แป จูเซโย' },
  { id: 'beer', group: 'food', th: 'ขอเบียร์', local: '맥주 주세요.', reading: 'Maekju juseyo.', readingTh: 'แมกจู จูเซโย' },

  // การเดินทางและถามทาง
  { id: 'restroom', group: 'travel', th: 'ห้องน้ำอยู่ที่ไหน', local: '화장실이 어디예요?', reading: 'Hwajangsiri eodiyeyo?', readingTh: 'ฮวาจังชีรี ออดีเยโย' },
  { id: 'station', group: 'travel', th: 'สถานีรถไฟใต้ดิน อยู่ที่ไหน', local: '지하철역이 어디예요?', reading: 'Jihacheollyeogi eodiyeyo?', readingTh: 'ชีฮาชอลยอกี ออดีเยโย' },
  { id: 'where_this', group: 'travel', th: 'ที่นี่ไปยังไง', local: '여기 어떻게 가요?', reading: 'Yeogi eotteoke gayo?', readingTh: 'ยอกี ออตอเค คาโย' },
  { id: 'fare', group: 'travel', th: 'ไปที่นี่เท่าไร', local: '여기까지 얼마예요?', reading: 'Yeogikkaji eolmayeyo?', readingTh: 'ยอกีกาจี ออลมาเยโย' },
  { id: 'ticket', group: 'travel', th: 'ขอซื้อตั๋วหนึ่งใบ', local: '표 한 장 주세요.', reading: 'Pyo han jang juseyo.', readingTh: 'พโย ฮัน จัง จูเซโย' },
  { id: 'how_far', group: 'travel', th: 'เดินไปไกลไหม', local: '걸어서 멀어요?', reading: 'Georeoseo meoreoyo?', readingTh: 'คอรอซอ มอรอโย' },
  { id: 'taxi', group: 'travel', th: 'เรียกแท็กซี่ให้หน่อย', local: '택시 좀 불러 주세요.', reading: 'Taeksi jom bulleo juseyo.', readingTh: 'แท็กชี จม พุลลอ จูเซโย' },
  { id: 'airport', group: 'travel', th: 'สนามบินอยู่ที่ไหน', local: '공항이 어디예요?', reading: 'Gonghangi eodiyeyo?', readingTh: 'คงฮังงี ออดีเยโย' },
  { id: 'hotel', group: 'travel', th: 'โรงแรมอยู่ที่ไหน', local: '호텔이 어디예요?', reading: 'Hoteli eodiyeyo?', readingTh: 'โฮเทรี ออดีเยโย' },
  { id: 'turn_left', group: 'travel', th: 'เลี้ยวซ้าย', local: '왼쪽으로 가세요.', reading: 'Oenjjogeuro gaseyo.', readingTh: 'เวนโจกือโร คาเซโย' },
  { id: 'turn_right', group: 'travel', th: 'เลี้ยวขวา', local: '오른쪽으로 가세요.', reading: 'Oreunjjogeuro gaseyo.', readingTh: 'โอรึนโจกือโร คาเซโย' },
  { id: 'wifi', group: 'travel', th: 'มี wifi ไหม', local: '와이파이 있어요?', reading: 'Waipai isseoyo?', readingTh: 'วาอีพาอี อิซซอโย' },
  { id: 'go_straight', group: 'travel', th: 'ตรงไป', local: '쭉 가세요.', reading: 'Jjuk gaseyo.', readingTh: 'จุก คาเซโย' },
  { id: 'stop_here', group: 'travel', th: 'จอดตรงนี้', local: '여기 세워 주세요.', reading: 'Yeogi sewo juseyo.', readingTh: 'ยอกี เซวอ จูเซโย' },
  { id: 'take_photo', group: 'travel', th: 'ช่วยถ่ายรูปให้หน่อย', local: '사진 좀 찍어 주세요.', reading: 'Sajin jom jjigeo juseyo.', readingTh: 'ซาจิน จม จีกอ จูเซโย' },
  { id: 'convenience_store', group: 'travel', th: 'ร้านสะดวกซื้ออยู่ไหน', local: '편의점이 어디예요?', reading: 'Pyeonuijeomi eodiyeyo?', readingTh: 'พยอนอีจอมี ออดีเยโย' },
  { id: 'hospital', group: 'travel', th: 'โรงพยาบาลอยู่ที่ไหน', local: '병원이 어디예요?', reading: 'Byeongwoni eodiyeyo?', readingTh: 'พยองวอนี ออดีเยโย' },
  { id: 'pharmacy', group: 'travel', th: 'ร้านขายยาอยู่ไหน', local: '약국이 어디예요?', reading: 'Yakgugi eodiyeyo?', readingTh: 'ยักกูกี ออดีเยโย' },
  { id: 'police', group: 'travel', th: 'สถานีตำรวจอยู่ที่ไหน', local: '경찰서가 어디예요?', reading: 'Gyeongchalseoga eodiyeyo?', readingTh: 'คยองชัลซอกา ออดีเยโย' },
  { id: 'atm', group: 'travel', th: 'ตู้ ATM อยู่ไหน', local: '현금 인출기가 어디예요?', reading: 'Hyeongeum inchulgiga eodiyeyo?', readingTh: 'ฮยอนกึม อินชุลกีกา ออดีเยโย' },

  // การทักทายและทั่วไป
  { id: 'hello', group: 'greeting', th: 'สวัสดี', local: '안녕하세요.', reading: 'Annyeonghaseyo.', readingTh: 'อันนยองฮาเซโย' },
  { id: 'excuse', group: 'greeting', th: 'ขอโทษ / ขออนุญาต', local: '실례합니다.', reading: 'Sillyehamnida.', readingTh: 'ชิลเลฮัมนีดา' },
  { id: 'thanks', group: 'greeting', th: 'ขอบคุณ', local: '감사합니다.', reading: 'Gamsahamnida.', readingTh: 'คัมซาฮัมนีดา' },
  { id: 'no_problem', group: 'greeting', th: 'ไม่เป็นไร', local: '괜찮아요.', reading: 'Gwaenchanayo.', readingTh: 'แควนชานาโย' },
  { id: 'no_speak', group: 'greeting', th: 'ฉันพูดภาษาเกาหลีได้นิดหน่อย', local: '한국어를 조금 할 수 있어요.', reading: 'Hangugeoreul jogeum hal su isseoyo.', readingTh: 'ฮันกูกอรึล โชกึม ฮัล ซู อิซซอโย' },
  { id: 'understand', group: 'greeting', th: 'เข้าใจแล้ว', local: '알겠어요.', reading: 'Algesseoyo.', readingTh: 'อัลเกซซอโย' },
  { id: 'not_understand', group: 'greeting', th: 'ไม่เข้าใจ', local: '잘 모르겠어요.', reading: 'Jal moreugesseoyo.', readingTh: 'ชัล โมรือเกซซอโย' },
  { id: 'slow', group: 'greeting', th: 'ช่วยพูดช้าลงหน่อย', local: '천천히 말씀해 주세요.', reading: 'Cheoncheonhi malsseumhae juseyo.', readingTh: 'ชอนชอนฮี มัลซึมแฮ จูเซโย' },
  { id: 'sorry', group: 'greeting', th: 'ขอโทษ', local: '죄송합니다.', reading: 'Joesonghamnida.', readingTh: 'ชเวซงฮัมนีดา' },
  { id: 'goodbye', group: 'greeting', th: 'ลาก่อน', local: '안녕히 계세요.', reading: 'Annyeonghi gyeseyo.', readingTh: 'อันนยองฮี คเยเซโย' },
  { id: 'nice_meet', group: 'greeting', th: 'ยินดีที่ได้รู้จัก', local: '만나서 반가워요.', reading: 'Mannaseo bangawoyo.', readingTh: 'มันนาซอ พันกาวอโย' },
  { id: 'my_name', group: 'greeting', th: 'ฉันชื่อ...', local: '제 이름은…', reading: 'Je ireumeun…', readingTh: 'เช อีรือมึน…' },
  { id: 'from_thailand', group: 'greeting', th: 'มาจากประเทศไทย', local: '태국에서 왔어요.', reading: 'Taegugeseo wasseoyo.', readingTh: 'แทกูเกซอ วาซซอโย' },
  { id: 'please', group: 'greeting', th: 'ได้โปรด / กรุณา', local: '부탁드려요.', reading: 'Butakdeuryeoyo.', readingTh: 'พูทักดือรยอโย' },
  { id: 'sorry_bother', group: 'greeting', th: 'ขอโทษที่รบกวน', local: '번거롭게 해서 죄송해요.', reading: 'Beongeoropge haeseo joesonghaeyo.', readingTh: 'พอนกอรบเก แฮซอ ชเวซงแฮโย' },
  { id: 'emergency', group: 'greeting', th: 'ช่วยด้วย! (ฉุกเฉิน)', local: '살려 주세요!', reading: 'Sallyeo juseyo!', readingTh: 'ซัลลยอ จูเซโย' },

  // คำชมและคำยกย่อง
  { id: 'cute', group: 'compliment', th: 'น่ารัก', local: '귀여워요.', reading: 'Gwiyeowoyo.', readingTh: 'ควียอวอโย' },
  { id: 'beautiful', group: 'compliment', th: 'สวย', local: '아름다워요.', reading: 'Areumdawoyo.', readingTh: 'อารึมดาวอโย' },
  { id: 'handsome', group: 'compliment', th: 'หล่อ', local: '잘생겼어요.', reading: 'Jalsaenggyeosseoyo.', readingTh: 'ชัลแซงกยอซซอโย' },
  { id: 'good_looking', group: 'compliment', th: 'ดูดี', local: '보기 좋아요.', reading: 'Bogi joayo.', readingTh: 'โพกี โชอาโย' },
  { id: 'cool', group: 'compliment', th: 'เท่', local: '멋있어요.', reading: 'Meosisseoyo.', readingTh: 'มอชิซซอโย' },
  { id: 'amazing', group: 'compliment', th: 'เยี่ยมมาก', local: '정말 대단해요!', reading: 'Jeongmal daedanhaeyo!', readingTh: 'ชองมัล แทดันแฮโย' },
  { id: 'talented', group: 'compliment', th: 'เก่งมาก', local: '정말 잘하시네요.', reading: 'Jeongmal jalhasineyo.', readingTh: 'ชองมัล ชัลฮาชีเนโย' },
  { id: 'kind', group: 'compliment', th: 'ใจดี', local: '친절하시네요.', reading: 'Chinjeolhasineyo.', readingTh: 'ชินจอลฮาชีเนโย' },
  { id: 'stylish', group: 'compliment', th: 'แต่งตัวดี', local: '옷을 잘 입으시네요.', reading: 'Oseul jal ibeusineyo.', readingTh: 'โอซึล ชัล อีบือชีเนโย' },
  { id: 'friendly', group: 'compliment', th: 'เป็นมิตร', local: '정말 친근해요.', reading: 'Jeongmal chingeunhaeyo.', readingTh: 'ชองมัล ชินกึนแฮโย' },
  { id: 'smart', group: 'compliment', th: 'ฉลาดมาก', local: '정말 똑똑해요.', reading: 'Jeongmal ttokttokhaeyo.', readingTh: 'ชองมัล ตกตกแฮโย' },
  { id: 'hardworking', group: 'compliment', th: 'ขยันมาก', local: '정말 부지런해요.', reading: 'Jeongmal bujireonhaeyo.', readingTh: 'ชองมัล พูจีรอนแฮโย' },
  { id: 'warm', group: 'compliment', th: 'อบอุ่น', local: '마음이 따뜻해요.', reading: 'Maeumi ttatteuthaeyo.', readingTh: 'มาอือมี ตาตึแทโย' },
  { id: 'fun', group: 'compliment', th: 'สนุกด้วย', local: '같이 있으면 재미있어요.', reading: 'Gachi isseumyeon jaemiisseoyo.', readingTh: 'คาชี อิซซือมยอน แชมีอิซซอโย' },

  // ขอความช่วยเหลือ
  { id: 'help_me', group: 'help', th: 'ช่วยด้วย', local: '도와주세요.', reading: 'Dowajuseyo.', readingTh: 'โทวาจูเซโย' },
  { id: 'need_help', group: 'help', th: 'ฉันต้องการความช่วยเหลือ', local: '도움이 필요해요.', reading: 'Doumi piryohaeyo.', readingTh: 'โทอูมี พีรโยแฮโย' },
  { id: 'can_help', group: 'help', th: 'ช่วยฉันหน่อยได้ไหม', local: '좀 도와주실 수 있나요?', reading: 'Jom dowajusil su innayo?', readingTh: 'จม โทวาจูชิล ซู อินนาโย' },
  { id: 'lost_way', group: 'help', th: 'ฉันหลงทาง', local: '길을 잃었어요.', reading: 'Gireul ireosseoyo.', readingTh: 'คีรึล อีรอซซอโย' },
  { id: 'lost_item', group: 'help', th: 'ฉันทำของหาย', local: '물건을 잃어버렸어요.', reading: 'Mulgeoneul ireobeoryeosseoyo.', readingTh: 'มุลกอนึล อีรอบอรยอซซอโย' },
  { id: 'not_well', group: 'help', th: 'ฉันไม่สบาย', local: '몸이 안 좋아요.', reading: 'Momi an joayo.', readingTh: 'โมมี อัน โชอาโย' },
  { id: 'call_ambulance', group: 'help', th: 'ช่วยเรียกรถพยาบาล', local: '구급차를 불러 주세요.', reading: 'Gugeupchareul bulleo juseyo.', readingTh: 'คูกึบชารึล พุลลอ จูเซโย' },
  { id: 'call_police', group: 'help', th: 'ช่วยเรียกตำรวจ', local: '경찰을 불러 주세요.', reading: 'Gyeongchareul bulleo juseyo.', readingTh: 'คยองชารึล พุลลอ จูเซโย' },
  { id: 'need_interpreter', group: 'help', th: 'ฉันต้องการล่าม', local: '통역사가 필요해요.', reading: 'Tongyeoksaga piryohaeyo.', readingTh: 'ทงยอกซากา พีรโยแฮโย' },
  { id: 'translate_this', group: 'help', th: 'ช่วยแปลให้หน่อย', local: '이것 좀 번역해 주세요.', reading: 'Igeot jom beonyeokhae juseyo.', readingTh: 'อีก็อด จม พอนยอกแฮ จูเซโย' },
  { id: 'write_down', group: 'help', th: 'ช่วยเขียนให้ดูหน่อย', local: '적어 주세요.', reading: 'Jeogeo juseyo.', readingTh: 'ชอกอ จูเซโย' },
  { id: 'contact_embassy', group: 'help', th: 'ฉันต้องการติดต่อสถานทูต', local: '대사관에 연락하고 싶어요.', reading: 'Daesagwane yeollakhago sipeoyo.', readingTh: 'แทซากวาเน ยอลลักฮาโก ชีพอโย' },
  { id: 'lost_passport', group: 'help', th: 'ฉันทำพาสปอร์ตหาย', local: '여권을 잃어버렸어요.', reading: 'Yeogwoneul ireobeoryeosseoyo.', readingTh: 'ยอกวอนึล อีรอบอรยอซซอโย' },
  { id: 'lost_bag', group: 'help', th: 'ฉันทำกระเป๋าหาย', local: '가방을 잃어버렸어요.', reading: 'Gabangeul ireobeoryeosseoyo.', readingTh: 'คาบังงึล อีรอบอรยอซซอโย' },
  { id: 'speak_thai', group: 'help', th: 'มีคนพูดภาษาไทยไหม', local: '태국어 하시는 분 계세요?', reading: 'Taegugeo hasineun bun gyeseyo?', readingTh: 'แทกูกอ ฮาชีนึน พุน คเยเซโย' },
  { id: 'contact_for_me', group: 'help', th: 'ช่วยติดต่อให้หน่อย', local: '대신 연락해 주세요.', reading: 'Daesin yeollakhae juseyo.', readingTh: 'แทชิน ยอลลักแฮ จูเซโย' },
  { id: 'stolen', group: 'help', th: 'ของฉันถูกขโมย', local: '물건을 도둑맞았어요.', reading: 'Mulgeoneul dodungmajasseoyo.', readingTh: 'มุลกอนึล โทดุงมาจาซซอโย' },
  { id: 'accident', group: 'help', th: 'เกิดอุบัติเหตุ', local: '사고가 났어요.', reading: 'Sagoga nasseoyo.', readingTh: 'ซาโกกา นาซซอโย' },
];

export const PHRASES: Record<string, Phrase[]> = { 'zh-CN': zh, 'ja-JP': ja, 'ko-KR': ko, 'en-US': sg, 'en-SG': sg, 'vi-VN': vi };

/** คำค้นหาและคำใกล้เคียงสำหรับแต่ละประโยค (ใช้ร่วมกันทุกภาษา) */
const PHRASE_KEYWORDS: Record<string, string[]> = {
  total: ['ถามราคา', 'ราคา', 'เท่าไหร่', 'เท่าไร', 'กี่บาท', 'กี่หยวน', 'กี่เยน', 'กี่ดอง', 'ทั้งหมด', 'คิดเงิน', 'จ่ายเท่าไร', 'price', 'how much'],
  change: ['เงินทอน', 'ทอน', 'ทอนเงิน', 'ทอนเท่าไหร่', 'change'],
  cash: ['เงินสด', 'จ่ายสด', 'จ่ายเงินสด', 'ใช้เงินสด', 'แบงก์', 'cash'],
  tax: ['ภาษี', 'รวมภาษี', 'แวต', 'vat', 'tax', 'tax free', 'ปลอดภาษี', 'ราคา'],
  discount: ['ลดราคา', 'ลดได้ไหม', 'ต่อราคา', 'ต่อรอง', 'แพง', 'แพงไป', 'ส่วนลด', 'discount'],
  bag: ['ถุง', 'ถุงใส่ของ', 'ถุงพลาสติก', 'ใส่ถุง', 'ขอถุง', 'bag'],
  again: ['พูดใหม่', 'พูดอีกครั้ง', 'ฟังไม่ทัน', 'ไม่เข้าใจ', 'พูดช้า', 'ช้าๆ', 'repeat'],
  write: ['เขียน', 'เขียนราคา', 'จด', 'ตัวเลข', 'กดเครื่องคิดเลข', 'ถามราคา', 'write'],
  wrong: ['เงินทอนผิด', 'ทอนผิด', 'ทอนไม่ครบ', 'ไม่ถูก', 'ผิด', 'คิดเงินผิด'],
  menu: ['เมนู', 'รายการอาหาร', 'ดูเมนู', 'สั่งอาหาร', 'กินข้าว', 'ร้านอาหาร', 'menu'],
  order_this: ['เอาอันนี้', 'สั่งอันนี้', 'อันนี้', 'หนึ่งที่', '1 ที่', 'จานนี้', 'แก้วนี้', 'สั่งอาหาร', 'order'],
  no_spicy: ['ไม่เผ็ด', 'ไม่ใส่เผ็ด', 'ไม่เอาเผ็ด', 'พริก', 'ไม่ใส่พริก', 'เผ็ด', 'spicy'],
  water: ['น้ำ', 'น้ำเปล่า', 'น้ำดื่ม', 'หิวน้ำ', 'เครื่องดื่ม', 'ขอน้ำ', 'water'],
  ice: ['น้ำแข็ง', 'เย็น', 'ใส่น้ำแข็ง', 'เครื่องดื่ม', 'ice'],
  bill: ['เช็คบิล', 'เช็กบิล', 'เก็บเงิน', 'คิดเงิน', 'จ่ายเงิน', 'ค่าอาหาร', 'บิล', 'bill', 'check'],
  delicious: ['อร่อย', 'แซ่บ', 'รสชาติดี', 'กินอร่อย', 'delicious'],
  restroom: ['ห้องน้ำ', 'ส้วม', 'เข้าห้องน้ำ', 'ปวดฉี่', 'สุขา', 'toilet', 'wc', 'restroom'],
  station: ['สถานีรถไฟ', 'รถไฟ', 'รถไฟฟ้า', 'ใต้ดิน', 'สถานี', 'mrt', 'bts', 'subway', 'train', 'station'],
  where_this: ['ถามทาง', 'ไปยังไง', 'ทางไหน', 'อยู่ที่ไหน', 'อยู่ตรงไหน', 'หลงทาง', 'แผนที่', 'เดินทาง', 'direction', 'map'],
  fare: ['ค่ารถ', 'ค่าโดยสาร', 'ถามราคา', 'ราคา', 'แท็กซี่', 'ไปที่นี่', 'กี่บาท', 'เท่าไหร่', 'fare', 'taxi'],
  ticket: ['ตั๋ว', 'ซื้อตั๋ว', 'บัตรโดยสาร', 'ตั๋วรถไฟ', 'ticket'],
  how_far: ['ไกลไหม', 'เดินไกลไหม', 'เดินไป', 'กี่นาที', 'ระยะทาง', 'ถามทาง', 'far', 'walk'],
  hello: ['สวัสดี', 'หวัดดี', 'ทักทาย', 'ทัก', 'hello', 'hi'],
  excuse: ['ขอโทษ', 'ขออนุญาต', 'รบกวน', 'ขอทาง', 'ประทานโทษ', 'sorry', 'excuse me'],
  thanks: ['ขอบคุณ', 'ขอบใจ', 'ขอบคุณมาก', 'thank', 'thanks'],
  no_problem: ['ไม่เป็นไร', 'ไม่มีปัญหา', 'โอเค', 'ได้', 'ok', 'no problem'],
  no_speak: ['พูดไม่ได้', 'ไม่เข้าใจ', 'ฟังไม่ออก', 'พูดภาษาจีนไม่ได้', 'พูดภาษาญี่ปุ่นไม่ได้', 'พูดภาษาเวียดนามไม่ได้', 'คนไทย', 'ภาษา'],
  help: ['ช่วย', 'ช่วยด้วย', 'ช่วยหน่อย', 'ขอความช่วยเหลือ', 'รบกวนช่วย', 'help'],
  cute: ['น่ารัก', 'คิ้วท์', 'cute', 'kawaii', 'น่ารักมาก', 'ชม'],
  beautiful: ['สวย', 'สวยมาก', 'สวยงาม', 'beautiful', 'pretty', 'ชม'],
  handsome: ['หล่อ', 'หล่อมาก', 'รูปหล่อ', 'handsome', 'ชม'],
  good_looking: ['ดูดี', 'หน้าตาดี', 'ดีมาก', 'good looking', 'ชม'],
  cool: ['เท่', 'เท่มาก', 'เจ๋ง', 'cool', 'ชม'],
  // Shopping (new)
  credit_card: ['บัตรเครดิต', 'จ่ายบัตร', 'รูดบัตร', 'บัตร', 'วีซ่า', 'มาสเตอร์', 'credit card', 'card'],
  receipt: ['ใบเสร็จ', 'บิล', 'ใบกำกับ', 'ใบกำกับภาษี', 'receipt', 'invoice'],
  try_on: ['ลอง', 'ลองใส่', 'ลองสวม', 'ห้องลอง', 'ห้องลองเสื้อ', 'try on', 'fitting'],
  other_size: ['ไซส์อื่น', 'ไซส์', 'size', 'ขนาด', 'ขนาดอื่น', 'ไซส์ใหญ่', 'ไซส์เล็ก', 'S', 'M', 'L', 'XL'],
  other_color: ['สีอื่น', 'สี', 'color', 'เปลี่ยนสี', 'สีดำ', 'สีขาว', 'สีแดง', 'สีน้ำเงิน'],
  return: ['คืนสินค้า', 'คืนของ', 'เปลี่ยนคืน', 'return', 'refund', 'เงินคืน'],
  // Food (new)
  recommend: ['แนะนำ', 'เมนูแนะนำ', 'อะไรดี', 'อะไรอร่อย', 'ของดี', 'recommend', 'popular'],
  vegetarian: ['มังสวิรัติ', 'กินเจ', 'ไม่กินเนื้อ', 'ไม่ใส่เนื้อ', 'vegetarian', 'vegan', 'เจ'],
  allergy: ['แพ้', 'แพ้อาหาร', 'แพ้อาหารทะเล', 'แพ้ถั่ว', 'แพ้นม', 'allergy', 'allergic'],
  takeaway: ['ห่อกลับ', 'ซื้อกลับ', 'กลับบ้าน', 'ไม่ทานที่ร้าน', 'takeaway', 'to go', 'take out'],
  more_rice: ['ข้าวเพิ่ม', 'ขอข้าว', 'เพิ่มข้าว', 'ข้าวอีก', 'rice', 'เติมข้าว'],
  chopsticks: ['ตะเกียบ', 'ไม้', 'chopsticks', 'ช้อนส้อม'],
  // Travel (new)
  taxi: ['แท็กซี่', 'รถแท็กซี่', 'เรียกแท็กซี่', 'taxi', 'cab', 'grab'],
  airport: ['สนามบิน', 'แอร์พอร์ต', 'airport', 'ขึ้นเครื่อง', 'เครื่องบิน'],
  hotel: ['โรงแรม', 'ที่พัก', 'hotel', 'hostel', 'นอน'],
  turn_left: ['เลี้ยวซ้าย', 'ซ้าย', 'left', 'ไปซ้าย'],
  turn_right: ['เลี้ยวขวา', 'ขวา', 'right', 'ไปขวา'],
  wifi: ['ไวไฟ', 'wifi', 'อินเทอร์เน็ต', 'เน็ต', 'internet', 'รหัส wifi', 'password'],
  // Greeting (new)
  goodbye: ['ลาก่อน', 'บ๊ายบาย', 'bye', 'goodbye', 'ไปก่อน', 'ไปแล้ว'],
  yes: ['ใช่', 'ได้', 'ครับ', 'ค่ะ', 'yes', 'ok', 'ตกลง'],
  no: ['ไม่', 'ไม่ใช่', 'ไม่ได้', 'ไม่เอา', 'no', 'ปฏิเสธ'],
  wait: ['รอ', 'รอก่อน', 'รอสักครู่', 'รอแป๊บ', 'wait', 'สักครู่'],
  understand: ['เข้าใจ', 'เข้าใจแล้ว', 'โอเค', 'รู้แล้ว', 'understand', 'got it'],
  dont_understand: ['ไม่เข้าใจ', 'งง', 'ไม่รู้เรื่อง', 'ฟังไม่ออก', 'dont understand'],
  // Compliment (new)
  amazing: ['เยี่ยม', 'เยี่ยมมาก', 'สุดยอด', 'ดีมาก', 'amazing', 'great', 'awesome', 'ชม'],
  talented: ['เก่ง', 'เก่งมาก', 'ฝีมือดี', 'talented', 'skilled', 'ชม'],
  kind: ['ใจดี', 'ใจดีมาก', 'มีน้ำใจ', 'kind', 'nice', 'ชม'],
  stylish: ['แต่งตัวดี', 'แฟชั่น', 'ดูดี', 'stylish', 'fashionable', 'ชม'],
  friendly: ['เป็นมิตร', 'เป็นกันเอง', 'ใจดี', 'friendly', 'nice', 'ชม'],
  // New daily essential phrases
  too_expensive: ['แพง', 'แพงไป', 'แพงมาก', 'ราคาสูง', 'expensive', 'ต่อราคา'],
  gift_wrap: ['ห่อของขวัญ', 'ห่อ', 'ของขวัญ', 'gift', 'wrap', 'ห่อให้'],
  genuine: ['ของแท้', 'แท้ไหม', 'ของจริง', 'genuine', 'real', 'authentic', 'ไม่ใช่ของก๊อป'],
  cheaper: ['ถูกกว่า', 'ถูกหน่อย', 'ราคาต่ำกว่า', 'cheaper', 'less expensive'],
  less_spicy: ['เผ็ดน้อย', 'ไม่เผ็ดมาก', 'ลดเผ็ด', 'less spicy', 'mild'],
  hot_drink: ['ร้อน', 'เครื่องดื่มร้อน', 'hot', 'กาแฟร้อน', 'ชาร้อน'],
  cold_drink: ['เย็น', 'เครื่องดื่มเย็น', 'cold', 'iced', 'กาแฟเย็น', 'ชาเย็น'],
  spoon_fork: ['ช้อนส้อม', 'ช้อน', 'ส้อม', 'spoon', 'fork', 'ภาชนะ'],
  tissue: ['ทิชชู่', 'กระดาษทิชชู่', 'กระดาษ', 'tissue', 'napkin', 'เช็ดมือ'],
  no_sugar: ['ไม่ใส่น้ำตาล', 'ไม่หวาน', 'หวานน้อย', 'no sugar', 'ลดน้ำตาล'],
  beer: ['เบียร์', 'beer', 'สิงห์', 'ช้าง', 'ไฮเนเก้น', 'แอลกอฮอล์'],
  go_straight: ['ตรงไป', 'ไปตรง', 'เดินตรง', 'straight', 'ตรงๆ'],
  stop_here: ['จอดตรงนี้', 'จอดที่นี่', 'หยุดตรงนี้', 'stop here', 'จอด'],
  take_photo: ['ถ่ายรูป', 'ถ่ายภาพ', 'ช่วยถ่าย', 'photo', 'picture', 'กล้อง'],
  convenience_store: ['ร้านสะดวกซื้อ', 'เซเว่น', '7-11', 'convenience store', 'แฟมิลี่มาร์ท', 'มินิมาร์ท'],
  hospital: ['โรงพยาบาล', 'รพ.', 'hospital', 'หมอ', 'ป่วย', 'เจ็บ'],
  pharmacy: ['ร้านขายยา', 'ยา', 'pharmacy', 'drugstore', 'ซื้อยา'],
  police: ['ตำรวจ', 'สถานีตำรวจ', 'police', 'สน.', 'แจ้งความ'],
  atm: ['ตู้เอทีเอ็ม', 'atm', 'กดเงิน', 'ถอนเงิน', 'ธนาคาร'],
  nice_meet: ['ยินดีที่ได้รู้จัก', 'ยินดีรู้จัก', 'nice to meet', 'ทักทาย'],
  my_name: ['ฉันชื่อ', 'ชื่อ', 'my name', 'แนะนำตัว', 'บอกชื่อ'],
  from_thailand: ['มาจากไทย', 'คนไทย', 'ประเทศไทย', 'thailand', 'thai'],
  please: ['กรุณา', 'ได้โปรด', 'please', 'ช่วย'],
  sorry_bother: ['รบกวน', 'ขอโทษที่รบกวน', 'sorry to bother', 'ขออภัย'],
  emergency: ['ฉุกเฉิน', 'ช่วยด้วย', 'emergency', 'help', 'อันตราย', 'ขอความช่วยเหลือ'],
  smart: ['ฉลาด', 'ฉลาดมาก', 'หัวดี', 'smart', 'intelligent', 'ชม'],
  hardworking: ['ขยัน', 'ขยันมาก', 'ทำงานหนัก', 'hardworking', 'diligent', 'ชม'],
  warm: ['อบอุ่น', 'อบอุ่นมาก', 'warm', 'ชม'],
  fun: ['สนุก', 'สนุกด้วย', 'ตลก', 'fun', 'funny', 'ชม'],
  // ขอความช่วยเหลือ
  help_me: ['ช่วยด้วย', 'ช่วย', 'help', 'ฉุกเฉิน', 'ขอความช่วยเหลือ'],
  need_help: ['ต้องการความช่วยเหลือ', 'ช่วยเหลือ', 'need help', 'ช่วยด้วย'],
  can_help: ['ช่วยฉัน', 'ช่วยหน่อย', 'can you help', 'ขอความช่วยเหลือ'],
  lost_way: ['หลงทาง', 'หาทางไม่เจอ', 'ไม่รู้ทาง', 'lost', 'ทางไหน'],
  lost_item: ['ของหาย', 'ทำของหาย', 'หายของ', 'lost item', 'สูญหาย'],
  not_well: ['ไม่สบาย', 'ป่วย', 'ไม่ดี', 'not feeling well', 'sick', 'ปวดหัว'],
  call_ambulance: ['เรียกรถพยาบาล', 'รถพยาบาล', 'ambulance', 'ฉุกเฉิน', 'โรงพยาบาล'],
  call_police: ['เรียกตำรวจ', 'ตำรวจ', 'police', 'ฉุกเฉิน', 'แจ้งความ'],
  need_interpreter: ['ล่าม', 'ต้องการล่าม', 'interpreter', 'แปลภาษา', 'ช่วยแปล'],
  translate_this: ['แปล', 'ช่วยแปล', 'translate', 'แปลให้หน่อย'],
  write_down: ['เขียน', 'เขียนให้ดู', 'write', 'write down', 'จดให้'],
  contact_embassy: ['สถานทูต', 'ติดต่อสถานทูต', 'embassy', 'กงสุล', 'ทูต'],
  lost_passport: ['พาสปอร์ตหาย', 'หนังสือเดินทาง', 'passport', 'ทำพาสปอร์ตหาย'],
  lost_bag: ['กระเป๋าหาย', 'ทำกระเป๋าหาย', 'bag', 'lost bag', 'กระเป๋า'],
  speak_thai: ['พูดไทย', 'ภาษาไทย', 'speak thai', 'คนไทย', 'มีคนไทย'],
  contact_for_me: ['ติดต่อให้', 'ช่วยติดต่อ', 'contact', 'โทรให้'],
  stolen: ['ขโมย', 'ถูกขโมย', 'โจร', 'stolen', 'โดนขโมย'],
  accident: ['อุบัติเหตุ', 'เกิดอุบัติเหตุ', 'accident', 'รถชน', 'ฉุกเฉิน'],
};

function normalizeSearch(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\s\-.,?!。？！/·()（）'"’“”]/g, '');
}

function bigrams(str: string): Set<string> {
  const set = new Set<string>();
  for (let i = 0; i < str.length - 1; i++) {
    set.add(str.slice(i, i + 2));
  }
  return set;
}

function bigramOverlap(a: string, b: string): number {
  if (a.length < 2 || b.length < 2) return 0;
  const ba = bigrams(a);
  const bb = bigrams(b);
  let hit = 0;
  for (const g of ba) if (bb.has(g)) hit += 1;
  return hit / Math.min(ba.size, bb.size);
}

export interface PhraseSearchResult {
  phrase: Phrase;
  score: number;
}

/** ค้นหาประโยคที่ตรงหรือใกล้เคียงกับคำค้น (รองรับภาษาไทย, คำอ่านไทย, พินอิน/โรมาจิ, ภาษาท้องถิ่น และคำใกล้เคียง) */
export function searchPhrases(phrases: Phrase[], rawQuery: string): PhraseSearchResult[] {
  const trimmed = rawQuery.trim();
  if (!trimmed) return [];

  const qNorm = normalizeSearch(trimmed);
  if (!qNorm) return [];
  const tokens = trimmed
    .toLowerCase()
    .split(/[\s,]+/)
    .map(normalizeSearch)
    .filter((t) => t.length > 0);

  const groupMap = new Map(PHRASE_GROUPS.map((g) => [g.id, g]));
  const results: PhraseSearchResult[] = [];

  for (const phrase of phrases) {
    let score = 0;
    const thNorm = normalizeSearch(phrase.th);
    const readingThNorm = normalizeSearch(phrase.readingTh);
    const localNorm = normalizeSearch(phrase.local);
    const readingNorm = normalizeSearch(phrase.reading);
    const fields = [thNorm, readingThNorm, localNorm, readingNorm];

    // 1. ตรงกับข้อความหลักหรือคำอ่านโดยตรง
    for (const f of fields) {
      if (!f) continue;
      if (f === qNorm) score = Math.max(score, 100);
      else if (f.startsWith(qNorm)) score = Math.max(score, 78);
      else if (f.includes(qNorm)) score = Math.max(score, 66);
      else if (qNorm.length >= 2 && qNorm.includes(f) && f.length >= 2) score = Math.max(score, 62);
    }

    // 2. ตรงกับคำใกล้เคียง / เจตนาที่ผู้ใช้พูด
    const keywords = PHRASE_KEYWORDS[phrase.id] ?? [];
    for (const kw of keywords) {
      const kNorm = normalizeSearch(kw);
      if (!kNorm) continue;
      if (kNorm === qNorm) score = Math.max(score, 90);
      else if (qNorm.includes(kNorm) && kNorm.length >= 2) score = Math.max(score, 64);
      else if (kNorm.includes(qNorm) && qNorm.length >= 2) score = Math.max(score, 54);
    }

    // 3. ตรงกับชื่อหมวดหมู่
    const group = groupMap.get(phrase.group);
    if (group) {
      const gText = normalizeSearch(`${group.label}${group.title}${group.subtitle}`);
      if (qNorm.length >= 2 && gText.includes(qNorm)) score = Math.max(score, 32);
    }

    // 4. แยกคำย่อย (กรณีพูดเป็นประโยคยาว เช่น "อยากถามราคาสินค้า")
    if (tokens.length > 1) {
      let tokenHits = 0;
      for (const tok of tokens) {
        if (tok.length < 2) continue;
        const matched =
          fields.some((f) => f.includes(tok)) ||
          keywords.some((kw) => {
            const kNorm = normalizeSearch(kw);
            return kNorm.includes(tok) || tok.includes(kNorm);
          });
        if (matched) tokenHits += 1;
      }
      if (tokenHits > 0) score = Math.max(score, 40 + tokenHits * 15);
    }

    // 5. ความคล้ายระดับพยางค์/ตัวอักษร (กันพิมพ์ผิดหรือเสียงถอดคำเพี้ยน เช่น เท่าไหร่/เท่าไร, หนีเห่า/หนี-ฮ่าว)
    let bestOverlap = Math.max(bigramOverlap(qNorm, thNorm), bigramOverlap(qNorm, readingThNorm));
    for (const kw of keywords) {
      bestOverlap = Math.max(bestOverlap, bigramOverlap(qNorm, normalizeSearch(kw)));
    }
    if (bestOverlap >= 0.45) {
      score = Math.max(score, Math.round(bestOverlap * 52));
    }

    if (score >= 24) {
      results.push({ phrase, score });
    }
  }

  return results.sort((a, b) => b.score - a.score);
}

/** จัดกลุ่มประโยคตามหมวดหมู่ (กรองเฉพาะกลุ่มที่มีประโยค) */
export function groupPhrases(phrases: Phrase[], activeGroup: PhraseGroupId | 'all'): { group: PhraseGroup; items: Phrase[] }[] {
  const groups = activeGroup === 'all' ? PHRASE_GROUPS : PHRASE_GROUPS.filter((g) => g.id === activeGroup);
  return groups
    .map((group) => ({ group, items: phrases.filter((p) => p.group === group.id) }))
    .filter((section) => section.items.length > 0);
}

/** ประโยคแจ้งเงินทอนไม่ถูกต้องพร้อมยอดที่ควรได้ */
export function wrongChangeSentence(lang: string, amountText: string): string {
  if (lang === 'ja-JP') return `おつりが違います。${amountText}円のはずです。`;
  if (lang === 'ko-KR') return `거스름돈이 맞지 않아요. ${amountText}원이어야 해요.`;
  if (lang === 'vi-VN') return `Tiền thối lại không đúng, phải là ${amountText} đồng.`;
  if (lang.startsWith('en')) return `The change is not right. It should be ${amountText}.`;
  return `找的钱不对，应该是${amountText}元。`;
}
