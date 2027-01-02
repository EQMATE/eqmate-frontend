import tent from '../../assets/member/account/club-tent.svg'

export type ScoreEvent = {
  id: string
  title: string
  reference: string
  date: string
  detail: string
  impact: string
  /** Score right after this event; for an event without a change, the score it left as it was. */
  after: number
  before?: number
  /** Two-part headline of the detail page. The title is used when it is not set. */
  headline?: readonly [title: string, rest: string]
  facts?: readonly (readonly [label: string, value: string])[]
  rule?: string
  /** This event suspended borrowing at that time. */
  blocked?: boolean
  /** Inspection result page for this event (see `reviewOutcomes`). */
  outcome?: 'no-liability' | 'confirmed-severe' | 'confirmed-minor' | 'confirmed-lost'
  notes?: string[]
  tag?: string
  pending?: boolean
  pickupWarning?: {
    club: string
    equipment: string
    shortName: string
    image: string
    scheduled: string
    check: string
    released: string
    requestCase: string
  }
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
  before: 5,
  after: 4.5,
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
  before: 4.5,
  after: 4,
  headline: ['ชำรุดรุนแรง', 'จากความประมาท'],
  facts: [['ผลตรวจ', 'ยืนยันว่าเกิดจากความประมาท']],
  outcome: 'confirmed-severe',
}

const onTimeReturn = {
  headline: ['คืนตรงเวลา', 'ครบ สภาพปกติ'],
  facts: [['การตรวจรับ', 'Staff ตรวจครบและปิดรายการแล้ว']],
} satisfies Partial<ScoreEvent>

const repeatNoShow = {
  headline: ['ไม่มารับอุปกรณ์', 'ซ้ำใน 90 วัน'],
  facts: [['สาเหตุ', 'เกิดซ้ำภายใน 90 วัน']],
  rule: 'ไม่มารับซ้ำภายใน 90 วัน หัก 0.2 คะแนน',
} satisfies Partial<ScoreEvent>

const cases = {
  /** Every scored event behind the demo notices, newest first. */
  history: {
    score: 4.6,
    actions: [],
    events: [
      {
        id: 'on-time-return',
        title: 'คืนตรงเวลา ครบ สภาพปกติ',
        reference: 'TX-MU-003',
        date: '25 พ.ย. 2569',
        detail: 'Staff ตรวจรับครบและปิดรายการแล้ว',
        impact: '+0.1',
        before: 4.5,
        after: 4.6,
        ...onTimeReturn,
      },
      {
        id: 'good-standing',
        title: 'ครบ 30 วันไม่มีความผิด',
        reference: 'ครบรอบ 30 วัน',
        date: '15 พ.ย. 2569',
        detail: 'ไม่มีผิดใหม่ · ไม่มีภาระค้าง',
        impact: '+0.2',
        before: 4.3,
        after: 4.5,
        headline: ['ครบ 30 วัน', 'ไม่มีความผิด'],
        facts: [['เงื่อนไข', 'ไม่มีผิดใหม่ · ไม่มีภาระค้าง']],
      },
      {
        id: 'minor-damage',
        title: 'ชำรุดเล็กน้อย',
        reference: 'TX-PH-003',
        date: '5 ส.ค. 2569',
        detail: 'ความประมาทเล็กน้อย',
        impact: '−0.2',
        before: 3.3,
        after: 3.1,
        headline: ['ชำรุดเล็กน้อย', 'จากความประมาท'],
        facts: [['สาเหตุ', 'ความประมาทเล็กน้อย']],
        outcome: 'confirmed-minor',
      },
      { ...severeDamage, date: '20 ก.ค. 2569', before: 3.8, after: 3.3, blocked: true },
      {
        id: 'no-show-repeat',
        title: 'ไม่มารับอุปกรณ์',
        reference: 'TX-PH-003',
        date: '12 ก.ค. 2569',
        detail: 'เกิดซ้ำภายใน 90 วัน หัก 0.2 คะแนน',
        impact: '−0.2',
        before: 4,
        after: 3.8,
        ...repeatNoShow,
      },
      {
        id: 'lost-equipment',
        title: 'อุปกรณ์สูญหาย',
        reference: 'TX-PH-003',
        date: '3 มิ.ย. 2569',
        detail: 'คุณยืนยันว่าทำอุปกรณ์หาย',
        impact: '−1.0',
        before: 5,
        after: 4,
        blocked: true,
        headline: ['อุปกรณ์สูญหาย', 'คุณยืนยันแล้ว'],
        facts: [['ผลตรวจ', 'คุณยืนยันว่าทำอุปกรณ์หาย']],
        outcome: 'confirmed-lost',
      },
    ],
  },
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
        after: 4.7,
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
        before: 4.6,
        after: 4.7,
        ...onTimeReturn,
      },
      {
        id: 'early-return',
        title: 'คืนก่อนกำหนด สภาพปกติ',
        reference: 'ACT-261130-01',
        date: '30 พ.ย. 2569',
        detail: 'สภาพปกติ',
        impact: '+0.1',
        before: 4.5,
        after: 4.6,
        headline: ['คืนก่อนกำหนด', 'สภาพปกติ'],
        facts: [['สภาพ', 'ปกติ']],
      },
      {
        id: 'no-show-warning',
        title: 'ไม่มารับอุปกรณ์',
        reference: 'TX-MU-005',
        date: '29 พ.ย. 2569',
        detail: 'ครั้งแรก · ไม่หักคะแนน',
        impact: 'เตือน',
        after: 4.5,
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
        after: 4.5,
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
        before: 2.2,
        after: 2,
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
        after: 4.5,
        outcome: 'no-liability',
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
        before: 2,
        after: 1.9,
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
        reference: 'TX-HK-001',
        date: '20 พ.ย. 2569',
        detail: 'ตรวจสอบเงื่อนไขแล้ว · ไม่หักคะแนนครั้งแรก',
        impact: 'เตือน',
        after: 4.6,
        pickupWarning: {
          club: 'ชมรมเดินป่า',
          equipment: 'เต็นท์ 4 คน ×1',
          shortName: 'เต็นท์',
          image: tent,
          scheduled: '19 พ.ย. 2569 · 10:00 น.',
          check: 'ครบ 24 ชม. และตรวจสอบเงื่อนไขแล้ว',
          released: 'คืนยอดสำรอง 1 ชิ้น',
          requestCase: 'no-show-first',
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
        ...repeatNoShow,
        before: 4.6,
        after: 4.4,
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
