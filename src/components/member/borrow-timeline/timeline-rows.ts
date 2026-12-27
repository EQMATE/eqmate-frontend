import { getDueLoans } from '../../../features/borrowing/home-summary'
import {
  approvedQuantity,
  canChangeRequest,
  getActivities,
  getRequestLocation,
} from '../../../features/borrowing/tracking'
import { getEquipment } from '../../../features/equipment/catalog'
import { getReturnHistory, returnSummary } from '../../../features/returns/return-history'

export const groups = {
  requests: ['ทั้งหมด', 'อนุมัติแล้ว', 'รออนุมัติ', 'ปฏิเสธ'],
  current: ['ทั้งหมด', 'ต้องคืน', 'รอ Staff'],
  history: ['ทั้งหมด', 'คืนครบแล้ว', 'คืนล่าช้า', 'มีปัญหา'],
} as const
export const tabs = [
  ['requests', 'คำขอ'],
  ['current', 'กำลังยืม'],
  ['history', 'ประวัติ'],
] as const
export type Tone = 'ready' | 'warning' | 'rejected' | 'pending' | 'due'
export type Tab = keyof typeof groups
type Schedule = { date: string; time: string }
export type TimelineRow = {
  id: string
  title: string
  subtitle: string
  stages: readonly string[]
  status: string
  tone: Tone
  items: { name: string; quantity: number }[]
  pickup?: Schedule
  end: Schedule
  date: string
  detail: string
  location?: string
  action?: { label: string; to: string }
  note?: string
  reason?: string
  cancelTo?: string
  editTo?: string
}
export const dateLocale = 'th-TH'
const timeZone = 'UTC'
const months = Array.from({ length: 12 }, (_, month) =>
  new Intl.DateTimeFormat(dateLocale, { month: 'short', timeZone }).format(Date.UTC(2026, month)),
)
export const bookingDay = (day: number) => `2026-11-${String(day).padStart(2, '0')}`

export function dateLabel(date: string, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat(dateLocale, { ...options, timeZone }).format(new Date(date))
}

export function timelineRows(scenario: string | null): Record<Tab, TimelineRow[]> {
  const activities = getActivities()
  const loans = getDueLoans(activities)
  const history = scenario === 'no-returns' ? [] : getReturnHistory()
  const query = scenario ? `?case=${encodeURIComponent(scenario)}` : ''
  const rows: Record<Tab, TimelineRow[]> = { requests: [], current: [], history: [] }

  for (const activity of activities) {
    for (const request of activity.requests) {
      const first = request.items[0]
      if (!first) continue
      const detail = `/member/borrowings/${request.id}${query}`
      const pickup = { date: bookingDay(first.day), time: first.start }
      const end = {
        date: bookingDay(request.returnDay ?? first.returnDay ?? first.day),
        time: first.end,
      }
      const items = request.items.map((item) => ({
        name: getEquipment(item.equipmentId)?.name ?? item.equipmentId,
        quantity: item.quantity,
      }))
      const base = {
        id: request.id,
        title: activity.title,
        items,
        pickup,
        end,
        detail,
        location: getRequestLocation(request),
        subtitle: `${request.club} · ${items.map((item) => `${item.name} ×${item.quantity}`).join(', ')}`,
      }
      const loan = loans.find((entry) => entry.id === request.id)
      if (loan) {
        rows.current.push({
          ...base,
          date: end.date,
          stages: [loan.pendingInspection ? 'รอ Staff' : 'ต้องคืน'],
          status: loan.pendingInspection ? 'รอ Staff ตรวจรับ' : 'ต้องคืน',
          tone: loan.pendingInspection ? 'warning' : 'due',
          action: { label: loan.pendingInspection ? 'ดูใบคืน' : 'คืนของ', to: loan.returnTo + query },
        })
        continue
      }
      if (request.cancellation) continue
      const pending = request.status === 'รออนุมัติ' || request.status === 'รอพิจารณาการแก้ไข'
      const rejected = request.status === 'ถูกปฏิเสธ'
      const partial = request.status === 'อนุมัติบางส่วน'
      if (!pending && !rejected && !partial && request.status !== 'รอรับอุปกรณ์') continue
      const canChange = canChangeRequest(request)
      rows.requests.push({
        ...base,
        date: pickup.date,
        stages: [pending ? 'รออนุมัติ' : rejected ? 'ปฏิเสธ' : 'อนุมัติแล้ว'],
        status: partial
          ? `อนุมัติ ${approvedQuantity(request)} จาก ${request.items.reduce((sum, item) => sum + item.quantity, 0)} ชิ้น`
          : pending
            ? request.status
            : rejected
              ? 'ปฏิเสธ'
              : 'พร้อมรับ',
        tone: partial ? 'warning' : pending ? 'pending' : rejected ? 'rejected' : 'ready',
        action: rejected
          ? { label: 'เลือกวันใหม่', to: detail }
          : partial
            ? { label: 'ดูอุปกรณ์ที่ได้รับ', to: detail }
            : undefined,
        reason: rejected ? request.rejectionReason : partial ? request.approvalNote : undefined,
        cancelTo:
          pending && canChange
            ? `/member/borrowings/${request.id}/cancel?sheet=1${query.replace('?', '&')}`
            : undefined,
        editTo: pending && canChange ? `/member/borrowings/${request.id}/edit${query}` : undefined,
        note: request.pickupUntil ? `รับของภายใน ${request.pickupUntil} น.` : undefined,
      })
    }
  }

  for (const record of history) {
    const summary = returnSummary(record)
    const [day, month, year, , time] = record.returnedAt.split(' ')
    const date = `${Number(year) - 543}-${String(months.indexOf(month) + 1).padStart(2, '0')}-${day.padStart(2, '0')}`
    if (!Number.isFinite(Date.parse(date))) continue
    const detail = `/member/borrowings/${record.requestId}/return${query}`
    const request = activities
      .flatMap((activity) => activity.requests)
      .find((entry) => entry.id === record.requestId)
    const first = request?.items[0]
    rows.history.push({
      id: record.requestId,
      title: record.title,
      date,
      detail,
      subtitle: `${record.club} · คืน ${summary.returned}/${summary.received} ชิ้น`,
      items: record.items.map((item) => ({ name: item.name, quantity: item.returned })),
      pickup: first ? { date: bookingDay(first.day), time: first.start } : undefined,
      end: { date, time },
      stages: [
        ...(summary.complete ? ['คืนครบแล้ว'] : []),
        ...(record.late ? ['คืนล่าช้า'] : []),
        ...(summary.hasIssue ? ['มีปัญหา'] : []),
      ],
      status: summary.hasIssue
        ? 'รอตรวจสอบปัญหา'
        : record.late
          ? 'คืนล่าช้า'
          : summary.complete
            ? 'คืนครบแล้ว'
            : 'คืนบางส่วน',
      tone: summary.hasIssue
        ? 'warning'
        : record.late
          ? 'rejected'
          : summary.complete
            ? 'ready'
            : 'pending',
      action: { label: summary.hasIssue ? 'ดูผลตรวจ / อุทธรณ์' : 'ใบรับคืน', to: detail },
    })
  }

  rows.requests.sort(
    (a, b) =>
      a.date.localeCompare(b.date) || (a.pickup?.time ?? '').localeCompare(b.pickup?.time ?? ''),
  )
  rows.history.sort((a, b) => b.date.localeCompare(a.date))
  return rows
}

export const calendarKinds = [
  ['requests', 'วันรับของ', 'bg-accent'],
  ['current', 'วันต้องคืน', 'bg-[#f08a24]'],
  ['history', 'คืนแล้ว', 'bg-[#b4bacb]'],
] as const
