import { Hourglass, Package, ShieldCheck, type LucideIcon } from 'lucide-react'
import { getEquipment } from '../equipment/catalog'
import type { ScoreStep, StripCell } from './components/ScoreParts'
import type { ScoreTone } from './score-tones'

type Shared = {
  heading: string
  steps: readonly ScoreStep[]
  note?: string
  box?: { label: string; text: string }
}

/** The score did not change: what happened comes first. */
type LeadOutcome = Shared & {
  kind: 'lead'
  image?: string
  icon?: LucideIcon
  chip: { tone: ScoreTone; text: string; icon?: LucideIcon }
  title: string
  lines: readonly string[]
  /** Shown after the current score. */
  cells: readonly [StripCell, StripCell]
  cardTitle: string
  /** The borrower still has to accept the result or ask for a review. */
  answerBy?: string
  evidence?: readonly string[]
}

/** Points were deducted: the new score comes first. `fallbackCase` holds the score event. */
type ScoredOutcome = Shared & {
  kind: 'scored'
  fallbackCase: string
  blocked: boolean
  detail: string
  box: { label: string; text: string }
}

export type ReviewOutcome = LeadOutcome | ScoredOutcome

const usable: StripCell = { label: 'สิทธิ์การยืม', value: 'ใช้งานได้', tone: 'up' }
const evidencePhotos = ['รูปตอนรับของ', 'รูปตอนคืนของ']
const compensate = 'ติดต่อชมรมเพื่อชดใช้ · รอ Staff ยืนยันหลักฐานและปลดข้อจำกัดครบทุกข้อ'
const confirmed: readonly ScoreStep[] = [
  { state: 'done', text: 'ชมรมยืนยันผลแล้ว' },
  { state: 'done', text: 'ตรวจสอบหลักฐานแล้ว' },
]
const unpaid: ScoreStep = { state: 'blocked', text: 'ยังจัดการค่าเสียหายไม่ครบ' }

const reviewOutcomes: Record<string, ReviewOutcome> = {
  'return-investigation': {
    kind: 'lead',
    heading: 'ติดตามผลตรวจสอบ',
    icon: Package,
    chip: { tone: 'warning', text: 'รอ Staff ตรวจสอบ', icon: Hourglass },
    title: 'รอตรวจสอบความเสียหาย',
    lines: ['ยังไม่หักคะแนน และยังไม่ยืนยันความรับผิด'],
    cells: [usable, { label: 'ผลตรวจ', value: 'รอตรวจสอบ', tone: 'warning' }],
    cardTitle: 'ความคืบหน้า',
    steps: [
      { state: 'done', text: 'พบการ์ดหน่วยความจำชำรุดเมื่อรับคืน' },
      { state: 'waiting', text: 'Staff ตรวจสภาพก่อนรับและผลตรวจคืน' },
      { state: 'waiting', text: 'แจ้งผลเมื่อพิจารณาเสร็จ' },
    ],
    note: 'ยังไม่มีข้อจำกัดจากเหตุการณ์นี้',
  },
  'lens-cap': {
    kind: 'lead',
    heading: 'ติดตามผลตรวจสอบ',
    icon: Package,
    chip: { tone: 'warning', text: 'รอคุณตอบผล', icon: Hourglass },
    title: 'พบฝาปิดเลนส์หาย 1 ชิ้น',
    lines: ['ไม่เห็นด้วยขอทบทวนได้', 'ระหว่างทบทวนยังไม่หักคะแนน'],
    cells: [usable, { label: 'ตอบภายใน', value: '25 พ.ย.', tone: 'warning' }],
    cardTitle: 'หลักฐานจาก Staff',
    steps: [
      { state: 'done', text: 'พบฝาปิดเลนส์หายเมื่อรับคืน' },
      { state: 'waiting', text: 'Staff ตรวจสภาพก่อนรับและผลตรวจคืน' },
    ],
    evidence: evidencePhotos,
    answerBy: '25 พ.ย. 14:05',
  },
  'lens-cap-accepted': {
    kind: 'lead',
    heading: 'ติดตามผลตรวจสอบ',
    icon: Package,
    chip: { tone: 'up', text: 'ยอมรับผลแล้ว' },
    title: 'คุณยอมรับผลตรวจแล้ว',
    lines: ['พบฝาปิดเลนส์หาย 1 ชิ้น'],
    cells: [usable, { label: 'ผลตรวจ', value: 'รอ Staff สรุป', tone: 'warning' }],
    cardTitle: 'ความคืบหน้า',
    steps: [
      { state: 'done', text: 'พบฝาปิดเลนส์หายเมื่อรับคืน' },
      { state: 'done', text: 'คุณยอมรับผลตรวจแล้ว' },
      { state: 'waiting', text: 'แจ้งผลเมื่อพิจารณาเสร็จ' },
    ],
  },
  'no-liability': {
    kind: 'lead',
    heading: 'ผลการตรวจสอบ',
    image: getEquipment('EQ-TRI-003')?.image,
    chip: { tone: 'up', text: 'ตรวจสอบแล้ว' },
    title: 'คุณไม่ต้องรับผิด',
    lines: ['ไม่หักคะแนนจากความเสียหายนี้'],
    cells: [usable, { label: 'ผลตรวจ', value: 'ปิดแล้ว', tone: 'up' }],
    cardTitle: 'เหตุผล',
    steps: [
      { state: 'done', text: 'ตรวจสอบหลักฐานแล้ว' },
      { state: 'done', text: 'รอยที่ขาตั้งเกิดจากการเสื่อมสภาพตามการใช้งาน' },
      { state: 'done', text: 'ปิดการตรวจสอบแล้ว' },
    ],
    note: 'ไม่มีข้อจำกัดจากเหตุการณ์นี้ · ข้อจำกัดอื่นยังมีผล',
    box: { label: 'ถ้าเคยถูกหักคะแนนผิด', text: 'หากมีการหักคะแนนผิด ให้แก้รายการคะแนนเดิม' },
  },
  'compensation-verified': {
    kind: 'lead',
    heading: 'ผลการชดใช้',
    icon: ShieldCheck,
    chip: { tone: 'up', text: 'เรียบร้อย' },
    title: 'ชดใช้ครบ ปิดภาระแล้ว',
    lines: ['ยืมใหม่ได้เมื่อคะแนนอย่างน้อย 2', 'และข้อจำกัดอื่นหมดแล้ว'],
    cells: [
      { label: 'ข้อจำกัดจากภาระนี้', value: 'ปลดแล้ว', tone: 'up' },
      { label: 'คืนคะแนน', value: 'ไม่อัตโนมัติ' },
    ],
    cardTitle: 'รายละเอียด',
    steps: [
      { state: 'done', text: 'Staff ยืนยันหลักฐานแล้ว' },
      { state: 'done', text: 'บันทึกการชดใช้สำเร็จ' },
      { state: 'done', text: 'ปลดข้อจำกัดจากภาระนี้' },
    ],
    box: { label: 'คะแนนของคุณ', text: 'คะแนนจะเปลี่ยนตามเกณฑ์ฟื้นฟูหรือผลการทบทวนเท่านั้น' },
  },
  'confirmed-severe': {
    kind: 'scored',
    heading: 'ผลการตรวจสอบ',
    fallbackCase: 'confirmed-severe',
    blocked: true,
    detail: compensate,
    steps: [...confirmed, unpaid],
    box: { label: 'เกณฑ์ที่ใช้', text: 'ชำรุดรุนแรงหัก 0.5 · ระงับสิทธิ์เมื่อภาระยังไม่ปิด' },
  },
  'confirmed-minor': {
    kind: 'scored',
    heading: 'ผลการตรวจสอบ',
    fallbackCase: 'history',
    blocked: false,
    detail: 'ส่งคำขอยืมใหม่ได้ตามปกติ',
    steps: confirmed,
    box: { label: 'เกณฑ์ที่ใช้', text: 'ชำรุดเล็กน้อยจากความประมาท หัก 0.2 คะแนน' },
  },
  'confirmed-lost': {
    kind: 'scored',
    heading: 'ผลการตรวจสอบ',
    fallbackCase: 'history',
    blocked: true,
    detail: compensate,
    steps: [...confirmed, unpaid],
    box: { label: 'เกณฑ์ที่ใช้', text: 'สูญหายหัก 1.0 · ระงับสิทธิ์เมื่อภาระยังไม่ปิด' },
  },
}

export function getReviewOutcome(key: string | null) {
  return key && Object.hasOwn(reviewOutcomes, key) ? reviewOutcomes[key] : undefined
}

const noShowCases = {
  'no-show-first': {
    requestId: 'TX-HK-001',
    activityTitle: 'ค่ายอาสาเดินป่า',
    club: 'ชมรมเดินป่า',
    equipmentName: 'เต็นท์ 4 คน',
    title: 'ไม่มารับอุปกรณ์ · ตักเตือน',
    detail: 'คืนยอดสำรอง 1 ชิ้น · ไม่หักคะแนนครั้งแรก',
    scoreCase: 'no-show-first',
    event: 'no-show-first',
  },
  'repeat-no-show': {
    requestId: 'TX-PH-003',
    activityTitle: 'บันทึกภาพกิจกรรมนักศึกษา',
    club: 'ชมรมถ่ายภาพ',
    equipmentName: undefined,
    title: 'ไม่มารับซ้ำภายใน 90 วัน',
    detail: 'คืนยอดสำรอง 2 ชิ้น · หัก 0.2 คะแนน',
    scoreCase: 'history',
    event: 'no-show-repeat',
  },
}

export function getNoShowCase(key: string | null) {
  return key && Object.hasOwn(noShowCases, key)
    ? noShowCases[key as keyof typeof noShowCases]
    : undefined
}
