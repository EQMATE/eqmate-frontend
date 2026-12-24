import type { RequestedItem, ReviewVariant } from './types'

/**
 * "All Available" only when every requested instance of every item is available
 * (implementation-plan §2.4). An empty request falls back to the manual check.
 */
export function getReviewVariant(items: RequestedItem[]): ReviewVariant {
  const allAvailable =
    items.length > 0 && items.every((item) => item.availableQuantity >= item.requestedQuantity)
  return allAvailable ? 'all-available' : 'check-and-approve'
}
