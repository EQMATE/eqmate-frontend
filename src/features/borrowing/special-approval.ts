import type { Equipment } from '../equipment/catalog'

/**
 * ปิด flow อนุมัติพิเศษ (และผู้รับรอง) ไว้ก่อนทุกหน้า ทุกบทบาท โค้ดเดิมยังอยู่ครบ
 * เปิดกลับด้วยการเปลี่ยนเป็น true ที่นี่ที่เดียว การยืมข้ามชมรมแบบปกติไม่เกี่ยวกับสวิตช์นี้
 */
export const specialApprovalEnabled: boolean = false

export function requiresSpecialApproval(item: Pick<Equipment, 'permission'> | undefined) {
  return specialApprovalEnabled && item?.permission === 'special'
}
