import { returnDeadline, timeSpan } from '../returns/dropoff-display'
import { pendingDropoffReceipt } from '../returns/dropoff'
import { currentLoans } from '../returns/return-history'
import { getEquipment } from '../equipment/catalog'
import {
  demoNow,
  getActivities,
  getRequestLocation,
  type TrackedActivity,
} from './tracking'

/** Tones of the round-3 status pills (design-reference/R3Main). */
export type StatusTone = 'accent' | 'accent-solid' | 'success' | 'warning' | 'danger' | 'neutral'
export type StatusIcon = 'hourglass' | 'calendar' | 'package' | 'check' | 'alert' | 'x'

export type StatusLabel = { label: string; tone: StatusTone; icon: StatusIcon }

const hour = 3_600_000
const day = 24 * hour
const thaiWeekdays = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.']
const bangkokDay = (time: number) =>
  new Date(time).toLocaleDateString('en-CA', { timeZone: 'Asia/Bangkok' })

/** "คืน · วันนี้" heading and the countdown pill of a due time in November 2026 (Bangkok). */
export function dueSummary(
  dueDay: number,
  time: string,
  now = demoNow,
): { heading: string; countdown: StatusLabel } {
  const due = Date.parse(`2026-11-${String(dueDay).padStart(2, '0')}T${time}:00+07:00`)
  const diff = due - now
  const days = Math.round((Date.parse(bangkokDay(due)) - Date.parse(bangkokDay(now))) / day)
  const weekday = thaiWeekdays[new Date(due + 7 * hour).getUTCDay()]
  const heading = `คืน · ${days === 0 ? 'วันนี้' : days === 1 ? 'พรุ่งนี้' : `${weekday} ${dueDay} พ.ย.`}`

  const deadline = returnDeadline(due, now)
  if (deadline.tone === 'warning') {
    return { heading, countdown: { label: deadline.label, tone: 'warning', icon: 'hourglass' } }
  }
  if (diff < 0) {
    const late =
      -diff < day
        ? -diff < 60_000
          ? 'ไม่ถึง 1 นาที'
          : timeSpan(Math.floor(-diff / 60_000))
        : `${Math.floor(-diff / day)} วัน`
    return { heading, countdown: { label: `เกินกำหนด ${late}`, tone: 'danger', icon: 'alert' } }
  }
  if (diff < day) {
    return {
      heading,
      countdown: {
        label: `เหลืออีก ${Math.max(1, Math.ceil(diff / hour))} ชั่วโมง`,
        tone: 'accent-solid',
        icon: 'hourglass',
      },
    }
  }
  return {
    heading,
    countdown: { label: `เหลืออีก ${Math.floor(diff / day)} วัน`, tone: 'accent', icon: 'calendar' },
  }
}

export function dropoffStatus(requestId: string, fallback: string) {
  const receipt = pendingDropoffReceipt(requestId)
  return {
    pendingInspection: Boolean(receipt),
    returnTo: receipt ? '/member/returns/' + receipt : fallback,
  }
}

export type DueLoan = ReturnType<typeof getDueLoans>[number]

/** Loans that still have equipment out, most urgent first (same order as `currentLoans`). */
export function getDueLoans(activities: TrackedActivity[] = getActivities()) {
  return currentLoans(activities)
    .filter(({ outstanding }) => outstanding.length > 0)
    .map(({ request, loan, outstanding, day: dueDay, time }) => ({
      id: request.id,
      title: loan.title,
      club: request.club,
      dueDay,
      time,
      ...dueSummary(dueDay, time),
      location: getRequestLocation(request),
      ...dropoffStatus(request.id, loan.to),
      items: outstanding.map(({ id, name, remaining }) => ({
        id,
        name,
        remaining,
        codes: request.pickupAssetCodes?.[id]?.split(', ') ?? [id],
        image: getEquipment(id)?.image,
      })),
    }))
}
