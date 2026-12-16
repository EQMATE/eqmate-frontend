/**
 * MOCK ONLY (implementation-plan §2.6): the "today" of every mock dataset, 10 มี.ค. 2569.
 * New records and date limits use it instead of the real clock.
 */
export const MOCK_TODAY = '2026-03-10'

/** MOCK ONLY: the "now" time of mock today (calendar red line, Figma `1:5884` ≈ 11:24). */
export const MOCK_NOW_TIME = '11:24'

/** MOCK ONLY: mock "now" as a local date-time, the clock of the no-show rule. */
export const MOCK_NOW = `${MOCK_TODAY}T${MOCK_NOW_TIME}`
