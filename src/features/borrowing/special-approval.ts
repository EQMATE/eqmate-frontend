import type { Equipment } from '../equipment/catalog'

export const specialApprovalEnabled = false

export function requiresSpecialApproval(item: Pick<Equipment, 'permission'> | undefined) {
  return specialApprovalEnabled && item?.permission === 'special'
}
