export type ScoreEvent = {
  id: string
  title: string
  reference: string
  date: string
  detail: string
  impact: string
  beforeAfter?: string
  notes?: string[]
  tag?: string
  pending?: boolean
  pickupWarning?: { club: string; scheduled: string; check: string; released: string; rule: string }
}

type ScoreAction = {
  title: string
  reference: string
  detail: string
  action: string
} & (
  | { kind: 'overdue'; requestId: string; club: string; tone: 'blocked' }
  | { kind: 'rules'; tone: 'blocked' }
  | { kind: 'investigation' | 'damage'; to: string; tone: 'pending' | 'blocked' }
)

export type ScoreCase = {
  score: number
  summary?: { recentChange: string; onTime: string; warnings: number }
  events: ScoreEvent[]
  actions: ScoreAction[]
}

const lateReturn: ScoreEvent = {
  id: 'late-return',
  title: 'คืนอุปกรณ์ล่าช้า',
  reference: 'TX-PH-003',
  date: '27 พ.ย. 2569',
  detail: 'คืนช้า 24 ชม. 50 นาที',
  impact: '−0.5',
  beforeAfter: 'คะแนนก่อนปรับ 5.0 → หลังปรับ 4.5',
}

const overdueAction: ScoreAction = {
  kind: 'overdue',
  requestId: 'TX-PH-003',
  club: 'ชมรมถ่ายภาพ',
  title: 'ค้างคืนเกิน 24 ชั่วโมง',
  reference: 'TX-PH-003 · ชมรมถ่ายภาพ',
  detail: 'ค้าง 2 ชิ้น · ยังไม่หักคะแนน',
  action: 'นำอุปกรณ์ไปคืนให้ครบ',
  tone: 'blocked',
}

const lowScore: ScoreAction = {
  kind: 'rules',
  title: 'คะแนนต่ำกว่า 2.0',
  reference: 'ข้อจำกัดจากคะแนน',
  detail: 'ต้องฟื้นฟูคะแนนให้ถึง 2.0',
  action: 'ดูกติกาการฟื้นฟู',
  tone: 'blocked',
}

const severeAction: ScoreAction = {
  kind: 'damage',
  title: 'ความเสียหายรุนแรง',
  reference: 'TX-PH-003 · ชมรมถ่ายภาพ',
  detail: 'ยังจัดการความเสียหายไม่ครบ',
  action: 'จัดการความเสียหายให้เรียบร้อย',
  to: '/member/borrowings/TX-PH-003/issue/status?case=confirmed-severe',
  tone: 'blocked',
}
const severeDamage: ScoreEvent = {
  id: 'severe-damage',
  title: 'ชำรุดรุนแรง',
  reference: 'TX-PH-003',
  date: '27 พ.ย. 2569',
  detail: 'ยืนยันว่าเกิดจากความประมาท',
  impact: '−0.5',
  beforeAfter: 'คะแนนก่อนปรับ 4.5 → หลังปรับ 4.0',
}

const cases = {
  normal: {
    score: 4.7,
    actions: [],
    summary: { recentChange: '+0.1', onTime: '10/12', warnings: 1 },
    events: [
      {
        id: 'lens-review',
        title: 'Staff แจ้งเลนส์มีรอยขีด',
        reference: 'TX-PH-004',
        date: '20 ธ.ค. 2569',
        detail: 'ผลตรวจอยู่ระหว่างรอการทบทวน · ยังไม่หักคะแนน',
        impact: 'รอผล',
        pending: true,
        tag: 'ขอทบทวนได้ถึง 23 ธ.ค.',
      },
      {
        id: 'on-time-return',
        title: 'คืนตรงเวลา ครบ สภาพปกติ',
        reference: 'TX-MU-001',
        date: '3 ธ.ค. 2569',
        detail: 'Staff ตรวจรับครบและปิดรายการแล้ว',
        impact: '+0.1',
      },
      {
        id: 'early-return',
        title: 'คืนก่อนกำหนด สภาพปกติ',
        reference: 'ACT-261130-01',
        date: '30 พ.ย. 2569',
        detail: 'สภาพปกติ',
        impact: '+0.1',
      },
      {
        id: 'no-show-warning',
        title: 'ไม่มารับอุปกรณ์',
        reference: 'TX-MU-005',
        date: '29 พ.ย. 2569',
        detail: 'ครั้งแรก · ไม่หักคะแนน',
        impact: 'เตือน',
        tag: 'ครั้งแรก · ไม่หักคะแนน',
        notes: ['ตรวจสอบเงื่อนไขแล้ว', 'เกิดซ้ำภายใน 90 วัน หัก 0.2 คะแนน', 'บันทึกเหตุการณ์แล้ว'],
      },
      {
        id: 'grace-period',
        title: 'คืนช้า 10 นาที',
        reference: 'TX-PH-008',
        date: '28 พ.ย. 2569',
        detail: 'อยู่ในช่วงผ่อนผัน 15 นาที',
        impact: '0.0',
        tag: 'อยู่ในช่วงผ่อนผัน 15 นาที',
      },
      lateReturn,
    ],
  },
  new: { score: 5, actions: [], events: [] },
  watch: {
    score: 2,
    actions: [],
    events: [
      {
        id: 'late-three-hours',
        title: 'คืนอุปกรณ์ล่าช้า',
        reference: 'TX-PH-014',
        date: '30 พ.ย. 2569',
        detail: 'คืนช้า 3 ชั่วโมง',
        impact: '−0.2',
      },
    ],
  },
  overdue: { score: 4.8, actions: [overdueAction], events: [] },
  investigation: {
    score: 4.5,
    events: [lateReturn],
    actions: [
      {
        kind: 'investigation',
        title: 'รอตรวจสอบความเสียหาย',
        reference: 'TX-PH-003 · ชมรมถ่ายภาพ',
        detail: 'ยังไม่ยืนยันความรับผิด',
        action: 'ติดตามผลตรวจสอบ',
        to: '/member/borrowings/TX-PH-003/issue/status?case=return-investigation',
        tone: 'pending',
      },
    ],
  },
  severe: { score: 4.5, events: [severeDamage], actions: [severeAction] },
  'confirmed-severe': { score: 4.0, events: [severeDamage], actions: [severeAction] },
  'compensation-verified': { score: 4.0, events: [severeDamage], actions: [] },
  'no-liability': {
    score: 4.5,
    events: [
      {
        id: 'no-damage-deduction',
        title: 'ไม่พบความรับผิดของผู้ยืม',
        reference: 'TX-PH-003',
        date: '27 พ.ย. 2569',
        detail: 'ไม่หักคะแนนจากความเสียหาย',
        impact: '0.0',
      },
    ],
    actions: [],
  },
  restricted: {
    score: 1.9,
    actions: [lowScore],
    events: [
      {
        id: 'late-45-minutes',
        title: 'คืนอุปกรณ์ล่าช้า',
        reference: 'TX-PH-015',
        date: '30 พ.ย. 2569',
        detail: 'คืนช้า 45 นาที',
        impact: '−0.1',
      },
    ],
  },
  combined: {
    score: 1.9,
    events: [],
    actions: [
      lowScore,
      {
        ...overdueAction,
        requestId: 'TX-PH-017',
        title: 'ยังมีอุปกรณ์ค้างคืน',
        reference: 'TX-PH-017 · ชมรมถ่ายภาพ',
        detail: 'เกินกำหนด 24 ชั่วโมง',
        action: 'คืนอุปกรณ์ให้ครบ',
      },
    ],
  },
  'no-show-first': {
    score: 4.6,
    actions: [],
    events: [
      {
        id: 'no-show-first',
        title: 'ไม่มารับอุปกรณ์ครั้งแรก',
        reference: 'TX-PH-003',
        date: '27 พ.ย. 2569',
        detail: 'ตรวจสอบเงื่อนไขแล้ว · ไม่หักคะแนนครั้งแรก',
        impact: 'เตือน',
        pickupWarning: {
          club: 'ชมรมถ่ายภาพ',
          scheduled: '26 พ.ย. 2569 · 09:00 น.',
          check: 'ครบ 24 ชม. และตรวจสอบเงื่อนไขแล้ว',
          released: 'คืนยอดสำรอง 2 ชิ้น',
          rule: 'ครั้งแรกตักเตือน · ซ้ำใน 90 วันหัก 0.2 คะแนน',
        },
      },
    ],
  },
  'repeat-no-show': {
    score: 4.4,
    actions: [],
    events: [
      {
        id: 'no-show-repeat',
        title: 'ไม่มารับอุปกรณ์',
        reference: 'TX-PH-003',
        date: '29 พ.ย. 2569',
        detail: 'เกิดซ้ำภายใน 90 วัน หัก 0.2 คะแนน',
        impact: '−0.2',
        beforeAfter: 'คะแนนก่อนปรับ 4.6 → หลังปรับ 4.4',
      },
    ],
  },
} satisfies Record<string, ScoreCase>

export type ScoreScenario = keyof typeof cases

export function isScoreScenario(value: string | null): value is ScoreScenario {
  return value !== null && Object.hasOwn(cases, value)
}

export function getScoreCase(key: string | null): ScoreCase {
  return cases[isScoreScenario(key) ? key : 'normal']
}

export function isScoreRestricted(model: ScoreCase) {
  return model.actions.some((action) => action.tone === 'blocked')
}

export function scoreCaseQuery(key: string | null) {
  return isScoreScenario(key) ? `?case=${encodeURIComponent(key)}` : ''
}
