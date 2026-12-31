/**
 * Borrower profile (implementation-plan §2.16), pure: one borrower's records split into the sections of
 * the ประวัติ and คืนช้า/ปัญหา tabs, plus the four counters. Built from the request-list records, so the
 * profile always agrees with the lists.
 */
import { isNoShow, pickupWindowEnd } from '../../services/pickupRule'
import { daysBetween, formatNumericDate, formatNumericDateTime } from '../../utils/date'
import { HANDOVER_LIST } from './handover'
import { historyDateText } from './handoverHistory'
import type { ReturnCondition } from './handoverTypes'
import { REQUEST_LIST } from './requestFilters'
import { daysPastDue, dueLabel, type HistoryStatus, type RequestListItem } from './requestList'
import { CONDITION_LABEL, returnDetailPath, returnDonePath, tallyOfLine } from './returns'

export type BorrowerTab = 'history' | 'issues' | 'score'

export const BORROWER_TABS: Array<{ value: BorrowerTab; label: string }> = [
  { value: 'history', label: 'ประวัติ' },
  { value: 'issues', label: 'ปัญหา' },
  { value: 'score', label: 'คะแนน' },
]

/** An unknown or missing `?tab=` reads as ประวัติ. */
export function parseBorrowerTab(value: string | null): BorrowerTab {
  return value === 'issues' || value === 'score' ? value : 'history'
}

export function borrowerProfilePath(id: string, tab: BorrowerTab): string {
  return `/staff/borrowers/${id}${tab === 'history' ? '' : `?tab=${tab}`}`
}

export type RecordBadgeTone = 'brand' | 'neutral' | 'overdue' | 'warning' | 'danger'

/** One row of a section: everything it shows and where it leads. */
export type BorrowerRecord = {
  key: string
  to: string
  name: string
  quantity: number
  /** Further item lines of the record ("+N รายการ"). */
  more: number
  code: string
  dateText: string
  /** The date text is a warning (missed pickup in its grace period). */
  dateDanger?: boolean
  /** Overdue loan: tinted row. */
  overdue?: boolean
  badge: { status: HistoryStatus } | { label: string; tone: RecordBadgeTone }
  /** Third line: the reject reason or the return visit's note. */
  remark?: string
}

export type BorrowerProfile = {
  counters: { total: number; open: number; late: number; noShow: number }
  /** Closed loans, and how many of them came back on time. */
  closed: number
  onTime: number
  loans: BorrowerRecord[]
  upcoming: BorrowerRecord[]
  history: BorrowerRecord[]
  late: BorrowerRecord[]
  damaged: BorrowerRecord[]
  noShows: BorrowerRecord[]
}

/** The existing page that shows a record. A released no-show keeps its handover page, whatever its code. */
export function recordPath(item: RequestListItem, now: string): string {
  const { handover } = item
  if (!handover) return `${REQUEST_LIST}/${item.id}`
  if (item.bucket === 'loans') return returnDetailPath(item.id)
  if (handover.status === 'returned') return returnDonePath(item.id)
  return isNoShow(handover, now) ? `${HANDOVER_LIST}/${item.id}/no-show` : `${HANDOVER_LIST}/${item.id}`
}

function toRecord(
  item: RequestListItem,
  now: string,
  extra: Pick<BorrowerRecord, 'dateText' | 'badge'> & Partial<BorrowerRecord>,
): BorrowerRecord {
  const [first] = item.items
  return {
    key: item.id,
    to: recordPath(item, now),
    name: first?.name ?? '-',
    quantity: first?.quantity ?? 0,
    more: Math.max(0, item.items.length - 1),
    code: item.code,
    ...extra,
  }
}

function dueBadge(item: RequestListItem, today: string): Pick<BorrowerRecord, 'badge' | 'overdue'> {
  const due = dueLabel(item, today)
  return { badge: { label: due.text, tone: due.overdue ? 'overdue' : 'brand' }, overdue: due.overdue }
}

function loanRecord(item: RequestListItem, now: string): BorrowerRecord {
  return toRecord(item, now, {
    dateText: `ครบกำหนด ${formatNumericDate(item.returnDate)}`,
    ...dueBadge(item, now.slice(0, 10)),
  })
}

/** คำขอและนัดรับ: a missed pickup in its grace period stays รอส่งมอบ; it is not a ไม่มารับ yet. */
function upcomingRecord(item: RequestListItem, now: string): BorrowerRecord {
  const { handover } = item
  if (item.bucket === 'pending' || !handover) {
    return toRecord(item, now, {
      dateText: `ยืม ${formatNumericDate(item.borrowDate)}`,
      badge: { label: item.bucket === 'pending' ? 'รออนุมัติ' : 'รอส่งมอบ', tone: 'neutral' },
    })
  }
  const missed = isNoShow(handover, now)
  return toRecord(item, now, {
    dateText: missed
      ? `เลยเวลารับ ${formatNumericDateTime(pickupWindowEnd(item.borrowDate))}`
      : `รับ ${formatNumericDate(item.borrowDate)} ${handover.pickupTime}`,
    dateDanger: missed,
    badge: { label: 'รอส่งมอบ', tone: 'neutral' },
  })
}

/** The day of the history event: `historyDate` mixes dates and date-times. */
const eventDay = (item: RequestListItem) => (item.historyDate ?? item.borrowDate).slice(0, 10)

function historyRecord(item: RequestListItem, now: string): BorrowerRecord {
  const rejected = item.historyStatus === 'rejected'
  return toRecord(item, now, {
    dateText: item.handover
      ? historyDateText(item.handover)
      : `${rejected ? 'ปฏิเสธเมื่อ' : 'ยกเลิกเมื่อ'} ${formatNumericDate(eventDay(item))}`,
    badge: { status: item.historyStatus ?? 'returned' },
    ...(rejected && item.reason && { remark: `เหตุผล: ${item.reason}` }),
  })
}

function overdueRecord(item: RequestListItem, now: string): BorrowerRecord {
  return toRecord(item, now, {
    dateText: `กำหนด ${formatNumericDate(item.returnDate)} · ยังไม่คืน`,
    ...dueBadge(item, now.slice(0, 10)),
  })
}

function lateReturnRecord(item: RequestListItem, now: string): BorrowerRecord {
  const returned = eventDay(item)
  return toRecord(item, now, {
    dateText: `กำหนด ${formatNumericDate(item.returnDate)} · คืนจริง ${formatNumericDate(returned)}`,
    badge: { label: `ช้า ${daysBetween(item.returnDate, returned)} วัน`, tone: 'warning' },
  })
}

/** หมด is not an issue. */
const ISSUE_CONDITIONS: Array<{ condition: ReturnCondition; tone: RecordBadgeTone }> = [
  { condition: 'damaged', tone: 'warning' },
  { condition: 'lost', tone: 'danger' },
]

/** One row per return visit, item and condition; the visit supplies the date and the note. Newest first. */
function damagedRecords(items: RequestListItem[], now: string): BorrowerRecord[] {
  return items
    .flatMap((item) =>
      (item.handover?.returns ?? []).flatMap((batch, visit) =>
        item.handover!.items.flatMap((line) => {
          const tally = tallyOfLine([batch], line.code)
          return ISSUE_CONDITIONS.filter(({ condition }) => tally[condition] > 0).map(({ condition, tone }) => ({
            date: batch.date,
            visit,
            record: toRecord(item, now, {
              key: `${item.id}|${visit}|${line.code}|${condition}`,
              name: line.name,
              quantity: tally[condition],
              more: 0,
              dateText: formatNumericDate(batch.date),
              badge: { label: CONDITION_LABEL[condition], tone },
              ...(batch.note && { remark: `หมายเหตุ: ${batch.note}` }),
            }),
          }))
        }),
      ),
    )
    .sort((a, b) => b.date.localeCompare(a.date) || b.record.code.localeCompare(a.record.code) || b.visit - a.visit)
    .map(({ record }) => record)
}

/** Every section and counter of one borrower. `now` is a local date-time (mock now). */
export function buildBorrowerProfile(items: RequestListItem[], borrowerId: string, now: string): BorrowerProfile {
  // MOCK boundary (BP-3): only loans of the staff's own club may be shown. Every mock record belongs to that
  // club and a request carries no owner club, so there is nothing to filter by yet; the API must scope this.
  const own = items.filter((item) => item.borrower.id === borrowerId)
  const today = now.slice(0, 10)

  const loans = own
    .filter((item) => item.bucket === 'loans')
    .sort((a, b) => a.returnDate.localeCompare(b.returnDate) || a.code.localeCompare(b.code))
  // "REQ" sorts before "TX", as specified for equal dates.
  const upcoming = own
    .filter((item) => item.bucket === 'pending' || item.bucket === 'handover')
    .sort((a, b) => a.borrowDate.localeCompare(b.borrowDate) || a.code.localeCompare(b.code))
  const history = own
    .filter((item) => item.bucket === 'history')
    .sort((a, b) => eventDay(b).localeCompare(eventDay(a)) || b.code.localeCompare(a.code))

  const closed = history.filter((item) => item.handover?.status === 'returned')
  const overdue = loans.filter((item) => daysPastDue(item, today) > 0)
  // `late`, not `historyStatus`: เสร็จสิ้น hides lateness.
  const lateReturns = closed.filter((item) => item.late)
  const noShows = history.filter((item) => item.historyStatus === 'no-show')

  return {
    counters: {
      total: loans.length + closed.length,
      open: loans.length,
      late: overdue.length + lateReturns.length,
      noShow: noShows.length,
    },
    closed: closed.length,
    onTime: closed.length - lateReturns.length,
    loans: loans.map((item) => loanRecord(item, now)),
    upcoming: upcoming.map((item) => upcomingRecord(item, now)),
    history: history.map((item) => historyRecord(item, now)),
    late: [
      ...overdue.map((item) => overdueRecord(item, now)),
      ...lateReturns.map((item) => lateReturnRecord(item, now)),
    ],
    damaged: damagedRecords(own, now),
    noShows: noShows.map((item) => historyRecord(item, now)),
  }
}
