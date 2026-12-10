import type { ConfirmHandoverPayload, Handover, HandoverItem } from './handoverTypes'
import type { DashboardSummary } from './types'

export const HANDOVER_LIST = '/staff/handovers'

export type HandoverTab = 'waiting' | 'no-show' | 'history'

export function parseHandoverTab(value: string | null): HandoverTab {
  return value === 'no-show' || value === 'history' ? value : 'waiting'
}

export function handoverListPath(tab: HandoverTab): string {
  return tab === 'waiting' ? HANDOVER_LIST : `${HANDOVER_LIST}?tab=${tab}`
}

const tabStatus = { waiting: 'waiting', 'no-show': 'no-show', history: 'completed' } as const

/** One tab's records, filtered by borrower name, student id or transaction code. */
export function filterHandovers(handovers: Handover[], tab: HandoverTab, query: string): Handover[] {
  const needle = query.trim().toLowerCase()
  return handovers.filter(
    (handover) =>
      handover.status === tabStatus[tab] &&
      [handover.borrower.name, handover.borrower.studentId, handover.code].some((text) =>
        text.toLowerCase().includes(needle),
      ),
  )
}

/** Handed-over pickups leave "Pickup วันนี้" and are counted as "มารับแล้ว". */
export function dashboardAfterHandovers(summary: DashboardSummary, handovers: Handover[]): DashboardSummary {
  const done = new Set(handovers.filter((handover) => handover.status === 'completed').map((handover) => handover.id))
  const pickupsToday = summary.pickupsToday.filter((pickup) => !done.has(pickup.requestId))
  const collected = summary.pickupsToday.length - pickupsToday.length
  return { ...summary, pickupsToday, overview: { ...summary.overview, pickedUp: summary.overview.pickedUp + collected } }
}

const MONTHS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.']

/** "11/3/2569" → "11 มี.ค." */
export function shortDate(label: string): string {
  const [day, month] = label.split('/')
  return `${day} ${MONTHS[Number(month) - 1] ?? month}`
}

/** ("11/3/2569", "14/3/2569") → "11/3 – 14/3/2569" */
export function periodRange(from: string, to: string): string {
  return `${from.split('/').slice(0, 2).join('/')} – ${to}`
}

export function totalQuantity(items: HandoverItem[]): number {
  return items.reduce((sum, item) => sum + item.approvedQuantity, 0)
}

export function lotTotal(quantities: Record<string, number> | undefined): number {
  return Object.values(quantities ?? {}).reduce((sum, value) => sum + value, 0)
}

export function initialLotQuantities(items: HandoverItem[]): ConfirmHandoverPayload['lotQuantities'] {
  return Object.fromEntries(
    items.flatMap((item) =>
      item.trackingType === 'pool' ? [[item.code, Object.fromEntries(item.lots.map((lot) => [lot.id, lot.quantity]))]] : [],
    ),
  )
}

export function allUnitIds(items: HandoverItem[]): string[] {
  return items.flatMap((item) => (item.trackingType === 'trackable' ? item.units.map((unit) => unit.id) : []))
}

/** The first thing that blocks the handover, or `null` when it can be confirmed. */
export function validateHandover(items: HandoverItem[], payload: ConfirmHandoverPayload): string | null {
  if (allUnitIds(items).some((id) => !payload.verifiedUnitIds.includes(id))) {
    return 'กรุณาตรวจยืนยัน ID อุปกรณ์ให้ครบทุกชิ้น'
  }
  const mismatch = items.find(
    (item) => item.trackingType === 'pool' && lotTotal(payload.lotQuantities[item.code]) !== item.approvedQuantity,
  )
  return mismatch ? `จำนวนจาก lot ของ${mismatch.name} ต้องรวมเท่ากับ ${mismatch.approvedQuantity}` : null
}
