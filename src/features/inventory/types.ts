export type TrackingType = 'trackable' | 'pool'

export type EquipmentCategory = 'camera' | 'audio' | 'light' | 'furniture' | 'other'

/** Filter statuses from the stock filter sheet (`1:5103`). */
export type AvailabilityStatus = 'available' | 'reserved' | 'borrowed' | 'damaged' | 'out'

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
