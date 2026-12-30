export const receiptPath = (id: string) => '/member/returns/' + encodeURIComponent(id)
const timeFormat = new Intl.DateTimeFormat('th-TH', {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone: 'Asia/Bangkok',
})
export const time = (stamp: number) => timeFormat.format(stamp)

export function timeSpan(minutes: number) {
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return hours ? `${hours} ชม.${rest ? ` ${rest} นาที` : ''}` : `${rest} นาที`
}

const minute = 60_000
const lateBands = [
  { through: 15, points: 0 },
  { through: 60, points: 0.1 },
  { through: 24 * 60, points: 0.2 },
  { through: 72 * 60, points: 0.5 },
  { through: Infinity, points: 1 },
]

export const returnDeadlineTones = {
  accent: 'bg-accent text-white',
  warning: 'bg-tone-warning-bg text-tone-warning',
  danger: 'bg-tone-danger-bg text-tone-danger',
  success: 'bg-tone-success-bg text-tone-success',
}

export function returnDeadline(dueAt: number, now: number) {
  const remaining = dueAt - now
  if (remaining >= 0) {
    return {
      tone: remaining <= 60 * minute ? ('warning' as const) : ('accent' as const),
      label: remaining === 0 ? 'ครบกำหนดแล้ว' : `เหลือ ${timeSpan(Math.ceil(remaining / minute))}`,
      note: 'ช้าเกิน 15 นาที หัก 0.1 คะแนน',
      penalty: 0,
    }
  }

  const lateMinutes = -remaining / minute
  const penalty = lateBands.find(({ through }) => lateMinutes <= through)?.points ?? 0
  return {
    tone: 'danger' as const,
    label: 'เลยกำหนด',
    note: `เลยมา ${lateMinutes < 1 ? 'ไม่ถึง 1 นาที' : timeSpan(Math.floor(lateMinutes))} · ${penalty ? `หัก ${penalty.toFixed(1)} คะแนน` : 'ยังไม่หักคะแนน'}`,
    penalty,
  }
}

const previewOffsets = { 'due-soon': 45, overdue: -135, grace: -10 }

export function returnPreviewTime(timing: string | null, dueAt: number, fallback: number) {
  const offset = Object.entries(previewOffsets).find(([key]) => key === timing)?.[1]
  return offset === undefined ? fallback : dueAt - offset * minute
}
