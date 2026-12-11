// MOCK in-memory inventory store (implementation-plan OQ-A): nothing is persisted, a reload restores
// the seed. Every stock write goes through `commit`, so the item, the summary and the movement log
// stay consistent. Reads return copies and writes replace entries, so TanStack Query sees changes.
import { MOCK_TODAY } from '../../services/mockToday'
import { applyCondition, CONDITION_ERRORS, validateInfo } from './condition'
import {
  assetPrefixes,
  codePrefixes,
  INTAKE_ERRORS,
  receivedLabel,
  takenUnitIds,
  validateLot,
  parsePrice,
  type LotInput,
  type UnitRow,
} from './intake'
import { mockEquipment, mockInventorySummary, mockMovements } from './mocks'
import type {
  AssetUnit,
  ConditionChange,
  EquipmentDetail,
  EquipmentInfo,
  InventorySummary,
  Movement,
  PoolLot,
} from './types'
import { formatThaiDate } from '../../utils/date'
import { isOutOfStock } from './utils'

function copyItem(item: EquipmentDetail): EquipmentDetail {
  return {
    ...item,
    units: item.units?.map((unit) => ({ ...unit })),
    lots: item.lots?.map((lot) => ({ ...lot })),
  }
}

function totalsOf(items: EquipmentDetail[]): InventorySummary {
  const sum = (pick: (item: EquipmentDetail) => number) => items.reduce((total, item) => total + pick(item), 0)
  return {
    total: sum((item) => item.totalUnits),
    available: sum((item) => item.availableUnits),
    reservedOrBorrowed: sum((item) => item.reservedUnits + item.borrowedUnits),
    damaged: sum((item) => item.damagedUnits + item.repairUnits),
    outOfStockCount: items.filter(isOutOfStock).length,
  }
}

const seedEquipment = mockEquipment.map(copyItem)
const seedMovements = mockMovements.map((movement) => ({ ...movement }))
const seedTotals = totalsOf(seedEquipment)

/** From the seed, so deleting an item does not lose its category's prefix. */
export const CODE_PREFIXES = codePrefixes(seedEquipment)
export const ASSET_PREFIXES = assetPrefixes(seedEquipment)

/** Restores the seed (tests). */
export function resetInventoryStore(): void {
  mockEquipment.splice(0, mockEquipment.length, ...seedEquipment.map(copyItem))
  mockMovements.splice(0, mockMovements.length, ...seedMovements.map((movement) => ({ ...movement })))
}

/** The Figma stat-card numbers (`1:2175`) moved by whatever changed since the seed. */
export function getSummary(): InventorySummary {
  const now = totalsOf(mockEquipment)
  const moved = (key: keyof InventorySummary) => mockInventorySummary[key] + now[key] - seedTotals[key]
  return {
    total: moved('total'),
    available: moved('available'),
    reservedOrBorrowed: moved('reservedOrBorrowed'),
    damaged: moved('damaged'),
    outOfStockCount: moved('outOfStockCount'),
  }
}

export function listEquipment(): EquipmentDetail[] {
  return mockEquipment.map(copyItem)
}

export function getEquipment(id: string): EquipmentDetail | null {
  const item = mockEquipment.find((entry) => entry.id === id)
  return item ? copyItem(item) : null
}

/** Newest date first; within a date the latest recorded entry first. */
export function listMovements(): Movement[] {
  return mockMovements
    .map((movement) => ({ ...movement }))
    .reverse()
    .sort((a, b) => b.date.localeCompare(a.date))
}

export type NewMovement = Omit<Movement, 'id' | 'date' | 'time' | 'itemId'>

function timeOf(now: Date) {
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
}

function record(itemId: string, movement: NewMovement, now: Date) {
  mockMovements.push({
    ...movement,
    id: `mv-${mockMovements.length + 1}`,
    itemId,
    date: MOCK_TODAY,
    time: timeOf(now),
  })
}

/** The write path of an existing item: replaces it and records its movement (if any). */
export function commit(next: EquipmentDetail, movement?: NewMovement, now = new Date()): EquipmentDetail {
  const index = mockEquipment.findIndex((entry) => entry.id === next.id)
  if (index === -1) throw new Error('ไม่พบอุปกรณ์นี้ อาจถูกลบไปแล้ว')
  mockEquipment[index] = copyItem(next)
  if (movement) record(next.id, movement, now)
  return copyItem(next)
}

/** The write path of a new item: appends it and records its first movement. */
function insert(item: EquipmentDetail, movement: NewMovement, now = new Date()): EquipmentDetail {
  mockEquipment.push(copyItem(item))
  record(item.id, movement, now)
  return copyItem(item)
}

function toUnits(ids: string[], rows: UnitRow[], label: string): AssetUnit[] {
  return ids.map((id, index) => {
    const damaged = rows[index]?.condition === 'damaged'
    return {
      id,
      status: damaged ? 'damaged' : 'available',
      receivedLabel: label,
      note: damaged ? 'ยังไม่ทราบ' : undefined,
      serialNumber: rows[index]?.serial.trim() || undefined,
    }
  })
}

const damagedCount = (units: AssetUnit[]) => units.filter((unit) => unit.status === 'damaged').length

function assertFreeIds(ids: string[]) {
  const taken = takenUnitIds(ids, mockEquipment)
  if (ids.length === 0 || taken.length > 0 || new Set(ids).size !== ids.length) {
    throw new Error(`${INTAKE_ERRORS.taken}: ${taken.join(', ')}`)
  }
}

function lotDetail(before: number, quantity: number, unitPrice: number | null, note?: string) {
  return [
    `ทั้งหมด ${before}→${before + quantity}`,
    unitPrice === null ? null : `${unitPrice.toLocaleString('th-TH')} บาท`,
    note,
  ]
    .filter(Boolean)
    .join(' · ')
}

function assertLot(lot: LotInput, existing: PoolLot[]) {
  const errors = validateLot(lot, existing)
  const invalid = errors.lotName ?? errors.price ?? errors.date
  if (invalid) throw new Error(invalid)
  if (!Number.isInteger(lot.quantity) || lot.quantity < 1) throw new Error('จำนวนต้องอย่างน้อย 1')
}

export type NewEquipment = {
  name: string
  code: string
  category: EquipmentDetail['category']
  source: string
  description: string
  imageUrl?: string
  maxPerRequest: number
  maxDays: number
  clubName: string
  actor: string
} & (
  | { trackingType: 'trackable'; assetPrefix: string; ids: string[]; rows: UnitRow[] }
  | { trackingType: 'pool'; lot: LotInput; damaged: number }
)

/** Validates like a server would, then creates the item. */
export function createEquipment(input: NewEquipment): EquipmentDetail {
  const errors = validateInfo(input, mockEquipment, '')
  const invalid = errors.name ?? errors.code
  if (invalid) throw new Error(invalid)

  const now = new Date()
  const base = {
    // The code is unique, but a deleted item's code can be issued again, so the id is not the code.
    id: `${input.trackingType === 'pool' ? 'pool' : 'trk'}-${input.code.toLowerCase()}-${mockMovements.length + 1}`,
    name: input.name.trim(),
    code: input.code,
    category: input.category,
    imageUrl: input.imageUrl,
    description: input.description.trim(),
    reservedUnits: 0,
    borrowedUnits: 0,
    repairUnits: 0,
    borrowCount: 0,
    // Full timestamp so "เพิ่มล่าสุด" also orders the items created on the same mock day.
    createdAt: `${MOCK_TODAY}T${now.toISOString().slice(11)}`,
    clubName: input.clubName,
    maxPerRequest: input.maxPerRequest,
    maxDays: input.maxDays,
    sourceLabel: input.source,
    addedLabel: formatThaiDate(MOCK_TODAY),
    lendingEnabled: true,
    openIssueCount: 0,
    reservedRequestCount: 0,
  }

  if (input.trackingType === 'trackable') {
    assertFreeIds(input.ids)
    const units = toUnits(input.ids, input.rows, receivedLabel(MOCK_TODAY, input.source))
    const total = units.length
    const damaged = damagedCount(units)
    return insert(
      {
        ...base,
        trackingType: 'trackable',
        unitLabel: 'ชิ้น',
        assetPrefix: input.assetPrefix,
        units,
        quantity: total,
        totalUnits: total,
        availableUnits: total - damaged,
        damagedUnits: damaged,
      },
      {
        type: 'purchase',
        title: 'รับเข้า · อุปกรณ์ใหม่',
        detail: `${input.ids.join(' · ')} · ทั้งหมด 0→${total}`,
        actor: input.actor,
        quantity: total,
        delta: total,
      },
      now,
    )
  }

  const { lot, damaged } = input
  assertLot(lot, [])
  if (damaged < 0 || damaged > lot.quantity) throw new Error('จำนวนชำรุดไม่ถูกต้อง')
  const unitPrice = parsePrice(lot.price)
  return insert(
    {
      ...base,
      trackingType: 'pool',
      unitLabel: 'ตัว',
      conditionLabel: 'ดี',
      quantity: 1,
      totalUnits: lot.quantity,
      availableUnits: lot.quantity - damaged,
      damagedUnits: damaged,
      lots: [
        {
          id: 'lot-1',
          name: lot.name.trim(),
          quantity: lot.quantity,
          receivedLabel: receivedLabel(lot.date, input.source),
          unitPrice,
        },
      ],
    },
    {
      type: 'purchase',
      title: `รับเข้า ${lot.name.trim()}`,
      detail: lotDetail(0, lot.quantity, unitPrice),
      actor: input.actor,
      quantity: lot.quantity,
      delta: lot.quantity,
    },
    now,
  )
}

export type AddUnits = { id: string; ids: string[]; rows: UnitRow[]; actor: string }

/** New pieces of an existing trackable item. */
export function addUnits({ id, ids, rows, actor }: AddUnits): EquipmentDetail {
  const current = getEquipment(id)
  if (!current || current.trackingType !== 'trackable') throw new Error('ไม่พบอุปกรณ์นี้ อาจถูกลบไปแล้ว')
  assertFreeIds(ids)
  const units = toUnits(ids, rows, receivedLabel(MOCK_TODAY, current.sourceLabel))
  const damaged = damagedCount(units)
  const total = current.totalUnits + units.length
  return commit(
    {
      ...current,
      units: [...(current.units ?? []), ...units],
      quantity: total,
      totalUnits: total,
      availableUnits: current.availableUnits + units.length - damaged,
      damagedUnits: current.damagedUnits + damaged,
    },
    {
      type: 'purchase',
      title: `รับเข้า ${units.length} ชิ้น`,
      detail: `${ids.join(' · ')} · ทั้งหมด ${current.totalUnits}→${total}`,
      actor,
      quantity: units.length,
      delta: units.length,
    },
  )
}

export type ReceiveLot = { id: string; lot: LotInput; source: string; note: string; actor: string }

/** Appends a lot to a pool item. Existing lots are never changed. All received units are "ดี". */
export function receiveLot({ id, lot, source, note, actor }: ReceiveLot): EquipmentDetail {
  const current = getEquipment(id)
  if (!current || current.trackingType !== 'pool') throw new Error('ไม่พบอุปกรณ์นี้ อาจถูกลบไปแล้ว')
  const lots = current.lots ?? []
  assertLot(lot, lots)
  const unitPrice = parsePrice(lot.price)
  const remark = note.trim() || undefined
  const next: PoolLot = {
    id: `lot-${lots.length + 1}`,
    name: lot.name.trim(),
    quantity: lot.quantity,
    receivedLabel: receivedLabel(lot.date, source),
    unitPrice,
    note: remark,
  }
  return commit(
    {
      ...current,
      lots: [...lots, next],
      quantity: lots.length + 1,
      totalUnits: current.totalUnits + lot.quantity,
      availableUnits: current.availableUnits + lot.quantity,
    },
    {
      type: 'purchase',
      title: `รับเข้า ${next.name}`,
      detail: lotDetail(current.totalUnits, lot.quantity, unitPrice, remark),
      actor,
      quantity: lot.quantity,
      delta: lot.quantity,
    },
  )
}

export type SaveEquipment = {
  id: string
  info: EquipmentInfo
  change?: ConditionChange
  actor: string
}

/** Validates like a server would, then saves the general info and the optional condition change. */
export function saveEquipment({ id, info, change, actor }: SaveEquipment): EquipmentDetail {
  const current = getEquipment(id)
  if (!current) throw new Error('ไม่พบอุปกรณ์นี้ อาจถูกลบไปแล้ว')

  const errors = validateInfo(info, mockEquipment, id)
  const invalid = errors.name ?? errors.code
  if (invalid) throw new Error(invalid)

  const next: EquipmentDetail = {
    ...current,
    name: info.name.trim(),
    code: info.code.trim(),
    category: info.category,
    description: info.description.trim(),
    lendingEnabled: info.lendingEnabled,
  }
  if (!change) return commit(next)
  if (!change.reason.trim()) throw new Error(CONDITION_ERRORS.reason)
  const result = applyCondition(next, change)
  return commit(result.item, { ...result.movement, actor })
}

/** Returns false when the item does not exist. */
export function removeEquipment(id: string): boolean {
  const index = mockEquipment.findIndex((item) => item.id === id)
  if (index === -1) return false
  mockEquipment.splice(index, 1)
  return true
}
