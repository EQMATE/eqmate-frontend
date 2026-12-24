import { getRejectReasonSuggestions } from './approval'
import type { TrackedRequest } from './tracking'

type FollowUp =
  'date' | 'alternative' | 'loans' | 'memberClubs' | 'join' | 'edit' | 'return' | 'phone'

type Reason = {
  title: string
  description: string
  icon: 'calendar' | 'layers' | 'lock' | 'file' | 'clock' | 'other'
  actions: FollowUp[]
}

const [busy, limit, crossClub, incomplete, overdue, other] = getRejectReasonSuggestions()
const reasonInfo: Record<string, Reason> = {
  [busy]: {
    title: busy,
    description: 'มีคนจองช่วงเวลานี้ไว้แล้ว',
    icon: 'calendar',
    actions: ['date', 'alternative'],
  },
  [limit]: {
    title: limit,
    description: 'ชมรมจำกัดจำนวนที่ยืมได้ต่อคน',
    icon: 'layers',
    actions: ['loans', 'alternative'],
  },
  [crossClub]: {
    title: crossClub,
    description: 'ชิ้นนี้ให้ยืมเฉพาะสมาชิกชมรม',
    icon: 'lock',
    actions: ['memberClubs', 'join'],
  },
  [incomplete]: {
    title: incomplete,
    description: 'Staff ต้องการรายละเอียดเพิ่ม',
    icon: 'file',
    actions: ['edit', 'phone'],
  },
  [overdue]: {
    title: overdue,
    description: 'ต้องคืนของที่ค้างก่อนจึงยืมใหม่ได้',
    icon: 'clock',
    actions: ['return', 'phone'],
  },
  [other]: {
    title: other,
    description: 'ดูรายละเอียดจาก Staff ด้านล่าง',
    icon: 'other',
    actions: ['phone', 'edit'],
  },
}

export function getRejectedRequestReasons(request: TrackedRequest) {
  const note = request.rejectionReason?.trim()
  const legacyReasons = note
    ?.split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => Object.hasOwn(reasonInfo, line))
  const labels = [
    ...new Set(request.rejectionReasons?.map((reason) => reason.trim()).filter(Boolean)),
  ]
  const saved = labels.length
    ? labels
    : legacyReasons?.length
      ? [...new Set(legacyReasons)]
      : [other]
  const reasons = saved.map((title) =>
    Object.hasOwn(reasonInfo, title)
      ? reasonInfo[title]
      : {
          ...reasonInfo[other],
          title,
          description: note && note !== title ? reasonInfo[other].description : '',
        },
  )
  const details = note
    ?.split(/\r?\n/)
    .filter((line) => !saved.includes(line.trim()))
    .join('\n')
    .trim()
  const actions = [...new Set(reasons.flatMap((reason) => reason.actions))]
  const followUps =
    reasons.length === 1
      ? actions
      : [
          ...(actions.includes('edit') ? ['edit' as const] : []),
          ...actions.filter((action) => action !== 'edit' && action !== 'phone'),
          ...(!actions.some((action) => action !== 'phone') ? ['phone' as const] : []),
        ]

  return { reasons, details, followUps, crossClub: saved.includes(crossClub) }
}
