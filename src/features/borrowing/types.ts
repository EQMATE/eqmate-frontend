export type PickupToday = {
  id: string
  borrowerName: string
  itemName: string
  quantity: number
  /** Number of further items in the same request ("+ 2 รายการเพิ่มเติม"). */
  extraItemCount: number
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
