import { MOCK_TODAY } from '../../services/mockToday'
import { weekOf } from '../../services/calendarEvents'

export const WEEK_DAYS = weekOf(MOCK_TODAY)
const DAY_LETTERS = ['จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส', 'อา']

/** Chip label of a day inside the mock-today week. */
export function dayLetter(date: string): string {
  return DAY_LETTERS[WEEK_DAYS.indexOf(date)] ?? ''
}

/** "2026-03-10" → 10 */
export function dayNumber(date: string): number {
  return Number(date.slice(8, 10))
}

/** `?date=` is honoured only inside the shown week; anything else is mock today. */
export function parseDay(value: string | null): string {
  return value && WEEK_DAYS.includes(value) ? value : MOCK_TODAY
}
