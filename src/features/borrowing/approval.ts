import type { RejectPayload, ReviewItem } from './types'

/** The most a staff member can approve for one line: never more than requested or available. */
export function maxApprovable(item: ReviewItem): number {
  return Math.max(0, Math.min(item.requestedQuantity, item.availableQuantity))
}

/** Starting quantities: as much of each request as is available (Figma: 2 of 3 → "4 จาก 5 ชิ้น"). */
export function initialApprovals(items: ReviewItem[]): Record<string, number> {
  return Object.fromEntries(items.map((item) => [item.id, maxApprovable(item)]))
}

export type ApprovalTotals = { requested: number; approved: number; full: boolean }

export function approvalTotals(items: ReviewItem[], quantities: Record<string, number>): ApprovalTotals {
  const requested = items.reduce((sum, item) => sum + item.requestedQuantity, 0)
  const approved = items.reduce((sum, item) => sum + (quantities[item.id] ?? 0), 0)
  return { requested, approved, full: requested > 0 && approved === requested }
}

/** Reject-sheet validation (implementation-plan §6): the details text is required (`1:2603` "* จำเป็น"). */
export function validateReject(payload: RejectPayload): { details?: string } {
  return payload.details.trim() ? {} : { details: 'กรุณาระบุรายละเอียดเหตุผลที่ปฏิเสธ' }
}

export const REJECT_REASONS = [
  'อุปกรณ์ไม่ว่างในช่วงเวลา',
  'เกินจำนวนที่กำหนด',
  'ไม่มีสิทธิ์ยืมข้ามชมรม',
  'ข้อมูลกิจกรรมไม่ครบ',
  'มีรายการค้างคืน',
  'อื่น ๆ',
] as const
