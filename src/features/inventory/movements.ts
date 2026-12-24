import type { Movement } from './types'

export { formatThaiDate } from '../../utils/date'

export type MovementFilter = 'all' | 'purchase' | 'borrow' | 'return' | 'damage' | 'repair'

/** Chips of `1:6068`. ตัดจำหน่าย and สูญหาย rows appear under ทั้งหมด only. */
export const MOVEMENT_FILTERS: Array<{ value: MovementFilter; label: string }> = [
  { value: 'all', label: 'ทั้งหมด' },
  { value: 'purchase', label: 'รับเข้า' },
  { value: 'borrow', label: 'ยืม' },
  { value: 'return', label: 'คืน' },
  { value: 'damage', label: 'ชำรุด' },
  { value: 'repair', label: 'ซ่อม' },
]

export function parseMovementFilter(value: string | null): MovementFilter {
  return MOVEMENT_FILTERS.find((filter) => filter.value === value)?.value ?? 'all'
}

export function filterMovements(
  rows: Movement[],
  filter: MovementFilter,
  itemId: string | null,
): Movement[] {
  return rows.filter(
    (row) => (!itemId || row.itemId === itemId) && (filter === 'all' || row.type === filter),
  )
}

/** Groups rows (already newest first) by date. */
export function groupByDate(rows: Movement[]): Array<{ date: string; rows: Movement[] }> {
  const groups: Array<{ date: string; rows: Movement[] }> = []
  for (const row of rows) {
    const last = groups.at(-1)
    if (last?.date === row.date) last.rows.push(row)
    else groups.push({ date: row.date, rows: [row] })
  }
  return groups
}

/** "+18", "−1" (minus sign), or the unsigned quantity when no stock figure changed. */
export function formatDelta(delta: number, quantity: number): string {
  if (delta === 0) return String(quantity)
  return delta > 0 ? `+${delta}` : `−${-delta}`
}
