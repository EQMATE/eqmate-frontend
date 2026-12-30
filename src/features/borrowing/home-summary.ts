import { returnDeadline, timeSpan } from '../returns/dropoff-display'
import { pendingDropoffReceipt } from '../returns/dropoff'
import { currentLoans } from '../returns/return-history'
import { getEquipment } from '../equipment/catalog'
import { getActivityPreview, matchesTab, type ActivityTab } from './activity-preview'
import {
  approvedQuantity,
  canChangeRequest,
  demoNow,
  getActivities,
  getRequestLocation,
  isOverdue,
  type TrackedActivity,
} from './tracking'

/** Tones of the round-3 status pills (design-reference/R3Main). */
export type StatusTone = 'accent' | 'accent-solid' | 'success' | 'warning' | 'danger' | 'neutral'
export type StatusIcon = 'hourglass' | 'calendar' | 'package' | 'check' | 'alert' | 'x'

export type StatusLabel = { label: string; tone: StatusTone; icon: StatusIcon }

export const requestTabs: { key: ActivityTab; label: string }[] = [
  { key: 'approved', label: 'อนุมัติแล้ว' },
  { key: 'pending', label: 'รออนุมัติ' },
  { key: 'rejected', label: 'ปฏิเสธ' },
]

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

function approvedBadge(activity: NonNullable<ReturnType<typeof getActivityPreview>>): StatusLabel {
  const { request, badge } = activity
  const loaned =
    Boolean(request.pickup) || request.status === 'คืนบางส่วน' || request.status === 'กำลังยืม'
  if (request.status === 'เกินกำหนด' || (loaned && isOverdue(request)))
    return { label: 'เกินกำหนด', tone: 'danger', icon: 'alert' }
  if (request.status === 'รอรับอุปกรณ์') return { label: 'พร้อมรับ', tone: 'success', icon: 'check' }
  if (request.status === 'อนุมัติบางส่วน' && !request.pickup) {
    const requested = request.items.reduce((sum, item) => sum + item.quantity, 0)
    return {
      label: `อนุมัติ ${approvedQuantity(request)} จาก ${requested} ชิ้น`,
      tone: 'warning',
      icon: 'alert',
    }
  }
  if (loaned)
    return {
      label: badge === 'รับบางส่วน' ? badge : request.status === 'คืนบางส่วน' ? 'คืนบางส่วน' : 'กำลังยืม',
      tone: 'accent',
      icon: 'package',
    }
  return { label: request.status, tone: 'neutral', icon: 'hourglass' }
}

export type RequestCardView = NonNullable<ReturnType<typeof requestCardView>>

/** One activity in the "คำขอยืมของฉัน" list of the home screen. */
export function requestCardView(activity: TrackedActivity, tab: ActivityTab) {
  const preview = getActivityPreview(activity, tab)
  if (!preview) return null
  const { request } = preview
  const requests = activity.requests.filter((entry) => matchesTab(entry, tab))
  const clubs = new Set(requests.map((entry) => entry.club))
  const item = request.items[0]
  const returnDay = request.returnDay ?? item?.day

  const status: StatusLabel =
    tab === 'pending'
      ? { label: 'รอ Staff ตรวจ', tone: 'neutral', icon: 'hourglass' }
      : tab === 'rejected'
        ? { label: 'ปฏิเสธ', tone: 'danger', icon: 'x' }
        : approvedBadge(preview)
  const note =
    tab === 'rejected'
      ? request.rejectionReason && { text: request.rejectionReason, tone: 'danger' as const }
      : tab === 'pending' && canChangeRequest(request)
        ? { text: 'ยังแก้ไขหรือยกเลิกได้', tone: 'muted' as const }
        : undefined

  return {
    id: activity.id,
    title: activity.title,
    meta: `${requests.length} คำขอ · ${clubs.size === 1 ? request.club : 'หลายชมรม'}`,
    day: item?.day,
    period:
      item &&
      (returnDay === item.day
        ? `${item.start} – ${item.end} น.`
        : `${item.start} น. – ${returnDay} พ.ย. ${item.end} น.`),
    status,
    note: note || undefined,
    searchText:
      `${activity.title} ${activity.id} ${requests.map((entry) => `${entry.id} ${entry.club}`).join(' ')}`.toLowerCase(),
    to: `/member/activities/${activity.id}?tab=${tab}`,
  }
}
