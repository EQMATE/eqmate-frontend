import type { CancelReason } from './handoverTypes'

export type RequestedItem = {
  name: string
  requestedQuantity: number
  /** Instances of this equipment that are currently available. */
  availableQuantity: number
}

/** Review page variant: "All Available" (`1:2813`) or "Check & Approve" (`1:2327`). */
export type ReviewVariant = 'all-available' | 'check-and-approve'

export type PickupToday = {
  /** The waiting handover the row opens. */
  id: string
  borrowerName: string
  /** Approved quantities; the card shows the first item and counts the rest ("+ 2 รายการเพิ่มเติม"). */
  items: Array<{ name: string; quantity: number }>
  /** Appointment time, Thai notation "08.00". */
  time: string
  /** Borrower confirmed the appointment → "นัดแล้ว", else "รอยืนยัน" (MOCK annotation, see mockDashboard). */
  confirmed: boolean
}

export type ReturnToday = {
  /** The loan the row opens. */
  id: string
  borrowerName: string
  /** What is still out (the remainder after a partial return), as on the return list. */
  items: Array<{ name: string; quantity: number }>
  /** Due time, Thai notation "16.00" (mock: records carry no return time). */
  time: string
}

export type DashboardSummary = {
  /** Derived from the request data (= the รออนุมัติ tab and its cross-club subset). */
  pendingApprovalCount: number
  crossClubPendingCount: number
  /** Today's figures, derived from the handover records except `inProgress` (no rule yet). */
  overview: {
    inProgress: number
    pickedUp: number
    returned: number
  }
  pickupsToday: PickupToday[]
  returnsToday: ReturnToday[]
}

/** A requested equipment line on the review page (`1:2407`). */
export type ReviewItem = RequestedItem & {
  id: string
  code: string
  trackingType: 'trackable' | 'pool'
  reservedQuantity: number
  damagedQuantity: number
}

/**
 * `cancelled`: withdrawn before handover, by the borrower (ยกเลิก) or a no-show cancelled by staff
 * (`cancelReason: 'no-show'`, reads ไม่มารับ; U-3).
 */
export type BorrowRequestStatus = 'pending' | 'approved' | 'rejected' | 'cancelled'

export type PolicyRule = {
  specialApproval?: boolean
  /** e.g. "ระยะยืม 3 วัน" */
  label: string
  /** e.g. "สูงสุด 7 วัน" */
  limit: string
}

export type BorrowRequest = {
  id: string
  /** Display code, e.g. "REQ-0142". */
  code: string
  /** ISO date-time "2026-03-09T14:20"; the source of `submittedLabel`. */
  submittedAt: string
  /** e.g. "9/3/2569 14:20" (derived from `submittedAt`). */
  submittedLabel: string
  status: BorrowRequestStatus
  /** ISO date-time of the approve / reject / cancel. */
  decidedAt?: string
  /** Set with `cancelled` when staff cancelled a no-show (reads ไม่มารับ); absent = cancelled by the borrower. */
  cancelReason?: CancelReason
  /** Set with `cancelReason` when the deadline sweep released it, not a staff member (E2b-Q8). */
  autoReleased?: boolean
  /** Stored on approve (item id → quantity), validated against live stock (E-Q2). */
  approvedQuantities?: Record<string, number>
  /** Stored on approve (round E1, AC-E1): the before/after stock per line, never recomputed. */
  approval?: ApprovalRecord
  /** Stored on reject; shown in the request list "ประวัติ". */
  rejection?: RejectPayload
  scope: 'cross-club' | 'in-club'
  urgent: boolean
  borrower: {
    id: string
    name: string
    studentId: string
    clubName: string
    score: { value: number; label: string }
  }
  /** ISO dates; the labels, `durationDays` and `periodLabel` are derived from them. */
  borrowDate: string
  returnDate: string
  borrowDateLabel: string
  returnDateLabel: string
  durationDays: number
  activityName: string
  /** Short borrowing period used in availability notices, e.g. "11–14 มี.ค.". */
  periodLabel: string
  policy: {
    title: string
    rules: PolicyRule[]
    endorser?: { name: string; roleLabel: string; statusLabel: string }
  }
  items: ReviewItem[]
}

export type ApprovePayload = { quantities: Record<string, number> }
export type RejectPayload = { reason: string | null; details: string }

/** Stock of one inventory item as the review page showed it. */
export type StockFigures = { available: number; reserved: number }

/** One request line at approval time (for the Approved screen `1:2992` / `1:3222`). */
export type ApprovalSnapshotLine = {
  /** Request line id. */
  id: string
  code: string
  name: string
  trackingType: 'trackable' | 'pool'
  requested: number
  approved: number
  before: StockFigures
  after: StockFigures
  /**
   * Counts approval does not change, captured with the before/after figures so the Approved screen never
   * reads live stock (AC-E1): units in the item, borrowed, and ชำรุด + ส่งซ่อม (as the review page).
   * Bar segments = approved + before.reserved + borrowed + damaged + after.available = total.
   */
  total: number
  borrowed: number
  damaged: number
}

export type ApprovalRecord = {
  /** The waiting handover the approval created (same id as the request). */
  handoverId: string
  /** ISO date-time. */
  approvedAt: string
  /** Full name of the approving staff (MOCK: the signed-in staff of the mock data). */
  approvedByName: string
  lines: ApprovalSnapshotLine[]
}
