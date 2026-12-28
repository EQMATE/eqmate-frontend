/**
 * Thai calendar words derived from an ISO date ("2026-03-10"), for the day strips and date-grouped lists.
 * Weekdays are read in UTC, so the result never depends on the device time zone.
 */
export const THAI_MONTH_NAMES = [
  'มกราคม',
  'กุมภาพันธ์',
  'มีนาคม',
  'เมษายน',
  'พฤษภาคม',
  'มิถุนายน',
  'กรกฎาคม',
  'สิงหาคม',
  'กันยายน',
  'ตุลาคม',
  'พฤศจิกายน',
  'ธันวาคม',
]

/** Sunday first, as `Date.getUTCDay()`. */
const DAY_NAMES = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์']
const DAY_LETTERS = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส']

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

function utcDate(isoDate: string): Date {
  return new Date(`${isoDate.slice(0, 10)}T00:00:00Z`)
}

/** A real calendar day written "YYYY-MM-DD" ("2026-02-30" is not). */
export function isIsoDate(value: string | null | undefined): value is string {
  if (!value || !ISO_DATE.test(value)) return false
  const date = utcDate(value)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

/** "2026-03-10" → "อ" (the calendar chip letter). */
export function thaiDayLetter(isoDate: string): string {
  return DAY_LETTERS[utcDate(isoDate).getUTCDay()]
}

/** "2026-03-10" → "วันอังคารที่ 10 มีนาคม 2569". */
export function formatThaiLongDate(isoDate: string): string {
  const date = utcDate(isoDate)
  return `วัน${DAY_NAMES[date.getUTCDay()]}ที่ ${date.getUTCDate()} ${THAI_MONTH_NAMES[date.getUTCMonth()]} ${date.getUTCFullYear() + 543}`
}

/** "2026-03-10" → "มีนาคม 2569". */
export function formatThaiMonthYear(isoDate: string): string {
  const date = utcDate(isoDate)
  return `${THAI_MONTH_NAMES[date.getUTCMonth()]} ${date.getUTCFullYear() + 543}`
}

/** The same day `months` later, clamped to the month's last day ("2026-01-31" + 1 → "2026-02-28"). */
export function addMonths(isoDate: string, months: number): string {
  const date = utcDate(isoDate)
  const target = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + months, 1))
  const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate()
  target.setUTCDate(Math.min(date.getUTCDate(), lastDay))
  return target.toISOString().slice(0, 10)
}

/** Every day from `from` to `to`, both included. */
export function daysFrom(from: string, to: string): string[] {
  const days: string[] = []
  for (let date = utcDate(from); date <= utcDate(to); date.setUTCDate(date.getUTCDate() + 1)) {
    days.push(date.toISOString().slice(0, 10))
  }
  return days
}

/** Monday of the week of `isoDate` (weeks start on Monday, as the calendar). */
export function weekStart(isoDate: string): string {
  const date = utcDate(isoDate)
  date.setUTCDate(date.getUTCDate() - ((date.getUTCDay() + 6) % 7))
  return date.toISOString().slice(0, 10)
}

/** "9/3/2569" (Thai label) → "2026-03-09"; `null` when it is not such a label. */
export function isoFromNumericDate(label: string): string | null {
  const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(label.trim())
  if (!match) return null
  const iso = `${Number(match[3]) - 543}-${match[2].padStart(2, '0')}-${match[1].padStart(2, '0')}`
  return isIsoDate(iso) ? iso : null
}
