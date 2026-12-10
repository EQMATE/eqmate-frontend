/**
 * MOCK ONLY (implementation-plan OQ-A): no staff API exists yet.
 * Simulates network latency so loading states are visible. Remove when real endpoints land.
 */
export const MOCK_DELAY_MS = 600

export function mockDelay<T>(value: T, ms = MOCK_DELAY_MS): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms))
}
