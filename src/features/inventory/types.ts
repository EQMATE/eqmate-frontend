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
  /** ชำรุด only; units sent for repair are counted in `repairUnits`. */
  damagedUnits: number
  /** ส่งซ่อม. total = available + reserved + borrowed + damaged + repair. */
  repairUnits: number
  /** Shown when nothing is available, e.g. "16 มี.ค."; derived on read from the borrowing records. */
  nextAvailableLabel?: string
  borrowCount: number
  /** ISO date the item was added. */
  createdAt: string
}

export type InventorySummary = {
  total: number
  available: number
  reservedOrBorrowed: number
  /** The reserved part of `reservedOrBorrowed` ("จองไว้ N" on the statistics card). */
  reserved: number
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
  /** "หมายเหตุ" of the receive form. */
  note?: string
  /**
   * Current state written by request returns (round E1, E-Q7: a return goes to its source lot).
   * `quantity` stays the amount received; on hand = quantity − lost − usedUp. Absent = 0.
   * Edit-pool condition changes are item-level only and never touch these (Unresolved, plan §2.10).
   */
  damaged?: number
  lost?: number
  /** หมด (Pool only): used up on a loan, never back to stock. */
  usedUp?: number
}

export type UnitStatus = 'available' | 'reserved' | 'borrowed' | 'damaged' | 'repair'

/** One physical piece of a trackable item (`1:5603` stubs). */
export type AssetUnit = {
  id: string
  status: UnitStatus
  /** e.g. "รับ 5 ส.ค. 2568 · งบสโมสร" */
  receivedLabel: string
  /** Return / availability note shown in the status chip, e.g. "ว่าง 14 มี.ค.". */
  note?: string
  /** Optional manufacturer serial number entered in the create wizard. */
  serialNumber?: string
}

/** Condition chosen on the edit screens (`1:5759`). 'good' returns units to พร้อมใช้. */
export type Condition = 'good' | 'damaged' | 'repair' | 'lost'

/** Unit buckets a condition change may take from. */
export type ConditionSource = 'available' | 'damaged' | 'repair'

export type ConditionChange = {
  condition: Condition
  from: ConditionSource
  quantity: number
  reason: string
  /** Trackable only: the unit being changed (quantity is then 1). */
  unitId?: string
}

/** "ข้อมูลทั่วไป" of the edit screens. */
export type EquipmentInfo = {
  name: string
  code: string
  category: EquipmentCategory
  /** Pool only. */
  description: string
  lendingEnabled: boolean
}

/**
 * `reserve` (approve), `release` (no-show cancel) and `used-up` (หมด on a Pool return) are round E1
 * workflow rows; they appear under the ทั้งหมด chip only.
 */
export type MovementType =
  | 'purchase'
  | 'borrow'
  | 'return'
  | 'damage'
  | 'repair'
  | 'disposal'
  | 'lost'
  | 'reserve'
  | 'release'
  | 'used-up'

/** One row of the movement history (`1:6057`). */
export type Movement = {
  id: string
  itemId: string
  type: MovementType
  title: string
  /** Before → after counts as recorded at the time; never replayed to compute stock. */
  detail: string
  actor: string
  /** ISO date, e.g. "2026-03-13". */
  date: string
  /** "HH:mm" */
  time: string
  quantity: number
  /** Signed change shown on the row; 0 = shown as the unsigned quantity. */
  delta: number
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
  /** Trackable only; the source of truth for its counts. */
  units?: AssetUnit[]
  description?: string
  /** "เปิดให้ยืม"; undefined means open. */
  lendingEnabled?: boolean
  /** Pool only, e.g. "ดี". */
  conditionLabel?: string
  /** Pool only. */
  lots?: PoolLot[]
  /** Delete-dialog checks (`1:5675`). */
  openIssueCount: number
  reservedRequestCount: number
}
