export type TrackingType = 'trackable' | 'pool'

export type EquipmentCategory = 'camera' | 'audio' | 'light' | 'furniture' | 'other'

/**
 * Filter statuses from the stock filter sheet (`1:5103`), plus 'reserved-or-borrowed' for the
 * combined "ถูกยืม/จอง" stat card (not a sheet option).
 */
export type AvailabilityStatus =
  | 'available'
  | 'reserved'
  | 'borrowed'
  | 'reserved-or-borrowed'
  | 'damaged'
  | 'out'

export type StockSort = 'least-available' | 'most-borrowed' | 'newest' | 'name'

export type EquipmentItem = {
  id: string
  name: string
  code: string
  trackingType: TrackingType
  category: EquipmentCategory
  imageUrl?: string
  /** Trackable: number of pieces; pool: number of lots. */
  quantity: number
  totalUnits: number
  availableUnits: number
  reservedUnits: number
  borrowedUnits: number
  damagedUnits: number
  /** Shown when nothing is available, e.g. "16 มี.ค." */
  nextAvailableLabel?: string
  borrowCount: number
  /** ISO date the item was added. */
  createdAt: string
}

export type InventorySummary = {
  total: number
  available: number
  reservedOrBorrowed: number
  damaged: number
  outOfStockCount: number
}

/** A received lot of a pool item (`1:5319`). */
export type PoolLot = {
  id: string
  name: string
  quantity: number
  /** e.g. "รับ 5 ส.ค. 2568 · งบสโมสร" */
  receivedLabel: string
  /** Lot price in baht, shown as "280 บาท" (the Figma "280 ตัว" is a design typo); null → "ไม่มีราคา". */
  unitPrice: number | null
}

/** Fields shown on the pool / trackable detail tickets (`1:5243`, `1:5423`). */
export type EquipmentDetail = EquipmentItem & {
  clubName: string
  /** Unit word for quantities: "ชิ้น" (trackable) or "ตัว" (pool). */
  unitLabel: string
  maxPerRequest: number
  maxDays: number
  sourceLabel: string
  addedLabel: string
  /** Trackable only, e.g. "CAM-". */
  assetPrefix?: string
  /** Pool only, e.g. "ดี". */
  conditionLabel?: string
  /** Pool only. */
  lots?: PoolLot[]
  /** Delete-dialog checks (`1:5675`). */
  openIssueCount: number
  reservedRequestCount: number
}
