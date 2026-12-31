import { expect, test } from 'vitest'
import {
  applyScore,
  bangkok,
  clubTotals,
  DEFAULT_RULES,
  formatDay,
  initials,
  isOverdue,
  overdueLabel,
  scoreDelta,
  systemTotals,
} from '../features/super-admin/rules'
import { createSeed } from '../features/super-admin/seed'

const due = bangkok('2026-12-18T16:00')
const MINUTE = 60_000
const HOUR = 60 * MINUTE

test.each([
  ['early', -HOUR, 0.1],
  ['exactly on time', 0, 0.1],
  ['one millisecond late', 1, 0],
  ['exactly 15 minutes', 15 * MINUTE, 0],
  ['just over 15 minutes', 15 * MINUTE + 1, -0.1],
  ['exactly 1 hour', HOUR, -0.1],
  ['just over 1 hour', HOUR + 1, -0.2],
  ['exactly 24 hours', 24 * HOUR, -0.2],
  ['just over 24 hours', 24 * HOUR + 1, -0.5],
  ['exactly 72 hours', 72 * HOUR, -0.5],
  ['just over 72 hours', 72 * HOUR + 1, -1],
])('return %s gives the points of its band', (_label, late, points) => {
  expect(scoreDelta(due, due + late, DEFAULT_RULES)).toBe(points)
})

test('the bands follow the central rules when they change', () => {
  const rules = { ...DEFAULT_RULES, graceMinutes: 30, lateUpTo1h: 0.3 }
  expect(scoreDelta(due, due + 30 * MINUTE, rules)).toBe(0)
  expect(scoreDelta(due, due + 31 * MINUTE, rules)).toBe(-0.3)
})

test('a score stays between 0.0 and 5.0 with one decimal', () => {
  expect(applyScore(4.5, -0.2)).toBe(4.3)
  expect(applyScore(5, 0.1)).toBe(5)
  expect(applyScore(0.4, -1)).toBe(0)
})

test('correcting a returned loan takes its earlier points back first', () => {
  expect(applyScore(4.6, 0.1, -0.2)).toBe(4.9)
})

test('the sample data adds up to the totals of the design', () => {
  const state = createSeed()
  expect(systemTotals(state)).toEqual({
    total: 270,
    ready: 199,
    borrowed: 45,
    broken: 20,
    archived: 6,
  })
  const clubs = clubTotals(state)
  expect(clubs[0]).toMatchObject({ name: 'สโมสรนักศึกษา', total: 92 })
  expect(clubs.every((club) => club.total === club.ready + club.borrowed + club.broken)).toBe(true)
})

test('overdue loans show hours below one day and whole days after', () => {
  const labels = createSeed()
    .loans.filter((loan) => isOverdue(loan))
    .map((loan) => [loan.id, overdueLabel(loan)])
  expect(Object.fromEntries(labels)).toEqual({
    'TX-PH-009': 'เกิน 1 วัน',
    'TX-SM-019': 'เกิน 2 วัน',
    'TX-HK-007': 'เกิน 17 ชม.',
  })
})

test('days are read in Bangkok time and avatars skip vowels', () => {
  expect(formatDay(bangkok('2026-12-21T00:30'))).toBe('21 ธ.ค.')
  expect(initials('กันต์ธีร์ มีสุข')).toBe('กน')
})
