import { CATEGORY_OPTIONS } from './filters'
import type { EquipmentCategory, EquipmentItem } from './types'

export type StatsTab = 'overview' | 'ai'
export type StatsPeriod = '7' | '30' | 'term'

export const PERIOD_OPTIONS: Array<{ value: StatsPeriod; label: string; subtitle: string }> = [
  { value: '7', label: '7 วัน', subtitle: '7 วันที่ผ่านมา' },
  { value: '30', label: '30 วัน', subtitle: '30 วันที่ผ่านมา' },
  { value: 'term', label: 'ภาคเรียน', subtitle: 'ภาคเรียนนี้' },
]

export const DEFAULT_PERIOD: StatsPeriod = '30'

/** `?tab=ai` opens the AI insights; anything else is the overview. */
export function parseTab(value: string | null): StatsTab {
  return value === 'ai' ? 'ai' : 'overview'
}

export function parsePeriod(value: string | null): StatsPeriod {
  return PERIOD_OPTIONS.some((option) => option.value === value) ? (value as StatsPeriod) : DEFAULT_PERIOD
}

export type StockKpis = {
  total: number
  available: number
  /** กำลังถูกยืม. */
  borrowed: number
  /** "จองไว้ N". */
  reserved: number
  /** ชำรุด + ส่งซ่อม. */
  damaged: number
  /** "71%" or "–" when there is no stock. */
  availableRate: string
  /** "4.2%" or "–" when there is no stock. */
  damagedRate: string
}

/** Percentage of `part` in `total`; "–" when `total` is 0 (never NaN/Infinity). */
export function formatRate(part: number, total: number, decimals: number): string {
  return total > 0 ? `${((part / total) * 100).toFixed(decimals)}%` : '–'
}

type KpiSource = Pick<
  EquipmentItem,
  'totalUnits' | 'availableUnits' | 'borrowedUnits' | 'reservedUnits' | 'damagedUnits' | 'repairUnits'
>

/** The four KPI cards, derived live from the inventory items (they follow every stock write). */
export function deriveKpis(items: KpiSource[]): StockKpis {
  const sum = (pick: (item: KpiSource) => number) => items.reduce((total, item) => total + pick(item), 0)
  const total = sum((item) => item.totalUnits)
  const available = sum((item) => item.availableUnits)
  const damaged = sum((item) => item.damagedUnits + item.repairUnits)
  return {
    total,
    available,
    borrowed: sum((item) => item.borrowedUnits),
    reserved: sum((item) => item.reservedUnits),
    damaged,
    availableRate: formatRate(available, total, 0),
    damagedRate: formatRate(damaged, total, 1),
  }
}

// ---------------------------------------------------------------------------
// MOCK DATA (implementation-plan §2.8, U-C2): the sections below are fixed per period. The 30-day
// values copy Figma `1:5921`; 7 วัน (daily bars) and ภาคเรียน (monthly bars) are invented.
// ---------------------------------------------------------------------------

export type CategoryTone = 'brand' | 'warning' | 'success' | 'soft'

export type PeriodStats = {
  /** "+10 จากเดือนก่อน" under the total card. */
  totalDelta: string
  chartTitle: string
  bars: Array<{ label: string; value: number }>
  categories: Array<{ category: EquipmentCategory; value: number; tone: CategoryTone }>
  top: Array<{ name: string; detail: string }>
}

const categoryRows = (values: [number, number, number, number]): PeriodStats['categories'] => [
  { category: 'camera', value: values[0], tone: 'brand' },
  { category: 'audio', value: values[1], tone: 'warning' },
  { category: 'furniture', value: values[2], tone: 'success' },
  { category: 'light', value: values[3], tone: 'soft' },
]

export const PERIOD_STATS: Record<StatsPeriod, PeriodStats> = {
  '7': {
    totalDelta: '+2 จากสัปดาห์ก่อน',
    chartTitle: 'จำนวนการยืมรายวัน',
    bars: [
      { label: 'จ', value: 4 },
      { label: 'อ', value: 6 },
      { label: 'พ', value: 9 },
      { label: 'พฤ', value: 5 },
      { label: 'ศ', value: 8 },
      { label: 'ส', value: 3 },
      { label: 'อา', value: 2 },
    ],
    categories: categoryRows([76, 58, 40, 24]),
    top: [
      { name: 'กล้อง DSLR Canon EOS', detail: '6 ครั้ง' },
      { name: 'ขาตั้งกล้อง Manfrotto', detail: '5 ครั้ง' },
      { name: 'เก้าอี้พับ', detail: '4 ครั้ง · 80 ชิ้น' },
    ],
  },
  '30': {
    totalDelta: '+10 จากเดือนก่อน',
    chartTitle: 'จำนวนการยืมรายสัปดาห์',
    bars: [
      { label: 'ส.1', value: 14 },
      { label: 'ส.2', value: 22 },
      { label: 'ส.3', value: 38 },
      { label: 'ส.4', value: 27 },
      { label: 'ส.5', value: 31 },
    ],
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
    bars: [
      { label: 'พ.ย.', value: 52 },
      { label: 'ธ.ค.', value: 61 },
      { label: 'ม.ค.', value: 88 },
      { label: 'ก.พ.', value: 97 },
      { label: 'มี.ค.', value: 64 },
    ],
    categories: categoryRows([78, 61, 52, 33]),
    top: [
      { name: 'กล้อง DSLR Canon EOS', detail: '52 ครั้ง' },
      { name: 'ขาตั้งกล้อง Manfrotto', detail: '41 ครั้ง' },
      { name: 'เก้าอี้พับ', detail: '33 ครั้ง · 660 ชิ้น' },
    ],
  },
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
