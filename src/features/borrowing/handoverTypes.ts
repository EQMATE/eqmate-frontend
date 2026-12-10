export type HandoverStatus = 'waiting' | 'no-show' | 'completed' | 'cancelled'

/** One trackable instance to hand over, identified by its ID. */
export type HandoverUnit = { id: string; condition: string }

/** One lot of a pool item; `quantity` is how many are taken from it. */
export type HandoverLot = { id: string; receivedLabel: string; remaining: number; quantity: number }

export type HandoverItem = {
  /** Equipment code, e.g. "DC-001". */
  code: string
  name: string
  approvedQuantity: number
} & ({ trackingType: 'trackable'; units: HandoverUnit[] } | { trackingType: 'pool'; lots: HandoverLot[] })

export type Handover = {
  /** Route id. For Dashboard pickups it equals the request id (`req-1`…). */
  id: string
  /** Transaction code, e.g. "TX001". */
  code: string
  receiptCode: string
  status: HandoverStatus
  borrower: { id: string; name: string; studentId: string; clubName: string }
  ownerClubName: string
  requestCode: string
  crossClub: boolean
  activityName: string
  location: string
  /** Thai calendar "d/m/yyyy". */
  borrowDateLabel: string
  returnDateLabel: string
  durationDays: number
  /** Appointment time "09:00". */
  pickupTime: string
  submittedLabel: string
  approvedLabel: string
  approvedByName: string
  /** Requested units; larger than the approved total after a partial approval. */
  requestedTotal: number
  items: HandoverItem[]
  staffName: string
  /** Set once handed over. */
  handedOver?: {
    date: string
    time: string
    receiverTime: string
    /** `null` = a stored photo with no local preview (mock records). */
    photos: (string | null)[]
  }
  /** Set for no-show records. */
  noShow?: {
    remindedAtLabel: string
    deadlineLabel: string
    flaggedAtLabel: string
    overdueLabel: string
  }
}

export type ConfirmHandoverPayload = {
  /** Equipment code → lot id → quantity. */
  lotQuantities: Record<string, Record<string, number>>
  verifiedUnitIds: string[]
  photos: string[]
}
