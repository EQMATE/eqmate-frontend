import { daysBetween } from '../../utils/date'
import type { CancelReason, Handover } from './handoverTypes'
import { outstandingOf, outstandingOfLine } from './returns'
import type { BorrowRequest } from './types'

/**
 * Where a record lives (implementation-plan §2.10 D-Q3, AC-0.1):
 * - `pending`  → request list รออนุมัติ
 * - `loans`    → request list กำลังยืม (handed over, not yet returned; incl. overdue)
 * - `history`  → request list ประวัติ (rejected, cancelled by the borrower, no-show cancelled by staff, returned)
 * - `handover` → รับของ only (approved, not picked up: waiting, incl. ไม่มารับ in its grace period)
 */
export type RequestBucket = 'pending' | 'loans' | 'history' | 'handover'

export type RequestTab = Exclude<RequestBucket, 'handover'>

/**
 * `cancelled`: by the borrower (ยกเลิก); `no-show`: released because it was never picked up (ไม่มารับ, U-3).
 * A closed loan is `returned` (คืนแล้ว: everything back ปกติ or ชำรุด; `returned-late` when late, เกินกำหนด) or
 * `completed` (เสร็จสิ้น: any quantity สูญหาย or หมด; lateness is kept in `late`).
 */
export type HistoryStatus =
  'rejected' | 'cancelled' | 'no-show' | 'returned' | 'returned-late' | 'completed'

/** One record of the request list: a request without a handover, or a handover (with its request, if any). */
export type RequestListItem = {
  /** Route id of the record (request id or handover id). */
  id: string
  bucket: RequestBucket
  /** Code shown on the card: REQ for requests and cancelled-before-handover, TX for loan-based records. */
  code: string
  /** Every code that finds this record (REQ and TX). */
  codes: string[]
  borrower: { id: string; name: string; studentId: string; clubName: string }
  crossClub: boolean
  urgent: boolean
  /** ISO dates; `returnDate` is the due date (the borrower's expected return date, U-1). */
  borrowDate: string
  returnDate: string
  /** ISO date-time the request was submitted (requests only). */
  submittedAt?: string
  items: Array<{ name: string; quantity: number }>
  totalQuantity: number
  historyStatus?: HistoryStatus
  /**
   * ISO date (or date-time) of the history event (decision, cancellation or actual return); sorts ประวัติ.
   * Not displayed: the card shows the expected `returnDate` (U-1).
   */
  historyDate?: string
  /** Stored reject reason (history, rejected). */
  reason?: string
  /** Closed loans: returned after the expected return date (label only, E-Q4). */
  late?: boolean
  /**
   * Loans after a partial return (round E3): pieces handed over in total. `items` / `totalQuantity` then
   * hold only what is still out.
   */
  borrowedTotal?: number
  /** The underlying request (for the inline reject sheet). */
  request?: BorrowRequest
  handover?: Handover
}

function handoverBucket(status: Handover['status']): RequestBucket {
  switch (status) {
    case 'waiting':
      return 'handover'
    case 'completed':
      return 'loans'
    case 'cancelled':
    case 'returned':
      return 'history'
  }
}

function requestBucket(status: BorrowRequest['status']): RequestBucket {
  switch (status) {
    case 'pending':
      return 'pending'
    // Approved without a handover cannot happen in the seeds; round E creates the handover on approve.
    case 'approved':
      return 'handover'
    case 'rejected':
    case 'cancelled':
      return 'history'
  }
}

/** A cancel reads ไม่มารับ when staff cancelled a no-show, else ยกเลิก (borrower; U-3). */
function cancelStatus(reason: CancelReason | undefined): HistoryStatus {
  return reason === 'no-show' ? 'no-show' : 'cancelled'
}

function fromRequest(request: BorrowRequest): RequestListItem {
  const bucket = requestBucket(request.status)
  const history = request.status === 'rejected' || request.status === 'cancelled'
  return {
    id: request.id,
    bucket,
    code: request.code,
    codes: [request.code],
    borrower: request.borrower,
    crossClub: request.scope === 'cross-club',
    urgent: request.urgent,
    borrowDate: request.borrowDate,
    returnDate: request.returnDate,
    submittedAt: request.submittedAt,
    items: request.items.map((item) => ({ name: item.name, quantity: item.requestedQuantity })),
    totalQuantity: request.items.reduce((sum, item) => sum + item.requestedQuantity, 0),
    ...(history && {
      historyStatus:
        request.status === 'rejected' ? 'rejected' : cancelStatus(request.cancelReason),
      historyDate: request.decidedAt ?? request.submittedAt,
    }),
    ...(request.status === 'rejected' && { reason: rejectReasonText(request) }),
    request,
  }
}

function fromHandover(handover: Handover, request: BorrowRequest | undefined): RequestListItem {
  const bucket = handoverBucket(handover.status)
  const cancelled = handover.status === 'cancelled'
  const closed = handover.status === 'returned'
  const returnedDate = handover.returned?.date
  const late = closed && !!returnedDate && returnedDate > handover.returnDate
  const borrowedTotal = handover.items.reduce((sum, item) => sum + item.approvedQuantity, 0)
  // An active loan shows what is still out (a partial return keeps it in กำลังยืม with the remainder).
  const open =
    handover.status === 'completed' && (handover.returns?.length ?? 0) > 0
      ? outstandingOf(handover)
      : null
  const items = open
    ? handover.items
        .map((item) => ({ name: item.name, quantity: outstandingOfLine(open, item) }))
        .filter((item) => item.quantity > 0)
    : handover.items.map((item) => ({ name: item.name, quantity: item.approvedQuantity }))
  const historyStatus: HistoryStatus | undefined = cancelled
    ? cancelStatus(handover.cancelReason)
    : closed
      ? handover.returned?.outcome === 'completed'
        ? 'completed'
        : late
          ? 'returned-late'
          : 'returned'
      : undefined
  return {
    id: handover.id,
    bucket,
    // A no-show cancel never reached a loan, so it is shown with its request code (D non-blocking decision).
    code: cancelled ? handover.requestCode : handover.code,
    codes: [handover.code, handover.requestCode],
    borrower: handover.borrower,
    crossClub: handover.crossClub,
    urgent: request?.urgent ?? false,
    borrowDate: handover.borrowDate,
    returnDate: handover.returnDate,
    submittedAt: request?.submittedAt,
    items,
    totalQuantity: open ? open.total : borrowedTotal,
    ...(open && { borrowedTotal }),
    ...(historyStatus && {
      historyStatus,
      historyDate: cancelled
        ? (handover.cancelledAt ?? handover.borrowDate)
        : (returnedDate ?? handover.returnDate),
    }),
    ...(closed && { late }),
    request,
    handover,
  }
}

/** The text shown as "เหตุผล": the typed details (a chip fills them), else the chip label. */
export function rejectReasonText(request: BorrowRequest): string | undefined {
  const rejection = request.rejection
  if (!rejection) return undefined
  return rejection.details.trim() || rejection.reason || undefined
}

/**
 * Every request and handover record, exactly once. A request that has a handover (same request code)
 * is represented by the handover, which carries the later state.
 */
export function buildRequestListItems(
  requests: BorrowRequest[],
  handovers: Handover[],
): RequestListItem[] {
  const byCode = new Map(requests.map((request) => [request.code, request]))
  const withHandover = new Set(handovers.map((handover) => handover.requestCode))
  return [
    ...requests.filter((request) => !withHandover.has(request.code)).map(fromRequest),
    ...handovers.map((handover) => fromHandover(handover, byCode.get(handover.requestCode))),
  ]
}

/** Calendar days from the due date to `today`: > 0 overdue, 0 due today, < 0 days left. */
export function daysPastDue(item: Pick<RequestListItem, 'returnDate'>, today: string): number {
  return daysBetween(item.returnDate, today)
}

/** "เหลือ N วัน" / "ครบกำหนดวันนี้" / "เลยกำหนด N วัน" from the due date and mock today (D-Q5). */
export function dueLabel(
  item: Pick<RequestListItem, 'returnDate'>,
  today: string,
): { text: string; overdue: boolean } {
  const days = daysPastDue(item, today)
  if (days > 0) return { text: `เลยกำหนด ${days} วัน`, overdue: true }
  if (days === 0) return { text: 'ครบกำหนดวันนี้', overdue: false }
  return { text: `เหลือ ${-days} วัน`, overdue: false }
}
