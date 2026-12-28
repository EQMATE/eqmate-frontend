/**
 * MOCK-BACKED staff workflow (round E1, implementation-plan §2.10 E-Q1..E-Q7, AC-0, AC-E1, AC-E2, AC-E5):
 * the one place that moves stock between the borrowing records (requests, handovers) and the inventory
 * store. Lives in services/ because it reads both features, which must not import each other.
 *
 * - approve: reserve stock, store the quantities + a before/after snapshot, create the waiting handover.
 * - handover confirm: reserved → borrowed, the source lot of every pool quantity recorded on the handover.
 * - no-show release: reserved → available. Automatic at the deadline (`planNoShowSweep`, the scheduler
 *   boundary) or earlier by staff during the grace period.
 * - return: per unit / per source lot and condition (ปกติ / ชำรุด / สูญหาย / หมด); partial visits stay
 *   outstanding; the loan closes as คืนแล้ว or เสร็จสิ้น once every quantity is accounted for.
 *
 * Each operation is a pure planner (validates everything and returns the next records, or throws a Thai
 * message) plus an apply step that writes only after the whole plan is valid: inventory through
 * `store.commit` (with movement rows), borrowing records in their in-memory stores. A second call on a
 * record that was already processed is rejected without writing. Counters stay derived from the records:
 * `checkHolds` lists every place where inventory disagrees with them.
 *
 * Pool lot allocation (approve): oldest lot first (inventory lot order = receive order), each lot up to
 * its free stock; staff may change the lots at pickup. Trackables reserve the first available units in
 * unit order.
 */
import { validateHandover } from '../features/borrowing/handover'
import { MOCK_HANDOVER_DEFAULTS, mockHandovers } from '../features/borrowing/handoverMocks'
import type {
  ConfirmHandoverPayload,
  Handover,
  HandoverItem,
  HandoverLot,
  LotReturn,
  ReturnBatch,
  ReturnCondition,
  ReturnOutcome,
  UnitReturn,
} from '../features/borrowing/handoverTypes'
import { mockRequests } from '../features/borrowing/mocks'
import { outstandingOf, recordedFromLot, recordedUnitIds } from '../features/borrowing/returns'
import type { ApprovalSnapshotLine, BorrowRequest, StockFigures } from '../features/borrowing/types'
import { commit, listEquipment, type NewMovement } from '../features/inventory/store'
import type { AssetUnit, EquipmentDetail } from '../features/inventory/types'
import { formatNumericDate, formatNumericDateTime } from '../utils/date'
import { MOCK_NOW, MOCK_NOW_TIME, MOCK_TODAY } from './mockToday'
import {
  APPROVAL_WINDOW_ENDED,
  pickupPhase,
  pickupWindowEnded,
  releaseDeadline,
} from './pickupRule'
import { mockStaffNotifier, type StaffNotifier } from './staffNotifier'
import {
  inventoryIdOf,
  lotStock,
  numericLotDate,
  shortThaiDate,
  withLiveStock,
  withPickupLots,
} from './staffWorkflowStock'

export {
  checkHolds,
  decorateItem,
  inventoryIdOf,
  lotOnHand,
  lotStock,
  numericLotDate,
  readEquipment,
  readEquipmentList,
  withLiveStock,
  withNextAvailable,
  withPickupLots,
  type LotStock,
} from './staffWorkflowStock'

// Pure return-state helpers live with the borrowing feature (the request list reads them too).
export {
  isLateReturn,
  outstandingOf,
  recordedFromLot,
  recordedUnitIds,
  type Outstanding,
} from '../features/borrowing/returns'

/** Query-key root of the inventory feature (= `inventoryKeys.all`), so borrowing hooks can drop its caches. */
export const INVENTORY_QUERY_ROOT = ['inventory'] as const

/** Query-key root of the review-page requests (= borrowing `borrowingKeys.request(id)` without the id). */
export const REQUEST_QUERY_ROOT = ['borrowing', 'requests'] as const

/** MOCK: the signed-in staff written on the movement rows. */
const ACTOR = MOCK_HANDOVER_DEFAULTS.approvedByName

/** Movement actor of the automatic no-show release (no staff member did it). */
const SYSTEM_ACTOR = 'ระบบ'

/** MOCK: the signed-in staff's full name, shown as the approver on the Approved screen (Figma `1:3008`). */
const ACTOR_FULL_NAME = MOCK_HANDOVER_DEFAULTS.staffName

/** MOCK (Unresolved): approve captures no pickup time, so new waiting handovers use this appointment. */
export const DEFAULT_PICKUP_TIME = '09:00'

export const WORKFLOW_ERRORS = {
  requestMissing: 'ไม่พบคำขอนี้',
  requestProcessed: 'คำขอนี้ถูกดำเนินการไปแล้ว',
  handoverMissing: 'ไม่พบรายการส่งมอบนี้',
  processed: 'รายการนี้ถูกดำเนินการไปแล้ว',
  quantity: 'จำนวนไม่ถูกต้อง',
  nothingApproved: 'กรุณาอนุมัติอย่างน้อย 1 ชิ้น',
  expired: 'เลยกำหนดรับแล้ว จึงยังไม่บันทึกรายการนี้',
  windowEnded: APPROVAL_WINDOW_ENDED,
  itemMissing: (code: string) => `ไม่พบอุปกรณ์ ${code} ในคลัง`,
  short: (name: string, available: number, wanted: number) =>
    `${name} ว่างเพียง ${available} ชิ้น อนุมัติ ${wanted} ชิ้นไม่ได้`,
  noLots: (name: string) => `ระบุ lot ของ${name} ไม่ได้ครบตามจำนวน จึงยังไม่บันทึก`,
  lotShort: (lot: string, free: number) => `${lot} มีให้ยืมเพียง ${free} ชิ้น`,
  unitNotReserved: (unitId: string) => `${unitId} ไม่ได้ถูกจองไว้สำหรับรายการนี้`,
  lotMissing: (name: string) => `ไม่พบ lot ต้นทางของ${name} จึงยังไม่บันทึกการคืน`,
  notOnLoan: 'รายการนี้ไม่ได้อยู่ระหว่างการยืม',
  stale: 'มีการบันทึกการคืนรายการนี้ไปแล้ว กรุณาโหลดข้อมูลใหม่',
  emptyReturn: 'กรุณาบันทึกการคืนอย่างน้อย 1 ชิ้น',
  usedUpTrackable: 'หมด ใช้ได้กับอุปกรณ์แบบ Pool เท่านั้น',
  unitNotOut: (unitId: string) => `${unitId} ไม่ได้อยู่ในรายการที่ค้างคืน`,
  overReturn: (lot: string, outstanding: number) => `${lot} ค้างคืน ${outstanding} ชิ้น บันทึกเกินไม่ได้`,
} as const

const POOL_CONDITIONS: ReturnCondition[] = ['normal', 'damaged', 'lost', 'used-up']
const UNIT_CONDITIONS: ReturnCondition[] = ['normal', 'damaged', 'lost']

/** A planned write: the next item and its movement rows, in order. */
export type ItemWrite = { item: EquipmentDetail; movements: NewMovement[] }

const fail = (message: string): never => {
  throw new Error(message)
}

const isCount = (value: unknown): value is number =>
  Number.isInteger(value) && (value as number) >= 0

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0)

function copyItem(item: EquipmentDetail): EquipmentDetail {
  return {
    ...item,
    units: item.units?.map((unit) => ({ ...unit })),
    lots: item.lots?.map((lot) => ({ ...lot })),
  }
}

/** Working copies of the items a plan changes, so a plan never touches the store until it is valid. */
class Workspace {
  private readonly changed = new Map<string, ItemWrite>()
  private readonly items: EquipmentDetail[]

  constructor(items: EquipmentDetail[]) {
    this.items = items
  }

  /** The current (possibly already changed) copy of the item a borrowing code stands for. */
  item(code: string): EquipmentDetail {
    const id = inventoryIdOf(code)
    const write = id ? this.changed.get(id) : undefined
    if (write) return write.item
    const found = this.items.find((entry) => entry.id === id)
    return found ? copyItem(found) : fail(WORKFLOW_ERRORS.itemMissing(code))
  }

  set(item: EquipmentDetail, movement?: NewMovement): void {
    const write = this.changed.get(item.id) ?? { item, movements: [] }
    write.item = item
    if (movement) write.movements.push(movement)
    this.changed.set(item.id, write)
  }

  writes(): ItemWrite[] {
    return [...this.changed.values()]
  }
}

function batchesOf(handover: Handover): ReturnBatch[] {
  return handover.returns ?? []
}

const shortLotName = (name: string) => name.replace(/-\d{4}$/, '')

/** "Lot A 2 · Lot B 3" */
const lotsText = (parts: Array<{ name: string; quantity: number }>) =>
  parts.map((part) => `${shortLotName(part.name)} ${part.quantity}`).join(' · ')

const change = (label: string, before: number, after: number) => `${label} ${before}→${after}`

const join = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(' · ')

/** "ว่าง 14 มี.ค." on a reserved / borrowed unit (as the seeded units). */
const freeAgainNote = (returnDate: string) => `ว่าง ${shortThaiDate(returnDate)}`

const figures = (item: EquipmentDetail): StockFigures => ({
  available: item.availableUnits,
  reserved: item.reservedUnits,
})

/** The counts approval leaves unchanged, stored on the snapshot line (ชำรุด includes ส่งซ่อม, as on the review page). */
const fixedCounts = (item: EquipmentDetail) => ({
  total: item.totalUnits,
  borrowed: item.borrowedUnits,
  damaged: item.damagedUnits + item.repairUnits,
})

// ---------------------------------------------------------------------------------------------------
// Approve (E-Q2, AC-E1)

export type ApprovalPlan = { request: BorrowRequest; handover: Handover; writes: ItemWrite[] }

function nextTxNumber(handovers: Handover[]): number {
  return (
    Math.max(0, ...handovers.map((handover) => Number(/^TX(\d+)$/.exec(handover.code)?.[1] ?? 0))) +
    1
  )
}

/** Oldest lot first, each up to its free stock. Throws when the lots cannot cover the quantity (held). */
function allocateLots(
  item: EquipmentDetail,
  quantity: number,
  handovers: Handover[],
  name: string,
): HandoverLot[] {
  let left = quantity
  const lots: HandoverLot[] = []
  for (const lot of item.lots ?? []) {
    if (left === 0) break
    const taken = Math.min(left, lotStock(item, lot, handovers).free)
    if (taken === 0) continue
    lots.push({
      id: lot.id,
      name: lot.name,
      receivedLabel: numericLotDate(lot.receivedLabel),
      quantity: taken,
    })
    left -= taken
  }
  return left > 0 ? fail(WORKFLOW_ERRORS.noLots(name)) : lots
}

/**
 * Validates the approved quantities against live stock (E-Q2: each ≤ available now; none may exceed,
 * otherwise nothing is written), reserves the stock and builds the waiting handover (same id as the request).
 * `at` is the ISO date-time of the decision.
 */
export function planApproval(
  request: BorrowRequest,
  quantities: Record<string, number>,
  context: { items: EquipmentDetail[]; handovers: Handover[]; at: string },
): ApprovalPlan {
  if (request.status !== 'pending') fail(WORKFLOW_ERRORS.requestProcessed)
  if (
    context.handovers.some(
      (handover) => handover.id === request.id || handover.requestCode === request.code,
    )
  ) {
    fail(WORKFLOW_ERRORS.requestProcessed)
  }
  // E2b-Q7: nothing is reserved for a pickup that can no longer happen (rejecting stays possible).
  if (pickupWindowEnded(request.borrowDate, context.at)) fail(WORKFLOW_ERRORS.windowEnded)
  const lineIds = new Set(request.items.map((line) => line.id))
  if (Object.keys(quantities).some((id) => !lineIds.has(id))) fail(WORKFLOW_ERRORS.quantity)
  const approved = Object.fromEntries(
    request.items.map((line) => [line.id, quantities[line.id] ?? 0]),
  )
  for (const line of request.items) {
    const quantity = approved[line.id]
    if (!isCount(quantity) || quantity > line.requestedQuantity) fail(WORKFLOW_ERRORS.quantity)
  }
  if (sum(Object.values(approved)) === 0) fail(WORKFLOW_ERRORS.nothingApproved)

  const number = nextTxNumber(context.handovers)
  const code = `TX${String(number).padStart(3, '0')}`
  const title = `จอง #${code} · ${request.borrower.name}`
  const work = new Workspace(context.items)
  const snapshot: ApprovalSnapshotLine[] = []
  const handoverItems: HandoverItem[] = []

  for (const line of request.items) {
    const quantity = approved[line.id]
    const base = {
      id: line.id,
      code: line.code,
      name: line.name,
      trackingType: line.trackingType,
      requested: line.requestedQuantity,
      approved: quantity,
    }
    if (quantity === 0) {
      const item = inventoryIdOf(line.code)
        ? context.items.find((entry) => entry.id === inventoryIdOf(line.code))
        : undefined
      const now = item
        ? figures(item)
        : { available: line.availableQuantity, reserved: line.reservedQuantity }
      const counts = item
        ? fixedCounts(item)
        : {
            total: line.availableQuantity + line.reservedQuantity + line.damagedQuantity,
            borrowed: 0,
            damaged: line.damagedQuantity,
          }
      snapshot.push({ ...base, before: now, after: now, ...counts })
      continue
    }
    const item = work.item(line.code)
    if (item.trackingType !== line.trackingType) fail(WORKFLOW_ERRORS.itemMissing(line.code))
    if (quantity > item.availableUnits)
      fail(WORKFLOW_ERRORS.short(line.name, item.availableUnits, quantity))

    const next: EquipmentDetail = {
      ...item,
      availableUnits: item.availableUnits - quantity,
      reservedUnits: item.reservedUnits + quantity,
      reservedRequestCount: item.reservedRequestCount + 1,
    }
    let parts: string
    if (item.trackingType === 'trackable') {
      const ids = (item.units ?? [])
        .filter((unit) => unit.status === 'available')
        .slice(0, quantity)
        .map((unit) => unit.id)
      if (ids.length < quantity) fail(WORKFLOW_ERRORS.short(line.name, ids.length, quantity))
      next.units = item.units!.map((unit) =>
        ids.includes(unit.id)
          ? { ...unit, status: 'reserved', note: freeAgainNote(request.returnDate) }
          : unit,
      )
      parts = ids.join(' · ')
      handoverItems.push({
        code: line.code,
        name: line.name,
        approvedQuantity: quantity,
        trackingType: 'trackable',
        units: ids.map((id) => ({ id, condition: 'สภาพดี' })),
      })
    } else {
      const lots = allocateLots(item, quantity, context.handovers, line.name)
      parts = lotsText(lots)
      handoverItems.push({
        code: line.code,
        name: line.name,
        approvedQuantity: quantity,
        trackingType: 'pool',
        lots,
      })
    }
    work.set(next, {
      type: 'reserve',
      title,
      detail: join(
        parts,
        change('พร้อมใช้', item.availableUnits, next.availableUnits),
        change('จอง', item.reservedUnits, next.reservedUnits),
      ),
      actor: ACTOR,
      quantity,
      delta: -quantity,
    })
    snapshot.push({ ...base, before: figures(item), after: figures(next), ...fixedCounts(item) })
  }

  const [day] = request.borrowDate.split('T')
  const handover: Handover = {
    id: request.id,
    code,
    // Receipt codes follow the seeded "HO-2069MMDD-nn" pattern (deferred labels, handoff §4).
    receiptCode: `HO-2069${day.slice(5, 7)}${day.slice(8, 10)}-${10 + number}`,
    status: 'waiting',
    borrower: {
      id: request.borrower.id,
      name: request.borrower.name,
      studentId: request.borrower.studentId,
      clubName: request.borrower.clubName,
    },
    ownerClubName: MOCK_HANDOVER_DEFAULTS.ownerClubName,
    requestCode: request.code,
    crossClub: request.scope === 'cross-club',
    activityName: request.activityName,
    location: MOCK_HANDOVER_DEFAULTS.location,
    borrowDate: request.borrowDate,
    returnDate: request.returnDate,
    borrowDateLabel: formatNumericDate(request.borrowDate),
    returnDateLabel: formatNumericDate(request.returnDate),
    durationDays: request.durationDays,
    pickupTime: DEFAULT_PICKUP_TIME,
    submittedLabel: request.submittedLabel,
    approvedLabel: formatNumericDateTime(context.at),
    approvedByName: MOCK_HANDOVER_DEFAULTS.approvedByName,
    requestedTotal: sum(request.items.map((line) => line.requestedQuantity)),
    items: handoverItems,
    staffName: MOCK_HANDOVER_DEFAULTS.staffName,
  }

  return {
    request: {
      // The stored lines keep the stock the approval was decided on (E0-Q1), not the seed figures.
      ...withLiveStock(request, context.items),
      status: 'approved',
      decidedAt: context.at,
      approvedQuantities: approved,
      approval: {
        handoverId: handover.id,
        approvedAt: context.at,
        approvedByName: ACTOR_FULL_NAME,
        lines: snapshot,
      },
    },
    handover,
    writes: work.writes(),
  }
}

// ---------------------------------------------------------------------------------------------------
// Handover confirm (AC-E2)

export type HandoverPlan = { handover: Handover; writes: ItemWrite[] }

/** reserved → borrowed for exactly the approved quantities; records the source lot of every pool quantity. */
export function planHandover(
  handover: Handover,
  payload: ConfirmHandoverPayload,
  context: { items: EquipmentDetail[]; handovers: Handover[]; date: string; now: string },
): HandoverPlan {
  if (handover.status !== 'waiting') fail(WORKFLOW_ERRORS.processed)
  // The grace period is still collectible; past the deadline nothing is written, swept or not.
  if (pickupPhase(handover.borrowDate, context.now) === 'expired') fail(WORKFLOW_ERRORS.expired)
  const invalid = validateHandover(handover.items, payload)
  if (invalid) fail(invalid)

  const work = new Workspace(context.items)
  const title = `ส่งมอบ #${handover.code} · ${handover.borrower.name}`
  const items = handover.items.map((line): HandoverItem => {
    const item = work.item(line.code)
    if (item.trackingType !== line.trackingType) fail(WORKFLOW_ERRORS.itemMissing(line.code))
    const quantity = line.approvedQuantity
    if (item.reservedUnits < quantity) fail(WORKFLOW_ERRORS.processed)
    const next: EquipmentDetail = {
      ...item,
      reservedUnits: item.reservedUnits - quantity,
      borrowedUnits: item.borrowedUnits + quantity,
      reservedRequestCount: Math.max(0, item.reservedRequestCount - 1),
      borrowCount: item.borrowCount + 1,
    }
    let parts: string
    let result: HandoverItem
    if (line.trackingType === 'trackable') {
      const ids = line.units.map((unit) => unit.id)
      for (const id of ids) {
        if (item.units?.find((unit) => unit.id === id)?.status !== 'reserved')
          fail(WORKFLOW_ERRORS.unitNotReserved(id))
      }
      next.units = item.units!.map((unit) =>
        ids.includes(unit.id) ? { ...unit, status: 'borrowed' } : unit,
      )
      parts = ids.join(' · ')
      result = line
    } else {
      const chosen = Object.entries(payload.lotQuantities[line.code] ?? {}).filter(
        ([, value]) => value !== 0,
      )
      const lots = chosen.map(([lotId, value]): HandoverLot => {
        const lot =
          item.lots?.find((entry) => entry.id === lotId) ??
          fail(WORKFLOW_ERRORS.lotMissing(line.name))
        if (!isCount(value)) fail(WORKFLOW_ERRORS.quantity)
        const free = lotStock(item, lot, context.handovers, handover.id).free
        if (value > free) fail(WORKFLOW_ERRORS.lotShort(lot.name, free))
        return {
          id: lot.id,
          name: lot.name,
          receivedLabel: numericLotDate(lot.receivedLabel),
          quantity: value,
        }
      })
      parts = lotsText(lots)
      result = { ...line, lots }
    }
    work.set(next, {
      type: 'borrow',
      title,
      detail: join(
        parts,
        change('จอง', item.reservedUnits, next.reservedUnits),
        change('ถูกยืม', item.borrowedUnits, next.borrowedUnits),
      ),
      actor: ACTOR,
      quantity,
      // Approve already took the available count; nothing available changes here.
      delta: 0,
    })
    return result
  })

  return {
    handover: {
      ...handover,
      status: 'completed',
      items,
      handedOver: {
        date: formatNumericDate(context.date),
        time: '10:24:18',
        receiverTime: '10:24:41',
        photos: payload.photos,
      },
    },
    writes: work.writes(),
  }
}

// ---------------------------------------------------------------------------------------------------
// No-show release: manual (staff, grace period) and automatic (deadline passed)

export type CancelPlan = { handover: Handover; request?: BorrowRequest; writes: ItemWrite[] }

/**
 * Releases what the record still has reserved (reserved → available) and marks it ไม่มารับ. A handed-over
 * record is never `waiting`, so handed-over quantities cannot be released.
 */
function planRelease(
  handover: Handover,
  context: {
    items: EquipmentDetail[]
    requests: BorrowRequest[]
    at: string
    actor: string
    auto?: boolean
  },
): CancelPlan {
  const work = new Workspace(context.items)
  const title = `ยกเลิกการจอง #${handover.code} · ไม่มารับ`
  for (const line of handover.items) {
    // A deleted item has nothing left to release.
    if (!context.items.some((entry) => entry.id === inventoryIdOf(line.code))) continue
    const item = work.item(line.code)
    const ids =
      line.trackingType === 'trackable'
        ? line.units
            .map((unit) => unit.id)
            .filter((id) => item.units?.find((unit) => unit.id === id)?.status === 'reserved')
        : []
    const quantity = Math.min(
      line.trackingType === 'trackable' ? ids.length : line.approvedQuantity,
      item.reservedUnits,
    )
    if (quantity === 0) continue
    const next: EquipmentDetail = {
      ...item,
      reservedUnits: item.reservedUnits - quantity,
      availableUnits: item.availableUnits + quantity,
      reservedRequestCount: Math.max(0, item.reservedRequestCount - 1),
    }
    let parts: string
    if (line.trackingType === 'trackable') {
      next.units = item.units!.map((unit) =>
        ids.includes(unit.id) ? { ...unit, status: 'available', note: undefined } : unit,
      )
      parts = ids.join(' · ')
    } else {
      parts = lotsText(line.lots.filter((lot) => lot.quantity > 0))
    }
    work.set(next, {
      type: 'release',
      title,
      detail: join(
        parts,
        change('จอง', item.reservedUnits, next.reservedUnits),
        change('พร้อมใช้', item.availableUnits, next.availableUnits),
      ),
      actor: context.actor,
      quantity,
      delta: quantity,
    })
  }
  const request = context.requests.find((entry) => entry.code === handover.requestCode)
  const released = {
    status: 'cancelled',
    cancelReason: 'no-show',
    ...(context.auto ? { autoReleased: true } : {}),
  } as const
  return {
    handover: { ...handover, ...released, cancelledAt: context.at.slice(0, 10) },
    request: request && { ...request, ...released, decidedAt: context.at },
    writes: work.writes(),
  }
}

/** Staff release a no-show early: only during the grace period. */
export function planNoShowCancel(
  handover: Handover,
  context: { items: EquipmentDetail[]; requests: BorrowRequest[]; at: string },
): CancelPlan {
  if (handover.status !== 'waiting') fail(WORKFLOW_ERRORS.processed)
  const phase = pickupPhase(handover.borrowDate, context.at)
  if (phase !== 'grace')
    fail(phase === 'expired' ? WORKFLOW_ERRORS.expired : WORKFLOW_ERRORS.processed)
  return planRelease(handover, { ...context, actor: ACTOR })
}

/**
 * THE SCHEDULER BOUNDARY (E2-Q1), pure and idempotent: one release plan per waiting record whose deadline
 * has passed at `now`. Applied plans leave the records `cancelled`, so a later run finds nothing. In
 * production a backend scheduler runs this; the mock data layer runs it before its reads.
 */
export function planNoShowSweep(context: {
  handovers: Handover[]
  items: EquipmentDetail[]
  requests: BorrowRequest[]
  now: string
}): CancelPlan[] {
  let items = context.items
  return context.handovers
    .filter(
      (handover) =>
        handover.status === 'waiting' &&
        pickupPhase(handover.borrowDate, context.now) === 'expired',
    )
    .map((handover) => {
      const plan = planRelease(handover, {
        items,
        requests: context.requests,
        at: releaseDeadline(handover.borrowDate),
        actor: SYSTEM_ACTOR,
        auto: true,
      })
      // The next plan starts from the stock this one leaves behind.
      items = items.map(
        (item) => plan.writes.find((write) => write.item.id === item.id)?.item ?? item,
      )
      return plan
    })
}

// ---------------------------------------------------------------------------------------------------
// Return (E-Q4..E-Q7, second-session decisions)

export type ReturnInput = {
  /** Return visits the screen was showing; a mismatch means it was already recorded (double submit). */
  seenBatches: number
  units: UnitReturn[]
  lots: LotReturn[]
  /** Optional หมายเหตุ and photos of this visit (`1:1611`), stored on the batch. */
  note?: string
  photos?: string[]
}

export type ReturnPlan = { handover: Handover; writes: ItemWrite[]; outcome?: ReturnOutcome }

type Tally = Record<ReturnCondition, number>
const emptyTally = (): Tally => ({ normal: 0, damaged: 0, lost: 0, 'used-up': 0 })

/**
 * Records one return visit. ปกติ → available; ชำรุด → damaged (+ row, no issue record, E-Q5); สูญหาย → out
 * of the source lot and the total; หมด (Pool only) → out of the source lot and the total, never back to
 * stock. Unrecorded quantities stay outstanding. Unknown or mismatched source lot → nothing is written.
 * `date` / `time` are the actual return date and time.
 */
export function planReturn(
  handover: Handover,
  input: ReturnInput,
  context: { items: EquipmentDetail[]; date: string; time: string },
): ReturnPlan {
  if (handover.status === 'returned') fail(WORKFLOW_ERRORS.processed)
  if (handover.status !== 'completed') fail(WORKFLOW_ERRORS.notOnLoan)
  if (input.seenBatches !== batchesOf(handover).length) fail(WORKFLOW_ERRORS.stale)

  const done = recordedUnitIds(handover)
  const seenUnits = new Set<string>()
  const seenLots = new Set<string>()
  const units: UnitReturn[] = []
  const lots: LotReturn[] = []

  for (const entry of input.units) {
    const line = handover.items.find((item) => item.code === entry.code)
    if (entry.condition === 'used-up') fail(WORKFLOW_ERRORS.usedUpTrackable)
    if (!UNIT_CONDITIONS.includes(entry.condition)) fail(WORKFLOW_ERRORS.quantity)
    if (
      line?.trackingType !== 'trackable' ||
      !line.units.some((unit) => unit.id === entry.unitId)
    ) {
      fail(WORKFLOW_ERRORS.unitNotOut(entry.unitId))
    }
    if (done.has(entry.unitId) || seenUnits.has(entry.unitId))
      fail(WORKFLOW_ERRORS.unitNotOut(entry.unitId))
    seenUnits.add(entry.unitId)
    units.push({ code: entry.code, unitId: entry.unitId, condition: entry.condition })
  }

  for (const entry of input.lots) {
    const line = handover.items.find((item) => item.code === entry.code)
    const name = line?.name ?? entry.code
    if (line?.trackingType !== 'pool') return fail(WORKFLOW_ERRORS.lotMissing(name))
    const source = line.lots.find((lot) => lot.id === entry.lotId && lot.quantity > 0)
    if (!source) fail(WORKFLOW_ERRORS.lotMissing(name))
    const key = `${entry.code}|${entry.lotId}`
    if (seenLots.has(key)) fail(WORKFLOW_ERRORS.quantity)
    seenLots.add(key)
    const keys = Object.keys(entry.quantities)
    if (keys.some((condition) => !POOL_CONDITIONS.includes(condition as ReturnCondition)))
      fail(WORKFLOW_ERRORS.quantity)
    const quantities = emptyTally()
    for (const condition of POOL_CONDITIONS) {
      const value = entry.quantities[condition] ?? 0
      if (!isCount(value)) fail(WORKFLOW_ERRORS.quantity)
      quantities[condition] = value
    }
    const outstanding = source!.quantity - recordedFromLot(handover, entry.code, entry.lotId)
    if (sum(Object.values(quantities)) > outstanding)
      fail(WORKFLOW_ERRORS.overReturn(source!.name, outstanding))
    if (sum(Object.values(quantities)) > 0)
      lots.push({ code: entry.code, lotId: entry.lotId, quantities })
  }
  if (units.length + lots.length === 0) fail(WORKFLOW_ERRORS.emptyReturn)

  // Apply to working copies, one item at a time (an item may have units / lots in several entries).
  const work = new Workspace(context.items)
  const codes = [
    ...new Set([...units.map((entry) => entry.code), ...lots.map((entry) => entry.code)]),
  ]
  for (const code of codes) {
    const item = work.item(code)
    const line = handover.items.find((entry) => entry.code === code)!
    if (item.trackingType !== line.trackingType) fail(WORKFLOW_ERRORS.itemMissing(code))
    const tally = emptyTally()
    const touched: Record<ReturnCondition, string[]> = {
      normal: [],
      damaged: [],
      lost: [],
      'used-up': [],
    }
    const next: EquipmentDetail = copyItem(item)

    if (item.trackingType === 'trackable') {
      for (const entry of units.filter((unit) => unit.code === code)) {
        const unit = next.units?.find((own) => own.id === entry.unitId)
        if (unit?.status !== 'borrowed') fail(WORKFLOW_ERRORS.unitNotOut(entry.unitId))
        tally[entry.condition] += 1
        touched[entry.condition].push(entry.unitId)
      }
      next.units = (next.units ?? [])
        .filter((unit) => !touched.lost.includes(unit.id))
        .map((unit): AssetUnit => {
          if (touched.normal.includes(unit.id))
            return { ...unit, status: 'available', note: undefined }
          if (touched.damaged.includes(unit.id))
            return { ...unit, status: 'damaged', note: 'ยังไม่ทราบ' }
          return unit
        })
    } else {
      for (const entry of lots.filter((lot) => lot.code === code)) {
        // E-Q7: the source lot of this loan, looked up by item + lot id; unknown → held (no write).
        const lot = next.lots?.find((own) => own.id === entry.lotId)
        if (!lot) fail(WORKFLOW_ERRORS.lotMissing(line.name))
        const name = shortLotName(lot!.name)
        for (const condition of POOL_CONDITIONS) {
          const value = entry.quantities[condition] ?? 0
          if (value === 0) continue
          tally[condition] += value
          touched[condition].push(`${name} ${value}`)
        }
        lot!.damaged = (lot!.damaged ?? 0) + (entry.quantities.damaged ?? 0)
        lot!.lost = (lot!.lost ?? 0) + (entry.quantities.lost ?? 0)
        lot!.usedUp = (lot!.usedUp ?? 0) + (entry.quantities['used-up'] ?? 0)
      }
    }

    const back = sum(Object.values(tally))
    if (item.borrowedUnits < back) fail(WORKFLOW_ERRORS.processed)
    const removed = tally.lost + tally['used-up']
    next.borrowedUnits = item.borrowedUnits - back
    next.availableUnits = item.availableUnits + tally.normal
    next.damagedUnits = item.damagedUnits + tally.damaged
    next.totalUnits = item.totalUnits - removed
    if (item.trackingType === 'trackable') next.quantity = next.totalUnits

    const who = `#${handover.code} · ${handover.borrower.name}`
    const rows: NewMovement[] = []
    const row = (
      condition: ReturnCondition,
      type: NewMovement['type'],
      title: string,
      counts: string,
      delta: number,
    ) => {
      if (tally[condition] === 0) return
      rows.push({
        type,
        title,
        detail: join(touched[condition].join(' · '), counts),
        actor: ACTOR,
        quantity: tally[condition],
        delta,
      })
    }
    const afterLost = item.totalUnits - tally.lost
    row(
      'normal',
      'return',
      `คืน ${who}`,
      change('พร้อมใช้', item.availableUnits, next.availableUnits),
      tally.normal,
    )
    // ชำรุด comes back but is not available: the row shows the unsigned quantity.
    row(
      'damaged',
      'damage',
      `ชำรุด · คืน ${who}`,
      change('ชำรุด', item.damagedUnits, next.damagedUnits),
      0,
    )
    row('lost', 'lost', `สูญหาย · ${who}`, change('ทั้งหมด', item.totalUnits, afterLost), -tally.lost)
    row(
      'used-up',
      'used-up',
      `ใช้หมด · ${who}`,
      change('ทั้งหมด', afterLost, next.totalUnits),
      -tally['used-up'],
    )
    work.set(next)
    for (const movement of rows) work.set(next, movement)
  }

  const note = input.note?.trim()
  const batch: ReturnBatch = {
    date: context.date,
    time: context.time,
    units,
    lots,
    ...(note ? { note } : {}),
    ...(input.photos?.length ? { photos: [...input.photos] } : {}),
  }
  const recorded: Handover = { ...handover, returns: [...batchesOf(handover), batch] }
  if (outstandingOf(recorded).total > 0) return { handover: recorded, writes: work.writes() }

  const all = batchesOf(recorded)
  const anyGone =
    all.some((entry) => entry.units.some((unit) => unit.condition === 'lost')) ||
    all.some((entry) =>
      entry.lots.some((lot) => (lot.quantities.lost ?? 0) + (lot.quantities['used-up'] ?? 0) > 0),
    )
  const outcome: ReturnOutcome = anyGone ? 'completed' : 'returned'
  return {
    handover: { ...recorded, status: 'returned', returned: { date: context.date, outcome } },
    writes: work.writes(),
    outcome,
  }
}

// ---------------------------------------------------------------------------------------------------
// Store wiring (MOCK: in-memory; a reload restores the seeds)

function applyWrites(writes: ItemWrite[], now: Date) {
  for (const write of writes) commit(write.item, write.movements, now)
}

const decisionTime = () => `${MOCK_TODAY}T${MOCK_NOW_TIME}`

function handoverIndex(id: string): number {
  const index = mockHandovers.findIndex((entry) => entry.id === id)
  return index === -1 ? fail(WORKFLOW_ERRORS.handoverMissing) : index
}

function applyRelease(plan: CancelPlan, now: Date) {
  applyWrites(plan.writes, now)
  mockHandovers[handoverIndex(plan.handover.id)] = plan.handover
  if (plan.request) {
    const requestIndex = mockRequests.findIndex((entry) => entry.id === plan.request!.id)
    mockRequests[requestIndex] = plan.request
  }
}

/** A failing notifier never blocks or undoes a release that is already written. */
function notifyReleased(notifier: StaffNotifier, handover: Handover) {
  try {
    const sent = notifier.noShowReleased({
      handoverId: handover.id,
      code: handover.code,
      borrowerName: handover.borrower.name,
      releasedAt: releaseDeadline(handover.borrowDate),
    })
    if (sent) sent.catch(() => {})
  } catch {
    // MOCK: nothing to retry; a real notifier owns its retries.
  }
}

/**
 * MOCK stand-in for the backend scheduler: runs the sweep on the in-memory stores, then queues the staff
 * notices. The mock reads below (and the inventory queries) call it first, so every screen agrees.
 */
export function sweepNoShows(
  now: string = MOCK_NOW,
  notifier: StaffNotifier = mockStaffNotifier,
): Handover[] {
  const plans = planNoShowSweep({
    handovers: mockHandovers,
    items: listEquipment(),
    requests: mockRequests,
    now,
  })
  for (const plan of plans) applyRelease(plan, new Date())
  for (const plan of plans) notifyReleased(notifier, plan.handover)
  return plans.map((plan) => structuredClone(plan.handover))
}

/** Every handover record. */
export function readHandovers(): Handover[] {
  sweepNoShows()
  return structuredClone(mockHandovers)
}

/** The review page's request (live stock while pending), or `null`. */
export function readRequest(id: string): BorrowRequest | null {
  sweepNoShows()
  const request = mockRequests.find((entry) => entry.id === id)
  return request ? withLiveStock(structuredClone(request), listEquipment()) : null
}

/** Every request, pending ones with live stock (E0-Q1), so the request list can tell all-available ones (D-Q2). */
export function readRequests(): BorrowRequest[] {
  sweepNoShows()
  const items = listEquipment()
  return mockRequests.map((request) => withLiveStock(structuredClone(request), items))
}

/** One handover (live pickup lots while waiting), or `null`. */
export function readHandover(id: string): Handover | null {
  sweepNoShows()
  const handover = mockHandovers.find((entry) => entry.id === id)
  return handover ? withPickupLots(structuredClone(handover), listEquipment(), mockHandovers) : null
}

export function approveRequest(
  id: string,
  quantities: Record<string, number>,
  now = new Date(),
  at: string = decisionTime(),
): BorrowRequest {
  const index = mockRequests.findIndex((entry) => entry.id === id)
  if (index === -1) fail(WORKFLOW_ERRORS.requestMissing)
  const plan = planApproval(mockRequests[index], quantities, {
    items: listEquipment(),
    handovers: mockHandovers,
    at,
  })
  applyWrites(plan.writes, now)
  mockRequests[index] = plan.request
  mockHandovers.push(plan.handover)
  return structuredClone(plan.request)
}

export function confirmHandover(
  id: string,
  payload: ConfirmHandoverPayload,
  now = new Date(),
  at: string = MOCK_NOW,
): Handover {
  const index = handoverIndex(id)
  const plan = planHandover(mockHandovers[index], payload, {
    items: listEquipment(),
    handovers: mockHandovers,
    date: MOCK_TODAY,
    now: at,
  })
  applyWrites(plan.writes, now)
  mockHandovers[index] = plan.handover
  return structuredClone(plan.handover)
}

export function cancelNoShow(id: string, now = new Date(), at: string = decisionTime()): Handover {
  const index = handoverIndex(id)
  const plan = planNoShowCancel(mockHandovers[index], {
    items: listEquipment(),
    requests: mockRequests,
    at,
  })
  applyRelease(plan, now)
  return structuredClone(plan.handover)
}

export function recordReturn(id: string, input: ReturnInput, now = new Date()): Handover {
  const index = handoverIndex(id)
  const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
  const plan = planReturn(mockHandovers[index], input, {
    items: listEquipment(),
    date: MOCK_TODAY,
    time,
  })
  applyWrites(plan.writes, now)
  mockHandovers[index] = plan.handover
  return structuredClone(plan.handover)
}
