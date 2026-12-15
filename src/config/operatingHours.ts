/** Operating hours and no-show grace period (plan §2.10 E2-Q1). Change them here, not in the logic. */
export const OPERATING_HOURS = { open: '08:00', close: '17:00' } as const

/** Elapsed hours (nights, weekends, holidays included) after the pickup window ends until the release. */
export const NO_SHOW_GRACE_HOURS = 24
