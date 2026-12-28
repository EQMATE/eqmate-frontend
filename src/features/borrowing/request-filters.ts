import { demoNow } from './tracking'

export type RequestFilterRow = {
  id: string
  club: string
  stages: string[]
  date: string
  order: number
}
export type RequestFilters = {
  range: 'any' | 'today' | 'week' | 'month' | 'custom'
  start: string
  end: string
  clubs: string[]
  stages: string[]
  sort: 'due' | 'latest'
}
export const initialRequestFilters: RequestFilters = {
  range: 'week',
  start: '',
  end: '',
  clubs: [],
  stages: [],
  sort: 'due',
}
export const bookingDate = (day: number) => `2026-11-${String(day).padStart(2, '0')}`

export function filterRequestRows(rows: RequestFilterRow[], filters: RequestFilters) {
  const today = new Date(demoNow + 7 * 3600000).toISOString().slice(0, 10)
  const startOfWeek = new Date(today)
  startOfWeek.setUTCDate(startOfWeek.getUTCDate() - ((startOfWeek.getUTCDay() + 6) % 7))
  const endOfWeek = new Date(startOfWeek)
  endOfWeek.setUTCDate(endOfWeek.getUTCDate() + 6)
  const bounds = {
    any: ['', ''],
    today: [today, today],
    week: [startOfWeek.toISOString().slice(0, 10), endOfWeek.toISOString().slice(0, 10)],
    month: [today.slice(0, 8) + '01', today.slice(0, 8) + '31'],
    custom: [filters.start, filters.end],
  }[filters.range]
  return rows
    .filter(
      (row) =>
        (!bounds[0] || row.date >= bounds[0]) &&
        (!bounds[1] || row.date <= bounds[1]) &&
        (!filters.clubs.length || filters.clubs.includes(row.club)) &&
        (!filters.stages.length || filters.stages.some((stage) => row.stages.includes(stage))),
    )
    .sort((a, b) =>
      filters.sort === 'latest'
        ? a.order - b.order
        : a.date.localeCompare(b.date) || a.order - b.order,
    )
}
