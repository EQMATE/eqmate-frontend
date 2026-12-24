export const THAI_MONTHS = [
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

/** "2026-03-13" → "13 มี.ค. 2569" (Buddhist year). */
export function formatThaiDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number)
  return `${day} ${THAI_MONTHS[month - 1]} ${year + 543}`
}

/** "2026-03-13" → "13/3/2569" (Buddhist year). */
export function formatNumericDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number)
  return `${day}/${month}/${year + 543}`
}

function utcDay(isoDate: string): number {
  const [year, month, day] = isoDate.slice(0, 10).split('-').map(Number)
  return Date.UTC(year, month - 1, day)
}

/** Whole calendar days from `from` to `to` (ISO dates or date-times; the time is ignored). Negative when `to` is earlier. */
export function daysBetween(from: string, to: string): number {
  return Math.round((utcDay(to) - utcDay(from)) / 86_400_000)
}

/** "2026-03-11", "2026-03-14" → "11–14 มี.ค."; across months → "28 ก.พ. – 2 มี.ค.". */
export function formatShortPeriod(from: string, to: string): string {
  const [, fromMonth, fromDay] = from.split('-').map(Number)
  const [, toMonth, toDay] = to.split('-').map(Number)
  return fromMonth === toMonth
    ? `${fromDay}–${toDay} ${THAI_MONTHS[toMonth - 1]}`
    : `${fromDay} ${THAI_MONTHS[fromMonth - 1]} – ${toDay} ${THAI_MONTHS[toMonth - 1]}`
}

/** "2026-03-09T14:20" → "9/3/2569 14:20" (Buddhist year). */
export function formatNumericDateTime(isoDateTime: string): string {
  const [date, time = ''] = isoDateTime.split('T')
  return time ? `${formatNumericDate(date)} ${time.slice(0, 5)}` : formatNumericDate(date)
}

/** ISO date `days` calendar days after `isoDate` (negative = before). */
export function addDays(isoDate: string, days: number): string {
  const date = new Date(utcDay(isoDate) + days * 86_400_000)
  return date.toISOString().slice(0, 10)
}
