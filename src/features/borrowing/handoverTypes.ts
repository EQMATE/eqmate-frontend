/**
 * waiting → completed (handed over = an active loan) → returned (closed: every quantity accounted for,
 * see `Handover.returned.outcome`); waiting → cancelled (no-show, automatic or manual). There is no stored
 * no-show status: a waiting record past its pickup window reads ไม่มารับ (services/pickupRule.ts).
 */
export type HandoverStatus = 'waiting' | 'completed' | 'cancelled' | 'returned'

/** Origin of a cancel (U-3): absent = cancelled by the borrower (ยกเลิก); `no-show` = released as a no-show (ไม่มารับ). */
export type CancelReason = 'no-show'

/** One trackable instance to hand over, identified by its ID. */
export type HandoverUnit = { id: string; condition: string }

/**
 * One lot of a pool item; `quantity` is how many are taken from it. `id` is the inventory lot id of
 * that item (the source lot, E-Q7; look it up by item + lot id); `name` is its display name, e.g. "Lot A-2568".
 * `remaining` is live, never stored: the read path of a waiting handover sets it to what this handover may
 * take from the lot (services/staffWorkflow.ts `withPickupLots`).
 */
export type HandoverLot = {
  id: string
  name: string
  receivedLabel: string
  quantity: number
  remaining?: number
}

export type HandoverItem = {
  /** Equipment code, e.g. "DC-001". */
  code: string
  name: string
  approvedQuantity: number
} & (
  | { trackingType: 'trackable'; units: HandoverUnit[] }
  | { trackingType: 'pool'; lots: HandoverLot[] }
)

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
  /** ISO dates; the labels below are derived from them. `returnDate` is the due date. */
  borrowDate: string
  returnDate: string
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
  /** ISO date the no-show was cancelled (status `cancelled`). */
  cancelledAt?: string
  /**
   * Why the record was cancelled (status `cancelled`). `no-show`: never picked up (released
   * automatically at the deadline, or earlier by staff); it reads ไม่มารับ, not ยกเลิก (U-3).
   */
  cancelReason?: CancelReason
  /** Set when the deadline sweep released the record (no staff action): it reads AUTO_RELEASE_TEXT (E2b-Q8). */
  autoReleased?: boolean
  /** Return batches in visit order (round E1; partial and multi-visit returns, `1:1472`). */
  returns?: ReturnBatch[]
  /**
   * Set when every borrowed quantity is accounted for (status `returned`). `date` is the actual return
   * date; late = `date` after `returnDate` (label only, E-Q4). `outcome`: `returned` (คืนแล้ว) when all
   * came back ปกติ or ชำรุด, `completed` (เสร็จสิ้น) when any was สูญหาย or หมด.
   */
  returned?: { date: string; outcome: ReturnOutcome }
  /** When the borrower was reminded to collect, if a reminder was recorded (MOCK seeds only). */
  remindedAtLabel?: string
}

export type ConfirmHandoverPayload = {
  /** Equipment code → lot id → quantity. */
  lotQuantities: Record<string, Record<string, number>>
  verifiedUnitIds: string[]
  photos: string[]
}

/** ปกติ / ชำรุด / สูญหาย / หมด. `used-up` (หมด) is Pool only. */
export type ReturnCondition = 'normal' | 'damaged' | 'lost' | 'used-up'

export type ReturnOutcome = 'returned' | 'completed'

/** One trackable unit of a return visit. */
export type UnitReturn = { code: string; unitId: string; condition: ReturnCondition }

/** One source lot of a pool item in a return visit, split per condition (each ≥ 0). */
export type LotReturn = {
  code: string
  lotId: string
  quantities: Partial<Record<ReturnCondition, number>>
}

/**
 * One return visit: what was recorded, and when (`date` = the actual return date). `note` and `photos`
 * are the visit's หมายเหตุ and ถ่ายภาพประกอบ (`1:1611`); photos are local object URLs (MOCK, nothing uploaded).
 */
export type ReturnBatch = {
  date: string
  time: string
  units: UnitReturn[]
  lots: LotReturn[]
  note?: string
  photos?: string[]
}
