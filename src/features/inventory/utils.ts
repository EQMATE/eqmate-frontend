import type { ChipTone } from '../../components/ui/Chip'
import type { AvailabilityStatus, EquipmentDetail, EquipmentItem } from './types'

/** Detail route per tracking type (Figma: trackable → `1:5423`, pool → `1:5243`). */
export function equipmentDetailPath(item: EquipmentItem): string {
  return item.trackingType === 'pool'
    ? `/staff/stock/pools/${item.id}`
    : `/staff/stock/trackables/${item.id}`
}

type Counts = Pick<EquipmentItem, 'totalUnits' | 'availableUnits' | 'damagedUnits' | 'repairUnits'>

/** Every unit is ชำรุด / ส่งซ่อม: nothing is lent, but the item is not "หมด" (§2.7, round B follow-up 8). */
export function isAllDamaged(item: Counts): boolean {
  return item.totalUnits > 0 && item.damagedUnits + item.repairUnits === item.totalUnits
}

/** หมด: nothing available, and not because every unit is damaged. Reserved / borrowed units stay หมด. */
export function isOutOfStock(item: Counts): boolean {
  return item.availableUnits === 0 && !isAllDamaged(item)
}

/** Chip colour per status (`1:5104` success, `1:5112` danger, others brand). */
export function statusTone(status: AvailabilityStatus): ChipTone {
  if (status === 'available') return 'success'
  if (status === 'out') return 'danger'
  return 'brand'
}

export type DeleteCheck = { ok: boolean; label: string }

/**
 * Delete-dialog checklist (`1:5675`). Only the passing borrow/issue lines and the failing
 * reservation line are designed; the other wordings follow the same pattern.
 */
export function getDeleteChecks(item: EquipmentDetail): DeleteCheck[] {
  const unit = item.unitLabel
  return [
    item.borrowedUnits === 0
      ? { ok: true, label: 'ไม่มีรายการยืมที่ Active' }
      : { ok: false, label: `มีรายการยืมที่ Active ${item.borrowedUnits} ${unit}` },
    item.openIssueCount === 0
      ? { ok: true, label: 'ไม่มีปัญหาที่ยังไม่ปิด' }
      : { ok: false, label: `มีปัญหาที่ยังไม่ปิด ${item.openIssueCount} รายการ` },
    item.reservedUnits === 0
      ? { ok: true, label: 'ไม่มีคำขอที่จองไว้' }
      : {
          ok: false,
          label: `มีคำขอที่จองไว้ ${item.reservedUnits} ${unit} (${item.reservedRequestCount} คำขอ)`,
        },
  ]
}

/** Lot price chip text: "1,280 บาท" (th-TH grouping) or "ไม่มีราคา" when no price is recorded. */
export function formatLotPrice(unitPrice: number | null): string {
  return unitPrice === null ? 'ไม่มีราคา' : `${unitPrice.toLocaleString('th-TH')} บาท`
}

/** Whether the typed confirmation matches the item code (trimmed, case-insensitive). */
export function matchesConfirmCode(typed: string, code: string): boolean {
  return typed.trim().toUpperCase() === code.toUpperCase()
}
