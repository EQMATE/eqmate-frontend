/**
 * The handover list's ประวัติ tab (plan §2.14 R3-3, R3-O4) and the รอส่งมอบ date strip (R3-O5), pure.
 * Statuses use the request list's history values (RL-4), plus `on-loan` for a handed-over loan.
 */
import type { QuickChip } from '../../components/ui/QuickChips'
import { pickupWindowEnd } from '../../services/pickupRule'
import { formatNumericDate, formatNumericDateTime } from '../../utils/date'
import { addMonths, daysFrom, formatThaiMonthYear, isIsoDate, isoFromNumericDate, weekStart } from '../../utils/thaiDate'
import type { Handover } from './handoverTypes'
import { isLateReturn } from './returns'
import type { HistoryStatus } from './requestList'

export type HandoverHistoryStatus = 'on-loan' | Exclude<HistoryStatus, 'rejected'>

/** ทั้งหมด first, then the statuses in their life-cycle order. */
export const HISTORY_CHIPS: QuickChip[] = [
  { value: 'all', label: 'ทั้งหมด' },
  { value: 'on-loan', label: 'กำลังยืม' },
  { value: 'returned', label: 'คืนแล้ว' },
  { value: 'returned-late', label: 'เกินกำหนด' },
  { value: 'completed', label: 'เสร็จสิ้น' },
  { value: 'no-show', label: 'ไม่มารับ' },
  { value: 'cancelled', label: 'ยกเลิก' },
]

/** `?status=`; anything unknown is ทั้งหมด (`null`). */
export function parseHistoryStatus(value: string | null): HandoverHistoryStatus | null {
  return HISTORY_CHIPS.some((chip) => chip.value === value && value !== 'all') ? (value as HandoverHistoryStatus) : null
}

/**
 * The status of a non-waiting record, the same words as the request list's ประวัติ badge (AC-0.2):
 * cancelled → ไม่มารับ (staff-cancelled no-show) or ยกเลิก (U-3); closed → เสร็จสิ้น when anything was
 * สูญหาย / หมด (wins over lateness, E1-Q2), else เกินกำหนด when late, else คืนแล้ว; otherwise กำลังยืม.
 */
export function handoverHistoryStatus(handover: Handover): HandoverHistoryStatus {
  if (handover.status === 'cancelled') return handover.cancelReason === 'no-show' ? 'no-show' : 'cancelled'
  if (handover.status !== 'returned') return 'on-loan'
  if (handover.returned?.outcome === 'completed') return 'completed'
  return isLateReturn(handover) ? 'returned-late' : 'returned'
}

/**
 * The date a record is sorted and grouped by: a loan by its handover date (else the borrow date), a closed
 * loan by its return date, a cancel by its cancel date (else the borrow date).
 */
export function historyEventDate(handover: Handover): string {
  switch (handoverHistoryStatus(handover)) {
    case 'on-loan':
      return (handover.handedOver && isoFromNumericDate(handover.handedOver.date)) ?? handover.borrowDate
    case 'no-show':
    case 'cancelled':
      return handover.cancelledAt ?? handover.borrowDate
    default:
      return handover.returned?.date ?? handover.returnDate
  }
}

/**
 * The date that fits the status (R3-AC4). PROPOSAL (new UI text): "คืนเมื่อ", "ยกเลิกเมื่อ".
 * ไม่มารับ reuses the no-show page's ครบกำหนดรับ (the end of the pickup window).
 */
export function historyDateText(handover: Handover): string {
  switch (handoverHistoryStatus(handover)) {
    case 'on-loan':
      return `ครบกำหนด ${handover.returnDateLabel}`
    case 'no-show':
      return `ครบกำหนดรับ ${formatNumericDateTime(pickupWindowEnd(handover.borrowDate))}`
    case 'cancelled':
      return `ยกเลิกเมื่อ ${formatNumericDate(handover.cancelledAt ?? handover.borrowDate)}`
    default: {
      const last = handover.returns?.at(-1)
      const date = handover.returned?.date ?? handover.returnDate
      return `คืนเมื่อ ${formatNumericDate(date)}${last?.date === date && last.time ? ` ${last.time.slice(0, 5)}` : ''}`
    }
  }
}

export type HistoryGroup = { key: string; label: string; handovers: Handover[] }

/**
 * Newest first, grouped by event date relative to `today`: วันนี้, สัปดาห์นี้ (earlier this week, from
 * Monday), then one group per month ("มีนาคม 2569"). A date after today counts as today.
 */
export function groupHandoverHistory(handovers: Handover[], today: string): HistoryGroup[] {
  const monday = weekStart(today)
  const dated = handovers
    .map((handover) => ({ handover, date: historyEventDate(handover) }))
    .sort((a, b) => b.date.localeCompare(a.date) || b.handover.code.localeCompare(a.handover.code))
  const groups: HistoryGroup[] = []
  for (const { handover, date } of dated) {
    const [key, label] =
      date >= today
        ? ['today', 'วันนี้']
        : date >= monday
          ? ['week', 'สัปดาห์นี้']
          : [date.slice(0, 7), formatThaiMonthYear(date)]
    const last = groups.at(-1)
    if (last?.key === key) last.handovers.push(handover)
    else groups.push({ key, label, handovers: [handover] })
  }
  return groups
}

/** The รอส่งมอบ strip: every day from today to 12 months ahead (R3-O5). */
export function pickupStripDays(today: string): string[] {
  return daysFrom(today, addMonths(today, 12))
}

/** `?date=` when it is a day on the strip; anything else is ทั้งหมด (`null`). */
export function parseStripDate(value: string | null, today: string): string | null {
  return isIsoDate(value) && value >= today && value <= addMonths(today, 12) ? value : null
}
