// MOCK DATA, DESIGN-ONLY PLACEHOLDER (implementation-plan §2.15, AI-1..AI-3): the AI คาดการณ์ tab
// (`116:1036`) is fixed content; the user will connect a real AI later. Nothing here is computed from or
// written to the stores. Figma's "today" is 16 มี.ค.; every date is relabelled to the mock today
// 10 มี.ค. 2569 (shifted by −6 days; สมชาย's pickup reads วันนี้ 08:00 to match TX002, user 2026-12-24).
// Mapped to existing mocks where the record agrees: กล้วย / สมชาย / ต้นข้าว (mockBorrowers), ต้นข้าว's
// uncollected LED ×2 (TX004), ต้นข้าว's ขาตั้งกล้อง ×2 due 14 มี.ค. (TX008, Figma "มะม่วง TX0146"),
// the available wireless mics WMIC-003 / WMIC-004 (AU-003, Figma "MIC-003 / MIC-004") and the damaged
// Canon unit EOS-009 (DC-003, Figma "CAM-002", which is a Sony unit in this app). "ฝรั่ง TX0150" has no
// matching loan and keeps the Figma text.

export type Tone = 'danger' | 'warning' | 'brand'

export const AI_SUMMARY = {
  label: 'AI สรุปให้วันนี้',
  count: 3,
  title: 'เรื่องที่ควรทำก่อน',
  updated: 'อัปเดต 10 มี.ค. 10:00 น.',
  strip: [
    { value: 2, label: 'ของไม่พอ' },
    { value: 2, label: 'อาจคืนช้า' },
    { value: 1, label: 'ควรตรวจ' },
  ],
}
export const AI_DISCLAIMER = 'AI ช่วยวิเคราะห์และแนะนำ Staff เป็นผู้ตัดสินใจ'

export const TOP_ACTION = {
  title: 'ตามกล้อง Canon คืนจากกล้วย',
  detail: 'ถ้าได้คืนวันนี้ จะพอให้สมชายที่นัดรับวันนี้ 08:00',
  evidence: [
    { value: '3', label: 'สมชายขอ', tone: 'default' },
    { value: '2', label: 'ว่าง', tone: 'success' },
    { value: '1', label: 'กล้วยค้าง 3 วัน', tone: 'danger' },
  ],
  primary: 'ส่งแจ้งเตือน',
  secondary: 'ดูคำขอสมชาย',
} as const

export const OTHER_ACTIONS = [
  {
    icon: 'boxSm',
    title: 'คืนไฟ LED 2 ดวงเข้าคลัง',
    detail: 'ต้นข้าวไม่มารับ เลยนัด 49 ชม. และตอนนี้ไฟ LED หมด',
  },
  {
    icon: 'wrenchLight',
    title: 'ตรวจไมโครโฟนไร้สาย',
    detail: 'ใช้ไป 42 จาก 50 ครั้ง WMIC-003 และ WMIC-004 ว่างให้ตรวจได้',
  },
] as const

export const SHORTAGES = [
  {
    name: 'กล้อง DSLR Canon EOS',
    window: '15–18 มี.ค. | งานกีฬาคณะ',
    level: 'เสี่ยงสูง',
    tone: 'danger',
    needed: 7,
    usable: 4,
    advice: 'แนะนำ : ซ่อม EOS-009 และเสนอ Sony A7III แทน',
  },
  {
    name: 'เก้าอี้พับ',
    window: '21–22 มี.ค. | งานปัจฉิมนิเทศ',
    level: 'ปานกลาง',
    tone: 'warning',
    needed: 34,
    usable: 28,
    advice: 'แนะนำ: ติดต่อขอยืมจากชมรมอื่นล่วงหน้า 6 ตัว',
  },
] as const

export const LATE_THRESHOLD = 'โอกาสคืนช้าตั้งแต่ 30% ขึ้นไป'
export const LATE_RETURNS = [
  {
    title: 'ฝรั่ง TX0150',
    detail: '13 ชิ้น กำหนดคืน 13 มี.ค.',
    note: 'เคยคืนช้า 1 จาก 2 ครั้ง ยังไม่ยืนยันวันคืน',
    chance: 64,
    tone: 'danger',
  },
  {
    title: 'ต้นข้าว TX008',
    detail: 'ขาตั้งกล้อง 2 ตัว · กำหนดคืน 14 มี.ค.',
    note: 'ระบบจะเตือนอัตโนมัติ 13 มี.ค. 09:00',
    chance: 38,
    tone: 'warning',
  },
] as const

export const REPLACEMENT_NOTE = 'วิเคราะห์จากของที่ชำรุด หาย หมด และคำขอที่ให้ไม่ได้'
export const LOSS_STATS = [
  { value: 6, label: 'ชำรุด' },
  { value: 1, label: 'สูญหาย' },
  { value: 4, label: 'ใช้หมด' },
  { value: 2, label: 'ตัดจำหน่าย' },
]
export const REPLACEMENTS = [
  {
    tag: 'ควรทดแทนหรือเพิ่ม',
    tone: 'brand',
    title: 'ชุดไมค์สัมภาษณ์',
    detail: 'มี 2 ชุด ถูกยืมครบ เคยปฏิเสธ 1 คำขอเพราะไม่ว่าง',
  },
  { tag: 'ควรส่งซ่อม', tone: 'warning', title: 'กล้อง Canon EOS-009', detail: 'เสียแค่ฝาปิดเลนส์' },
  {
    tag: 'รอผู้ยืมชดใช้',
    tone: 'danger',
    title: 'ไมโครโฟน 1 · ขาตั้งกล้อง 1',
    detail: 'มีผู้รับผิดชอบแล้ว ยังไม่ต้องหาทดแทน',
  },
] as const
