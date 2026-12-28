import type { RequestListItem } from '../borrowing/requestList'
import { addDays, formatShortPeriod, formatThaiDate, THAI_MONTHS } from '../../utils/date'
import { addMonths, formatThaiMonthYear, isoFromNumericDate, weekStart } from '../../utils/thaiDate'
import { CATEGORY_OPTIONS } from './filters'
import type { EquipmentCategory, InventorySummary } from './types'

export type StatsTab = 'overview' | 'ai'
/** R3-9: 30 วัน and ภาคเรียน only (7 วัน removed; `?period=7` falls back to 30). */
export type StatsPeriod = '30' | 'term'

export const PERIOD_OPTIONS: Array<{ value: StatsPeriod; label: string; subtitle: string }> = [
  { value: '30', label: '30 วัน', subtitle: '30 วันที่ผ่านมา' },
  { value: 'term', label: 'ภาคเรียน', subtitle: 'ภาคเรียนนี้' },
]

export const DEFAULT_PERIOD: StatsPeriod = '30'

/** `?tab=ai` opens the AI insights; anything else is the overview. */
export function parseTab(value: string | null): StatsTab {
  return value === 'ai' ? 'ai' : 'overview'
}

export function parsePeriod(value: string | null): StatsPeriod {
  return PERIOD_OPTIONS.some((option) => option.value === value)
    ? (value as StatsPeriod)
    : DEFAULT_PERIOD
}

export type StockKpis = {
  total: number
  available: number
  /** Card 3 ถูกยืม: borrowed units only, the same figure as the stock-home card (R3-O3). */
  borrowed: number
  /** ชำรุด + ส่งซ่อม. */
  damaged: number
  /** "จองไว้ N" under card 3. */
  reservedNote: string
  /** "71%" or "–" when there is no stock. */
  availableRate: string
  /** "4.2%" or "–" when there is no stock. */
  damagedRate: string
}

/** Percentage of `part` in `total`; "–" when `total` is 0 (never NaN/Infinity). */
export function formatRate(part: number, total: number, decimals: number): string {
  return total > 0 ? `${((part / total) * 100).toFixed(decimals)}%` : '–'
}

/** The KPI cards come from the same summary as the stock home (getSummary), so both pages agree. */
export function deriveKpis(summary: InventorySummary): StockKpis {
  return {
    total: summary.total,
    available: summary.available,
    borrowed: summary.borrowed,
    damaged: summary.damaged,
    reservedNote: `จองไว้ ${summary.reserved}`,
    availableRate: formatRate(summary.available, summary.total, 0),
    damagedRate: formatRate(summary.damaged, summary.total, 1),
  }
}

// ---------------------------------------------------------------------------
// Borrowing chart (R3-9, R3-O7, R3-AC14): computed from the request-list records.
// ---------------------------------------------------------------------------

/** One approved request, dated by its approval (ISO date). */
export type ApprovalEvent = { requestCode: string; date: string }

/**
 * Every approved request once, with its approval date. An approval always creates the handover, so a record
 * with a handover was approved, whatever happened after (handed over, returned, ไม่มารับ). The date is the
 * stored approval (`request.approval.approvedAt`) when there is one, else the handover's approval label:
 * `request.decidedAt` cannot be used, a no-show release overwrites it with the cancel time.
 * Records without a readable approval date are left out.
 */
export function approvalEvents(items: RequestListItem[]): ApprovalEvent[] {
  const events = new Map<string, string>()
  for (const item of items) {
    if (!item.handover) continue
    const code = item.handover.requestCode
    const date = item.request?.approval?.approvedAt.slice(0, 10) ?? isoFromNumericDate(item.handover.approvedLabel.split(' ')[0] ?? '')
    if (date && !events.has(code)) events.set(code, date)
  }
  return [...events].map(([requestCode, date]) => ({ requestCode, date }))
}

export type ChartBar = {
  /** Visible label, one entry per line. */
  lines: string[]
  /** Full range for screen readers, e.g. "23 ก.พ. – 1 มี.ค.". */
  rangeLabel: string
  from: string
  to: string
  value: number
}

/** "2026-02-23".."2026-03-01" → ["23 ก.พ.–", "1 มี.ค."]; same month → ["9–15", "ก.พ."]; one day → ["10", "มี.ค."]. */
function weekLines(from: string, to: string): string[] {
  const [, fromMonth, fromDay] = from.split('-').map(Number)
  const [, toMonth, toDay] = to.split('-').map(Number)
  if (fromMonth !== toMonth) return [`${fromDay} ${THAI_MONTHS[fromMonth - 1]}–`, `${toDay} ${THAI_MONTHS[toMonth - 1]}`]
  return [from === to ? `${toDay}` : `${fromDay}–${toDay}`, THAI_MONTHS[toMonth - 1]]
}

/**
 * 30 วัน: the 30 days ending `today`, split into Monday-start weeks (as the calendar), the first and last
 * clipped to the window.
 */
export function weeklyRanges(today: string, days = 30): Array<{ from: string; to: string }> {
  const start = addDays(today, -(days - 1))
  const ranges: Array<{ from: string; to: string }> = []
  for (let from = start; from <= today; ) {
    const sunday = addDays(weekStart(from), 6)
    const to = sunday < today ? sunday : today
    ranges.push({ from, to })
    from = addDays(to, 1)
  }
  return ranges
}

/** ภาคเรียน: the term's start is not defined (R3 Notes), so the months stay พ.ย.–มี.ค. as before, ending in `today`'s month. */
export const TERM_MONTHS = 5

export function monthlyRanges(today: string, months = TERM_MONTHS): Array<{ from: string; to: string }> {
  const firstOfMonth = `${today.slice(0, 7)}-01`
  return Array.from({ length: months }, (_, index) => {
    const from = addMonths(firstOfMonth, index - (months - 1))
    return { from, to: addDays(addMonths(from, 1), -1) }
  })
}

function countIn(events: ApprovalEvent[], from: string, to: string): number {
  return events.filter((event) => event.date >= from && event.date <= to).length
}

/** The bars of `period` ending `today`: one approved request = 1, in the week / month of its approval date. */
export function borrowingBars(events: ApprovalEvent[], period: StatsPeriod, today: string): ChartBar[] {
  if (period === 'term') {
    return monthlyRanges(today).map(({ from, to }) => {
      const month = Number(from.slice(5, 7))
      return {
        lines: [THAI_MONTHS[month - 1]],
        rangeLabel: formatThaiMonthYear(from),
        from,
        to,
        value: countIn(events, from, to),
      }
    })
  }
  return weeklyRanges(today).map(({ from, to }) => ({
    lines: weekLines(from, to),
    rangeLabel: from === to ? formatThaiDate(from) : formatShortPeriod(from, to),
    from,
    to,
    value: countIn(events, from, to),
  }))
}

// ---------------------------------------------------------------------------
// MOCK DATA (implementation-plan §2.8, U-C2): the sections below are fixed per period. The 30-day
// values copy Figma `1:5921`; ภาคเรียน is invented. Category usage % is MOCK (R3-O8: no new values).
// ---------------------------------------------------------------------------

export type CategoryTone = 'brand' | 'warning' | 'success' | 'soft'

export type CategoryUsage = { category: EquipmentCategory; value: number; tone: CategoryTone }

export type PeriodStats = {
  /** "+10 จากเดือนก่อน" under the total card. */
  totalDelta: string
  chartTitle: string
  /** MOCK usage %, the existing staff categories only (no `other` value exists, none is invented). */
  categories: CategoryUsage[]
  top: Array<{ name: string; detail: string }>
}

const categoryRows = (values: [number, number, number, number]): CategoryUsage[] => [
  { category: 'camera', value: values[0], tone: 'brand' },
  { category: 'audio', value: values[1], tone: 'warning' },
  { category: 'furniture', value: values[2], tone: 'success' },
  { category: 'light', value: values[3], tone: 'soft' },
]

export const PERIOD_STATS: Record<StatsPeriod, PeriodStats> = {
  '30': {
    totalDelta: '+10 จากเดือนก่อน',
    chartTitle: 'จำนวนการยืมรายสัปดาห์',
    categories: categoryRows([82, 64, 45, 28]),
    top: [
      { name: 'กล้อง DSLR Canon EOS', detail: '18 ครั้ง' },
      { name: 'ขาตั้งกล้อง Manfrotto', detail: '14 ครั้ง' },
      { name: 'เก้าอี้พับ', detail: '11 ครั้ง · 220 ชิ้น' },
    ],
  },
  term: {
    totalDelta: '+25 จากภาคเรียนก่อน',
    chartTitle: 'จำนวนการยืมรายเดือน',
    categories: categoryRows([78, 61, 52, 33]),
    top: [
      { name: 'กล้อง DSLR Canon EOS', detail: '52 ครั้ง' },
      { name: 'ขาตั้งกล้อง Manfrotto', detail: '41 ครั้ง' },
      { name: 'เก้าอี้พับ', detail: '33 ครั้ง · 660 ชิ้น' },
    ],
  },
}

/** Rows shown before Expand (R3-10). */
export const TOP_LIMIT = 5

/**
 * Highest usage first (a stable sort keeps the data order on ties); the first `limit` are visible and the
 * rest are counted as hidden. Works for any number of rows; nothing is hidden while there are ≤ `limit`.
 */
export function topRows<T extends { value: number }>(rows: T[], limit = TOP_LIMIT): { sorted: T[]; visible: T[]; hiddenCount: number } {
  const sorted = [...rows].sort((a, b) => b.value - a.value)
  return { sorted, visible: sorted.slice(0, limit), hiddenCount: Math.max(0, sorted.length - limit) }
}

/** Category bars use the stock filter labels. */
export function categoryLabel(category: EquipmentCategory): string {
  return CATEGORY_OPTIONS.find((option) => option.value === category)?.label ?? category
}

/** Bar height in px: the tallest bar of the period is Figma's 98.8 px (`1:5971`). */
export const MAX_BAR_HEIGHT = 98.8

export function barHeight(value: number, max: number): number {
  return max > 0 ? Math.round((value / max) * MAX_BAR_HEIGHT * 10) / 10 : 0
}
