import { specialApprovalEnabled, requiresSpecialApproval } from '../borrowing/special-approval'
import { isClubMember } from '../clubs/club-directory'
import { currentBookingCapacity, readReservations } from '../borrowing/booking-policy'
import type { Equipment } from './catalog'
import { photographyClub, searchableEquipment } from './catalog'

export type CatalogFilters = {
  scope: 'all' | 'eligible' | 'member' | 'external'
  stock: 'all' | 'ready' | 'unavailable'
  club: string
  category: string
  date: string
  normalOnly: boolean
  includeBlocked: boolean
}

export const emptyFilters: CatalogFilters = {
  scope: 'all',
  stock: 'all',
  club: '',
  category: '',
  date: '',
  normalOnly: false,
  includeBlocked: false,
}

export const equipmentCategories = [
  'กล้องและถ่ายภาพ',
  'เครื่องเสียง',
  'เครื่องมือช่าง',
  'กีฬา',
  'เฟอร์นิเจอร์',
  'อิเล็กทรอนิกส์',
  'หุ่นยนต์',
  'โสตทัศนูปกรณ์',
]
const categoryFilters = new Map([
  ['อุปกรณ์เสริม', 'กล้องและถ่ายภาพ'],
  ['งานประดิษฐ์', 'เครื่องมือช่าง'],
  ['เครื่องมือช่างและนวัตกรรม', 'เครื่องมือช่าง'],
])
export function catalogCategory(item: Equipment) {
  return categoryFilters.get(item.category) ?? item.category
}

export const equipmentOwnerClubs = Array.from(
  new Set(searchableEquipment.map((item) => item.club ?? photographyClub)),
)

export function readCatalogFilters(params: URLSearchParams): CatalogFilters {
  const scope = params.get('scope')
  const stock = params.get('stock')
  const club = params.get('club') ?? ''
  const category = params.get('category') ?? ''
  const date = params.get('date') ?? ''
  return {
    scope: scope === 'eligible' || scope === 'member' || scope === 'external' ? scope : 'all',
    stock: stock === 'ready' || stock === 'unavailable' ? stock : 'all',
    club: equipmentOwnerClubs.includes(club) ? club : '',
    category: equipmentCategories.includes(category) ? category : '',
    date: /^2026-11-(?:0[1-9]|[12][0-9]|30)$/.test(date) ? date : '',
    normalOnly: specialApprovalEnabled && params.get('normalOnly') === '1',
    includeBlocked: params.get('includeBlocked') === '1',
  }
}

export function writeCatalogFilters(params: URLSearchParams, filters: CatalogFilters) {
  for (const [name, value] of Object.entries({
    scope: filters.scope === 'all' ? '' : filters.scope,
    stock: filters.stock === 'all' ? '' : filters.stock,
    club: filters.club,
    category: filters.category,
    date: filters.date,
    normalOnly: specialApprovalEnabled && filters.normalOnly ? '1' : '',
    includeBlocked: filters.includeBlocked ? '1' : '',
  })) {
    if (value) params.set(name, value)
    else params.delete(name)
  }
}

export function catalogAvailableStock(
  item: Equipment,
  date: string,
  reservations = readReservations(),
) {
  return currentBookingCapacity(
    {
      equipmentId: item.id,
      day: date ? Number(date.slice(-2)) : 26,
      start: '09:00',
      end: '15:00',
      quantity: 1,
    },
    undefined,
    false,
    reservations,
  )
}

export function matchesCatalogFilters(
  item: Equipment,
  filters: CatalogFilters,
  scoreRestricted: boolean,
  reservations = readReservations(),
) {
  const club = item.club ?? photographyClub
  const category = catalogCategory(item)
  const membership = isClubMember(club)
  const blocked = !membership && item.permission === 'members-only'
  const availability = catalogAvailableStock(item, filters.date, reservations)
  return (
    (!filters.club || club === filters.club) &&
    (!filters.category || category === filters.category) &&
    (filters.stock !== 'ready' || availability > 0) &&
    (filters.stock !== 'unavailable' || availability === 0) &&
    (filters.scope !== 'eligible' || filters.includeBlocked || (!blocked && !scoreRestricted)) &&
    (filters.scope !== 'member' || membership) &&
    (filters.scope !== 'external' || (!membership && !blocked)) &&
    (!filters.normalOnly || !requiresSpecialApproval(item))
  )
}
