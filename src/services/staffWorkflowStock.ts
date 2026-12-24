import { mockHandovers } from '../features/borrowing/handoverMocks'
import type { Handover, HandoverItem, HandoverLot } from '../features/borrowing/handoverTypes'
import { outstandingOf, outstandingOfLine, recordedFromLot } from '../features/borrowing/returns'
import type { BorrowRequest } from '../features/borrowing/types'
import { listEquipment } from '../features/inventory/store'
import type { EquipmentDetail, PoolLot } from '../features/inventory/types'
import { formatThaiDate, THAI_MONTHS } from '../utils/date'
import { HANDOVER_CODE_TO_INVENTORY_ID } from './calendarEvents'
import { MOCK_TODAY } from './mockToday'

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0)

/** Waiting handovers reserve (incl. the no-show grace period, until released); handed-over loans borrow. */
const RESERVING: ReadonlySet<Handover['status']> = new Set(['waiting'])

export function inventoryIdOf(code: string): string | undefined {
  return HANDOVER_CODE_TO_INVENTORY_ID[code]
}

/** Pieces of a lot still in stock: received minus lost and used up. */
export function lotOnHand(lot: PoolLot): number {
  return lot.quantity - (lot.lost ?? 0) - (lot.usedUp ?? 0)
}

type PoolLine = Extract<HandoverItem, { trackingType: 'pool' }>

function poolLinesOf(
  handovers: Handover[],
  itemId: string,
  statuses: (status: Handover['status']) => boolean,
) {
  return handovers
    .filter((handover) => statuses(handover.status))
    .flatMap((handover) =>
      handover.items
        .filter(
          (line): line is PoolLine =>
            line.trackingType === 'pool' && inventoryIdOf(line.code) === itemId,
        )
        .map((line) => ({ handover, line })),
    )
}

export type LotStock = {
  onHand: number
  damaged: number
  reserved: number
  borrowed: number
  free: number
}

/**
 * Stock of one lot (looked up by item + lot id). Reserved and borrowed come from the handover records;
 * `exceptHandoverId` leaves out one record's own reservation (the pickup of that record).
 * Item-level edit changes (ชำรุด / ส่งซ่อม / สูญหาย on edit pool) are not attributed to a lot, so `free`
 * may read higher than the item's available count; approval is validated against the item.
 */
export function lotStock(
  item: EquipmentDetail,
  lot: PoolLot,
  handovers: Handover[],
  exceptHandoverId?: string,
): LotStock {
  const taken = (statuses: (status: Handover['status']) => boolean, outstanding: boolean) =>
    sum(
      poolLinesOf(handovers, item.id, statuses)
        .filter(({ handover }) => handover.id !== exceptHandoverId)
        .flatMap(({ handover, line }) =>
          line.lots
            .filter((entry) => entry.id === lot.id)
            .map(
              (entry) =>
                entry.quantity - (outstanding ? recordedFromLot(handover, line.code, lot.id) : 0),
            ),
        ),
    )
  const onHand = lotOnHand(lot)
  const damaged = lot.damaged ?? 0
  const reserved = taken((status) => RESERVING.has(status), false)
  const borrowed = taken((status) => status === 'completed', true)
  return {
    onHand,
    damaged,
    reserved,
    borrowed,
    free: Math.max(0, onHand - damaged - reserved - borrowed),
  }
}

/** "รับ 5 ส.ค. 2568 · งบสโมสร" (inventory) → "5/8/2568" (the pickup screen's format). */
export function numericLotDate(receivedLabel: string): string {
  const match = /(\d{1,2}) (\S+) (\d{4})/.exec(receivedLabel)
  const month = match ? THAI_MONTHS.indexOf(match[2]) + 1 : 0
  return match && month > 0 ? `${match[1]}/${month}/${match[3]}` : receivedLabel
}

/** "14 มี.ค." */
export const shortThaiDate = (date: string) => formatThaiDate(date).replace(/ \d{4}$/, '')

/**
 * A pending request with the live stock of every line (E0-Q1): available, reserved and ชำรุด + ส่งซ่อม
 * from inventory instead of the seeded snapshot. Decided requests are returned unchanged.
 */
export function withLiveStock(request: BorrowRequest, items: EquipmentDetail[]): BorrowRequest {
  if (request.status !== 'pending') return request
  return {
    ...request,
    items: request.items.map((line) => {
      const item = items.find((entry) => entry.id === inventoryIdOf(line.code))
      return item
        ? {
            ...line,
            availableQuantity: item.availableUnits,
            reservedQuantity: item.reservedUnits,
            damagedQuantity: item.damagedUnits + item.repairUnits,
          }
        : line
    }),
  }
}

/**
 * A waiting handover with the live lots of each pool line, read from the inventory store (so a lot
 * received with "+ รับของเพิ่ม" appears at pickup): every lot of the item, `quantity` = this record's
 * reservation on it, `remaining` = what this record may take from it. Other records are unchanged.
 */
export function withPickupLots(
  handover: Handover,
  items: EquipmentDetail[],
  handovers: Handover[],
): Handover {
  if (handover.status !== 'waiting') return handover
  return {
    ...handover,
    items: handover.items.map((line): HandoverItem => {
      const item = items.find((entry) => entry.id === inventoryIdOf(line.code))
      if (line.trackingType !== 'pool' || !item?.lots) return line
      const own = (lotId: string) =>
        sum(line.lots.filter((lot) => lot.id === lotId).map((lot) => lot.quantity))
      return {
        ...line,
        lots: item.lots.map((lot): HandoverLot => ({
          id: lot.id,
          name: lot.name,
          receivedLabel: numericLotDate(lot.receivedLabel),
          quantity: own(lot.id),
          remaining: lotStock(item, lot, handovers, handover.id).free,
        })),
      }
    }),
  }
}

/**
 * An item with nothing available shows when it is next expected back: the earliest expected return date,
 * not yet passed, among the records that reserve or still borrow it. Derived on every read; no label when
 * no record says (all overdue, or held outside a record).
 */
export function withNextAvailable(
  item: EquipmentDetail,
  handovers: Handover[],
  today: string = MOCK_TODAY,
): EquipmentDetail {
  const holds = (handover: Handover) =>
    handover.items.some((line) => {
      if (inventoryIdOf(line.code) !== item.id) return false
      if (RESERVING.has(handover.status)) return line.approvedQuantity > 0
      return handover.status === 'completed' && outstandingOfLine(outstandingOf(handover), line) > 0
    })
  const [next] =
    item.availableUnits > 0
      ? []
      : handovers
          .filter((handover) => handover.returnDate >= today && holds(handover))
          .map((handover) => handover.returnDate)
          .sort()
  return { ...item, nextAvailableLabel: next && shortThaiDate(next) }
}

/** A just-saved item as the stock screens read it (for the mutation caches). */
export const decorateItem = (item: EquipmentDetail) => withNextAvailable(item, mockHandovers)

/** MOCK read of the stock screens: every item with its derived `nextAvailableLabel`. */
export function readEquipmentList(): EquipmentDetail[] {
  return listEquipment().map(decorateItem)
}

export function readEquipment(id: string): EquipmentDetail | null {
  return readEquipmentList().find((item) => item.id === id) ?? null
}

// ---------------------------------------------------------------------------------------------------
// Consistency check (tests and E4 regressions)

/**
 * Every place where inventory disagrees with the borrowing records: per item, reserved / borrowed equal
 * the open records, the counts add up to the total, `reservedRequestCount` equals the reserving records;
 * trackable unit statuses equal the record units; pool lots cover the total and their holds.
 * Edit-pool สูญหาย is item-level only (Unresolved), so after it the lot check reports a difference.
 */
export function checkHolds(items: EquipmentDetail[], handovers: Handover[]): string[] {
  const problems: string[] = []
  for (const handover of handovers) {
    for (const line of handover.items) {
      if (!items.some((item) => item.id === inventoryIdOf(line.code)))
        problems.push(`${handover.code}: ${line.code} not in inventory`)
    }
  }
  for (const item of items) {
    const linesOf = (match: (status: Handover['status']) => boolean) =>
      handovers
        .filter((handover) => match(handover.status))
        .flatMap((handover) =>
          handover.items
            .filter((line) => inventoryIdOf(line.code) === item.id)
            .map((line) => ({ handover, line })),
        )
    const reserving = linesOf((status) => RESERVING.has(status))
    const borrowing = linesOf((status) => status === 'completed')
    const out = (handover: Handover, line: HandoverItem) => {
      const open = outstandingOf(handover)
      return line.trackingType === 'trackable'
        ? open.units[line.code].length
        : sum(Object.values(open.lots[line.code]))
    }
    const reserved = sum(reserving.map(({ line }) => line.approvedQuantity))
    const borrowed = sum(borrowing.map(({ handover, line }) => out(handover, line)))
    const tag = item.code
    if (item.reservedUnits !== reserved)
      problems.push(`${tag}: reserved ${item.reservedUnits} ≠ records ${reserved}`)
    if (item.borrowedUnits !== borrowed)
      problems.push(`${tag}: borrowed ${item.borrowedUnits} ≠ records ${borrowed}`)
    const parts =
      item.availableUnits +
      item.reservedUnits +
      item.borrowedUnits +
      item.damagedUnits +
      item.repairUnits
    if (parts !== item.totalUnits)
      problems.push(`${tag}: parts ${parts} ≠ total ${item.totalUnits}`)
    const records = new Set(reserving.map(({ handover }) => handover.id)).size
    if (item.reservedRequestCount !== records)
      problems.push(`${tag}: reservedRequestCount ${item.reservedRequestCount} ≠ ${records}`)
    if (Object.values(item).some((value) => typeof value === 'number' && value < 0))
      problems.push(`${tag}: negative count`)

    if (item.trackingType === 'trackable') {
      const units = item.units ?? []
      const ids = (status: string) =>
        units
          .filter((unit) => unit.status === status)
          .map((unit) => unit.id)
          .sort()
      const reservedIds = reserving
        .flatMap(({ line }) =>
          line.trackingType === 'trackable' ? line.units.map((unit) => unit.id) : [],
        )
        .sort()
      const borrowedIds = borrowing
        .flatMap(({ handover, line }) =>
          line.trackingType === 'trackable' ? outstandingOf(handover).units[line.code] : [],
        )
        .sort()
      if (ids('reserved').join() !== reservedIds.join())
        problems.push(`${tag}: reserved units ${ids('reserved')} ≠ ${reservedIds}`)
      if (ids('borrowed').join() !== borrowedIds.join())
        problems.push(`${tag}: borrowed units ${ids('borrowed')} ≠ ${borrowedIds}`)
      if (units.length !== item.totalUnits)
        problems.push(`${tag}: ${units.length} units ≠ total ${item.totalUnits}`)
      if (ids('available').length !== item.availableUnits)
        problems.push(`${tag}: available units ≠ ${item.availableUnits}`)
      if (ids('damaged').length !== item.damagedUnits)
        problems.push(`${tag}: damaged units ≠ ${item.damagedUnits}`)
    } else {
      const lots = item.lots ?? []
      const onHand = sum(lots.map(lotOnHand))
      if (onHand !== item.totalUnits)
        problems.push(`${tag}: lots on hand ${onHand} ≠ total ${item.totalUnits}`)
      for (const lot of lots) {
        const stock = lotStock(item, lot, handovers)
        if (stock.damaged + stock.reserved + stock.borrowed > stock.onHand)
          problems.push(`${tag} ${lot.id}: holds exceed the lot`)
      }
    }
  }
  return problems
}
