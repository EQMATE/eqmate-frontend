export type RequestedItem = {
  name: string
  requestedQuantity: number
  /** Instances of this equipment that are currently available. */
  availableQuantity: number
}

/** Review page variant: "All Available" (`1:2813`) or "Check & Approve" (`1:2327`). */
export type ReviewVariant = 'all-available' | 'check-and-approve'

export type PickupToday = {
  id: string
  requestId: string
  borrowerName: string
  /** The card shows the first item and counts the rest ("+ 2 รายการเพิ่มเติม"). */
  items: RequestedItem[]
  /** Appointment time, Thai notation "08.00". */
  time: string
  /** Borrower confirmed the appointment → "นัดแล้ว" chip. */
  confirmed: boolean
  /** Shown when not confirmed, e.g. "1 ชั่วโมง". */
  dueInLabel?: string
}

export type ReturnToday = {
  id: string
  borrowerName: string
  time: string
}

export type DashboardSummary = {
  /** Derived from the request data (= the รออนุมัติ tab and its cross-club subset). */
  pendingApprovalCount: number
  crossClubPendingCount: number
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

/** `cancelled`: withdrawn before handover (by the borrower, or a no-show cancelled by staff). */
export type BorrowRequestStatus = 'pending' | 'approved' | 'rejected' | 'cancelled'

export type PolicyRule = {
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
  /** MOCK: stored on approve (item id → quantity). Validation against stock is round E. */
  approvedQuantities?: Record<string, number>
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
