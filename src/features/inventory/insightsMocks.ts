// MOCK DATA, DESIGN-ONLY PLACEHOLDER (implementation-plan §2.8, U-C3/U-C5): the AI คาดการณ์ screen
// (`1:6476`) is not wired to anything; the user will integrate a real AI later. Figma's "today" is
// 16 มี.ค.; every date is relabelled to the mock today 10 มี.ค. (shifted by 6 days).

export const AI_UPDATED_LABEL = 'อัปเดตล่าสุด 10 มี.ค. 06:00'
export const AI_DISCLAIMER = 'ระบบ AI คาดการณ์นั้นเป็นเพียงการช่วยวางแผนเท่านั้น Staff เป็นผู้ตัดสินใจเสมอ'
export const FORECAST_CHIPS = ['กล้อง DSLR', 'เก้าอี้พับ', 'ไมค์ไร้สาย']

/** Past 7 days, then 14 forecast days (heights in px of the 120 px plot, Figma `1:6517`…`1:6537`). */
export const ACTUAL_BARS = [30, 45, 30, 60, 75, 45, 30]
export const FORECAST_BARS = [45, 45, 60, 75, 90, 105, 105, 75, 60, 45, 45, 60, 75, 60]
/** Forecast bars above the stock on hand (red). */
export const OVER_STOCK_FROM = 4
export const OVER_STOCK_TO = 6
export const AXIS = { start: '3 มี.ค.', today: 'วันนี้ 10', risk: '15–18 มี.ค.', end: '24 มี.ค.' }
export const FORECAST_WARNING =
  '15–18 มี.ค. คาดว่าต้องการสูงสุด 7 ชิ้น (มี 5) ตรงกับช่วงงานกีฬาคณะ ปีก่อนยืม 6–7 ชิ้น'

export const RISK_CARDS = [
  {
    title: 'กล้อง DSLR Canon EOS',
    window: '15–18 มี.ค. ต้องการ 7 มี 5',
    level: 'เสี่ยงสูง',
    tone: 'danger',
    reason: 'เหตุผล: งานกีฬาคณะ มีคำขอเข้าเร็วกว่าปกติ 2 วัน',
    actions: ['ขอยืมชมรมอื่น', 'เปิดคิวจองล่วงหน้า'],
  },
  {
    title: 'เก้าอี้พับ',
    window: '22–23 มี.ค. ต้องการ 34 มี 28',
    level: 'ปานกลาง',
    tone: 'warning',
    reason: 'เหตุผล: งานปัจฉิมนิเทศ ปีก่อนใช้ 32 ตัว',
    actions: ['ซื้อเพิ่ม 6 ตัว (~2,100 ฿)'],
  },
] as const

export const MAINTENANCE = {
  title: 'ไมค์ไร้สาย AU-002',
  subtitle: 'มีแนวโน้มชำรุดใน ~30 วัน ใช้งาน 42 ครั้ง',
  level: 'ตรวจเช็ก',
}

export const HABIT_STATS = [
  { value: '3.2 วัน', label: 'จองล่วงหน้าเฉลี่ย' },
  { value: '2.4 วัน', label: 'ระยะยืมเฉลี่ย' },
  { value: '8%', label: 'คืนช้า' },
]
export const HEATMAP_HOURS = ['08:00', '10:00', '12:00', '14:00', '16:00']
export const HEATMAP_DAYS = ['จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส', 'อา']
/** 0 faint … 3 strong, 4 = the peak (pink); one row per day, one column per hour above. */
export const HEATMAP_LEVELS = [
  [1, 2, 1, 1, 2],
  [1, 1, 2, 1, 2],
  [2, 2, 1, 2, 3],
  [1, 2, 1, 2, 3],
  [2, 3, 2, 3, 4],
  [0, 1, 1, 1, 1],
  [0, 0, 1, 1, 1],
]
export const HEATMAP_TIP =
  'ศุกร์ 16:00-18:00 รับของมากที่สุด → แนะนำเพิ่ม Staff ประจำช่วงนี้  คืนช้าส่วนใหญ่เกิดวันจันทร์หลังงานสุดสัปดาห์'
export const TOP_CROSS_CLUB = 'ชมรมดนตรี'

/** Late-return rows use codes that exist in the mock data (TX001, TX003, REQ-0145). */
export const LATE_RETURNS = [
  {
    initial: 'ส',
    name: 'ส้มโอ · #TX001',
    detail: 'เก้าอี้พับ ×2 · กำหนด 14 มี.ค.',
    chance: '64%',
    tone: 'danger',
  },
  {
    initial: 'ม',
    name: 'มังคุด · #TX003',
    detail: 'เก้าอี้พับ ×8 · กำหนด 13 มี.ค.',
    chance: '38%',
    tone: 'warning',
  },
  {
    initial: 'ล',
    name: 'ลำไย · #REQ-0145',
    detail: 'Canon ×1 · กำหนด 20 มี.ค.',
    chance: '9%',
    tone: 'success',
  },
] as const
