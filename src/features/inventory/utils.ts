import type { ChipTone } from '../../components/ui/Chip'
import type { AvailabilityStatus, EquipmentItem } from './types'

/** Detail route per tracking type (Figma: trackable → `1:5423`, pool → `1:5243`). */
export function equipmentDetailPath(item: EquipmentItem): string {
  return item.trackingType === 'pool' ? `/staff/stock/pools/${item.id}` : `/staff/stock/trackables/${item.id}`
}

/** Chip colour per status (`1:5104` success, `1:5112` danger, others brand). */
export function statusTone(status: AvailabilityStatus): ChipTone {
  if (status === 'available') return 'success'
  if (status === 'out') return 'danger'
  return 'brand'
}
