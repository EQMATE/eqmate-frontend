import { MOCK_NOW } from '../../services/mockToday'
import { pickupPhase } from '../../services/pickupRule'
import { formatNumericDate } from '../../utils/date'
import type { ConfirmHandoverPayload, Handover, HandoverItem } from './handoverTypes'
import { loanItemsOf } from './returns'
import type { BorrowRequest, DashboardSummary } from './types'

export const HANDOVER_LIST = '/staff/handovers'

export type HandoverTab = 'waiting' | 'no-show' | 'history'

export function parseHandoverTab(value: string | null): HandoverTab {
  return value === 'no-show' || value === 'history' ? value : 'waiting'
}

export function handoverListPath(tab: HandoverTab): string {
  return tab === 'waiting' ? HANDOVER_LIST : `${HANDOVER_LIST}?tab=${tab}`
}

/**
 * รอรับ: pickup window not ended; ไม่มารับ: window ended, deadline not passed (stock still held);
 * ประวัติ: handed over, returned or released. An expired record is released by the sweep before any read.
 */
function inTab(handover: Handover, tab: HandoverTab, now: string): boolean {
  if (handover.status !== 'waiting') return tab === 'history'
  const phase = pickupPhase(handover.borrowDate, now)
  return (tab === 'waiting' && phase === 'open') || (tab === 'no-show' && phase === 'grace')
}

/** One tab's records, filtered by borrower name, student id or transaction code. */
export function filterHandovers(
  handovers: Handover[],
  tab: HandoverTab,
  query: string,
  now = MOCK_NOW,
): Handover[] {
  const needle = query.trim().toLowerCase()
  return handovers.filter(
    (handover) =>
      inTab(handover, tab, now) &&
      [handover.borrower.name, handover.borrower.studentId, handover.code].some((text) =>
        text.toLowerCase().includes(needle),
      ),
  )
}

/**
 * The staff Dashboard, derived from the same records as every other screen (AC-E4). "Today" is the date
 * of `now`:
 * - pending: the request list's รออนุมัติ tab and its cross-club subset (AC-0.4);
 * - pickups today: waiting records to be borrowed today, pickup window not ended;
 * - มารับแล้ว: records handed over today; คืนแล้ว: loans closed today (คืนแล้ว or เสร็จสิ้น);
 * - returns today: active loans due today.
 * `base` holds what has no data source (see `mockDashboard`).
 */
export function buildDashboard(
  base: { inProgress: number; returnTime: string; confirmedPickups: readonly string[] },
  handovers: Handover[],
  requests: BorrowRequest[],
  now: string = MOCK_NOW,
): DashboardSummary {
  const today = now.slice(0, 10)
  const todayLabel = formatNumericDate(today)
  const pending = requests.filter((request) => request.status === 'pending')
  return {
    pendingApprovalCount: pending.length,
    crossClubPendingCount: pending.filter((request) => request.scope === 'cross-club').length,
    overview: {
      inProgress: base.inProgress,
      pickedUp: handovers.filter((handover) => handover.handedOver?.date === todayLabel).length,
      // คืนแล้ว only: loans closed as เสร็จสิ้น are not counted.
      returned: handovers.filter(
        (handover) => handover.returned?.date === today && handover.returned.outcome === 'returned',
      ).length,
    },
    pickupsToday: handovers
      .filter(
        (handover) =>
          handover.status === 'waiting' &&
          handover.borrowDate === today &&
          pickupPhase(today, now) === 'open',
      )
      .sort((a, b) => a.pickupTime.localeCompare(b.pickupTime))
      .map((handover) => ({
        id: handover.id,
        borrowerName: handover.borrower.name,
        items: handover.items.map((item) => ({ name: item.name, quantity: item.approvedQuantity })),
        time: handover.pickupTime.replace(':', '.'),
        confirmed: base.confirmedPickups.includes(handover.id),
      })),
    returnsToday: handovers
      .filter((handover) => handover.status === 'completed' && handover.returnDate === today)
      .map((handover) => ({
        id: handover.id,
        borrowerName: handover.borrower.name,
        items: loanItemsOf(handover),
        time: base.returnTime,
      })),
  }
}

const MONTHS = [
  'ม.ค.',
  'ก.พ.',
  'มี.ค.',
  'เม.ย.',
  'พ.ค.',
  'มิ.ย.',
  'ก.ค.',
  'ส.ค.',
  'ก.ย.',
  'ต.ค.',
  'พ.ย.',
  'ธ.ค.',
]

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

export function initialLotQuantities(
  items: HandoverItem[],
): ConfirmHandoverPayload['lotQuantities'] {
  return Object.fromEntries(
    items.flatMap((item) =>
      item.trackingType === 'pool'
        ? [[item.code, Object.fromEntries(item.lots.map((lot) => [lot.id, lot.quantity]))]]
        : [],
    ),
  )
}

export function allUnitIds(items: HandoverItem[]): string[] {
  return items.flatMap((item) =>
    item.trackingType === 'trackable' ? item.units.map((unit) => unit.id) : [],
  )
}

/** Whether staff changed the ticked IDs or lot quantities, or added a photo (leave warning, BP-5). */
export function handoverChanged(
  initial: Pick<ConfirmHandoverPayload, 'verifiedUnitIds' | 'lotQuantities'>,
  current: ConfirmHandoverPayload,
): boolean {
  return (
    current.photos.length > 0 ||
    // A set: unticking and ticking again only changes the order.
    current.verifiedUnitIds.length !== initial.verifiedUnitIds.length ||
    initial.verifiedUnitIds.some((id) => !current.verifiedUnitIds.includes(id)) ||
    Object.entries(current.lotQuantities).some(([code, lots]) =>
      Object.entries(lots).some(([lotId, quantity]) => quantity !== (initial.lotQuantities[code]?.[lotId] ?? 0)),
    )
  )
}

/** The first thing that blocks the handover, or `null` when it can be confirmed. */
export function validateHandover(
  items: HandoverItem[],
  payload: ConfirmHandoverPayload,
): string | null {
  if (allUnitIds(items).some((id) => !payload.verifiedUnitIds.includes(id))) {
    return 'กรุณาตรวจยืนยัน ID อุปกรณ์ให้ครบทุกชิ้น'
  }
  const mismatch = items.find(
    (item) =>
      item.trackingType === 'pool' &&
      lotTotal(payload.lotQuantities[item.code]) !== item.approvedQuantity,
  )
  return mismatch
    ? `จำนวนจาก lot ของ${mismatch.name} ต้องรวมเท่ากับ ${mismatch.approvedQuantity}`
    : null
}
