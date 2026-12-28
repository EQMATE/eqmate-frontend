/**
 * Pure return-state helpers (round E3): what a loan still has out and what was recorded on earlier
 * visits. Read by the return screens, the request list (กำลังยืม remainder) and the workflow service
 * (services/staffWorkflow.ts re-exports them), so it depends on the handover types only.
 */
import type { Handover, HandoverItem, ReturnBatch, ReturnCondition } from './handoverTypes'

export const RETURNS_LIST = '/staff/returns'

export const returnDetailPath = (id: string) => `${RETURNS_LIST}/${id}`
export const returnDonePath = (id: string) => `${RETURNS_LIST}/${id}/done`

/**
 * ค้างคืน tab quick chips (R3-AC7), kept in `?status=`. ค้างคืน is every outstanding loan, overdue
 * included, so it lists the same loans as ทั้งหมด (R3-O2); เลยกำหนด reuses the request filter's 'overdue'.
 */
export type ReturnStatus = 'outstanding' | 'overdue'

export const RETURN_CHIPS: Array<{ value: 'all' | ReturnStatus; label: string }> = [
  { value: 'all', label: 'ทั้งหมด' },
  { value: 'outstanding', label: 'ค้างคืน' },
  { value: 'overdue', label: 'เลยกำหนด' },
]

/** An unknown or missing value reads as ทั้งหมด (`null`). */
export function parseReturnStatus(value: string | null): ReturnStatus | null {
  return value === 'outstanding' || value === 'overdue' ? value : null
}

/** Display order and labels of the return conditions; หมด is Pool only. */
export const CONDITION_LABEL: Record<ReturnCondition, string> = {
  normal: 'ปกติ',
  damaged: 'ชำรุด',
  lost: 'สูญหาย',
  'used-up': 'หมด',
}
export const UNIT_CONDITIONS: ReturnCondition[] = ['normal', 'damaged', 'lost']
export const POOL_CONDITIONS: ReturnCondition[] = ['normal', 'damaged', 'lost', 'used-up']

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0)

function batchesOf(handover: Pick<Handover, 'returns'>): ReturnBatch[] {
  return handover.returns ?? []
}

/** Quantity of a lot line already recorded as returned / damaged / lost / used up, over every visit. */
export function recordedFromLot(
  handover: Pick<Handover, 'returns'>,
  code: string,
  lotId: string,
): number {
  return sum(
    batchesOf(handover)
      .flatMap((batch) => batch.lots)
      .filter((line) => line.code === code && line.lotId === lotId)
      .map((line) => sum(Object.values(line.quantities).map((value) => value ?? 0))),
  )
}

export function recordedUnitIds(handover: Pick<Handover, 'returns'>): Set<string> {
  return new Set(batchesOf(handover).flatMap((batch) => batch.units.map((line) => line.unitId)))
}

export type Outstanding = {
  /** Item code → unit ids not yet returned. */
  units: Record<string, string[]>
  /** Item code → source lot id → quantity not yet recorded. */
  lots: Record<string, Record<string, number>>
  total: number
}

/** What a handed-over loan still has out (all of it before the first return visit). */
export function outstandingOf(handover: Pick<Handover, 'items' | 'returns'>): Outstanding {
  const done = recordedUnitIds(handover)
  const result: Outstanding = { units: {}, lots: {}, total: 0 }
  for (const item of handover.items) {
    if (item.trackingType === 'trackable') {
      const open = item.units.map((unit) => unit.id).filter((id) => !done.has(id))
      result.units[item.code] = open
      result.total += open.length
    } else {
      const lots: Record<string, number> = {}
      for (const lot of item.lots) {
        if (lot.quantity <= 0) continue
        lots[lot.id] = lot.quantity - recordedFromLot(handover, item.code, lot.id)
        result.total += lots[lot.id]
      }
      result.lots[item.code] = lots
    }
  }
  return result
}

/**
 * The item lines a loan card lists: what is still out after a partial return, otherwise the approved
 * quantities. Shared by the request list (กำลังยืม) and the dashboard return queue so both show the same.
 */
export function loanItemsOf(
  handover: Pick<Handover, 'status' | 'items' | 'returns'>,
): Array<{ name: string; quantity: number }> {
  const open = handover.status === 'completed' && (handover.returns?.length ?? 0) > 0 ? outstandingOf(handover) : null
  return open
    ? handover.items
        .map((item) => ({ name: item.name, quantity: outstandingOfLine(open, item) }))
        .filter((item) => item.quantity > 0)
    : handover.items.map((item) => ({ name: item.name, quantity: item.approvedQuantity }))
}

/** Pieces of one line still out. */
export function outstandingOfLine(outstanding: Outstanding, item: HandoverItem): number {
  return item.trackingType === 'trackable'
    ? (outstanding.units[item.code]?.length ?? 0)
    : sum(Object.values(outstanding.lots[item.code] ?? {}))
}

export type Tally = Record<ReturnCondition, number>
export const emptyTally = (): Tally => ({ normal: 0, damaged: 0, lost: 0, 'used-up': 0 })

/** Per condition, how many pieces of one line the given visits recorded. */
export function tallyOfLine(batches: ReturnBatch[], code: string): Tally {
  const tally = emptyTally()
  for (const batch of batches) {
    for (const unit of batch.units) if (unit.code === code) tally[unit.condition] += 1
    for (const lot of batch.lots) {
      if (lot.code !== code) continue
      for (const condition of POOL_CONDITIONS) tally[condition] += lot.quantities[condition] ?? 0
    }
  }
  return tally
}

/** "ยืมไป / รับคืนแล้ว / คงเหลือ" of one line (`1:1472`, `1:1861`) and the per-condition breakdown. */
export type LineProgress = { borrowed: number; recorded: number; outstanding: number; tally: Tally }

export function lineProgress(
  handover: Pick<Handover, 'items' | 'returns'>,
  item: HandoverItem,
): LineProgress {
  const tally = tallyOfLine(batchesOf(handover), item.code)
  const recorded = sum(Object.values(tally))
  return {
    borrowed: item.approvedQuantity,
    recorded,
    outstanding: item.approvedQuantity - recorded,
    tally,
  }
}

/** Late = returned after the borrower's expected return date (label only, E-Q4). */
export function isLateReturn(handover: Pick<Handover, 'returnDate' | 'returned'>): boolean {
  return !!handover.returned && handover.returned.date > handover.returnDate
}

/** Key of one source lot of a pool line (`code|lotId`). */
export const lotKey = (code: string, lotId: string) => `${code}|${lotId}`
