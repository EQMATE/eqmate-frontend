import { isOutOfStock } from './utils'
import type {
  AvailabilityStatus,
  EquipmentCategory,
  EquipmentItem,
  StockSort,
  TrackingType,
} from './types'

/** Stock list filters; all live in the URL search params (implementation-plan §3.3). */
export type StockFilters = {
  q: string
  status: AvailabilityStatus | null
  type: TrackingType | 'all'
  category: EquipmentCategory | null
  sort: StockSort | null
}

export const DEFAULT_STOCK_FILTERS: StockFilters = {
  q: '',
  status: null,
  type: 'all',
  category: null,
  sort: null,
}

export const STATUS_OPTIONS: Array<{ value: AvailabilityStatus; label: string }> = [
  { value: 'available', label: 'พร้อมใช้' },
  { value: 'reserved', label: 'จองไว้' },
  { value: 'borrowed', label: 'ถูกยืม' },
  { value: 'damaged', label: 'ชำรุด' },
  { value: 'out', label: 'หมด' },
]

/** The "ถูกยืม/จอง" stat card covers both 'reserved' and 'borrowed'. */
export const RESERVED_OR_BORROWED: { value: AvailabilityStatus; label: string } = {
  value: 'reserved-or-borrowed',
  label: 'ถูกยืม/จอง',
}

/** Every status a URL may carry: the sheet options plus the combined stat-card one. */
export const ALL_STATUS_OPTIONS = [...STATUS_OPTIONS, RESERVED_OR_BORROWED]

/** Whether the sheet chip for `option` is highlighted when `status` is applied. */
export function isStatusChipSelected(
  status: AvailabilityStatus | null,
  option: AvailabilityStatus,
): boolean {
  if (status === 'reserved-or-borrowed') return option === 'reserved' || option === 'borrowed'
  return status === option
}

export const TYPE_OPTIONS: Array<{ value: TrackingType | 'all'; label: string }> = [
  { value: 'all', label: 'ทั้งหมด' },
  { value: 'trackable', label: 'Trackable · ID รายชิ้น' },
  { value: 'pool', label: 'Pool · นับจำนวน' },
]

export const CATEGORY_OPTIONS: Array<{ value: EquipmentCategory; label: string }> = [
  { value: 'camera', label: 'กล้อง' },
  { value: 'audio', label: 'เสียง' },
  { value: 'light', label: 'ไฟ' },
  { value: 'furniture', label: 'เฟอร์นิเจอร์' },
  { value: 'other', label: 'อื่น ๆ' },
]

export const SORT_OPTIONS: Array<{ value: StockSort; label: string }> = [
  { value: 'least-available', label: 'ว่างน้อยสุดก่อน' },
  { value: 'most-borrowed', label: 'ยืมบ่อยสุด' },
  { value: 'newest', label: 'เพิ่มล่าสุด' },
  { value: 'name', label: 'ชื่อ ก–ฮ' },
]

function pick<T extends string>(value: string | null, options: Array<{ value: T }>): T | null {
  return options.some((option) => option.value === value) ? (value as T) : null
}

export function parseStockFilters(params: URLSearchParams): StockFilters {
  return {
    q: params.get('q') ?? '',
    status: pick(params.get('status'), ALL_STATUS_OPTIONS),
    type: pick(params.get('type'), TYPE_OPTIONS) ?? 'all',
    category: pick(params.get('category'), CATEGORY_OPTIONS),
    sort: pick(params.get('sort'), SORT_OPTIONS),
  }
}

/** Serialises filters, omitting defaults so the URL stays clean. */
export function toStockSearchParams(filters: StockFilters): URLSearchParams {
  const params = new URLSearchParams()
  if (filters.q) params.set('q', filters.q)
  if (filters.status) params.set('status', filters.status)
  if (filters.type !== 'all') params.set('type', filters.type)
  if (filters.category) params.set('category', filters.category)
  if (filters.sort) params.set('sort', filters.sort)
  return params
}

/** True when any filter-sheet option is applied (switches the page to the filtered-list view `1:5149`). */
export function hasSheetFilters(filters: StockFilters): boolean {
  return (
    filters.status !== null ||
    filters.type !== 'all' ||
    filters.category !== null ||
    filters.sort !== null
  )
}

export function matchesStatus(item: EquipmentItem, status: AvailabilityStatus): boolean {
  switch (status) {
    case 'available':
      return item.availableUnits > 0
    case 'reserved':
      return item.reservedUnits > 0
    case 'borrowed':
      return item.borrowedUnits > 0
    case 'reserved-or-borrowed':
      return item.reservedUnits > 0 || item.borrowedUnits > 0
    case 'damaged':
      // The "ชำรุด" card / filter includes ส่งซ่อม so those items stay findable.
      return item.damagedUnits + item.repairUnits > 0
    case 'out':
      return isOutOfStock(item)
  }
}

const compareBy: Record<StockSort, (a: EquipmentItem, b: EquipmentItem) => number> = {
  'least-available': (a, b) => a.availableUnits - b.availableUnits,
  'most-borrowed': (a, b) => b.borrowCount - a.borrowCount,
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
  name: (a, b) => a.name.localeCompare(b.name, 'th'),
}

export function applyStockFilters(items: EquipmentItem[], filters: StockFilters): EquipmentItem[] {
  const query = filters.q.trim().toLowerCase()
  const result = items.filter(
    (item) =>
      (!query ||
        item.name.toLowerCase().includes(query) ||
        item.code.toLowerCase().includes(query)) &&
      (!filters.status || matchesStatus(item, filters.status)) &&
      (filters.type === 'all' || item.trackingType === filters.type) &&
      (!filters.category || item.category === filters.category),
  )
  return filters.sort ? [...result].sort(compareBy[filters.sort]) : result
}
