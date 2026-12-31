/** Display helpers of the return screens (round E3), kept out of the component files (fast refresh). */
import { MOCK_TODAY } from '../../services/mockToday'
import { daysBetween, formatNumericDate } from '../../utils/date'
import type { Handover, ReturnCondition } from './handoverTypes'

/**
 * "14/3/2569 (เกิน 2 วัน)" (`1:1633`), computed from the due date and mock today (D-Q5). Not overdue:
 * "(ครบกำหนดวันนี้)" / "(เหลือ N วัน)", the request-list wording (round D).
 * A closed loan is measured against its actual return date (BP-9): days late at return, else the date only.
 */
export function dueText({ returnDate, returned }: Pick<Handover, 'returnDate' | 'returned'>, today = MOCK_TODAY): string {
  const days = daysBetween(returnDate, returned?.date ?? today)
  if (returned && days <= 0) return formatNumericDate(returnDate)
  const suffix = days > 0 ? `เกิน ${days} วัน` : days === 0 ? 'ครบกำหนดวันนี้' : `เหลือ ${-days} วัน`
  return `${formatNumericDate(returnDate)} (${suffix})`
}

/**
 * Selected style of a condition chip (not designed; solid fill like the other selected chips): ปกติ
 * success, ชำรุด warning, สูญหาย danger, หมด brand.
 */
export const conditionSelected: Record<ReturnCondition, string> = {
  normal: 'border-status-success bg-status-success text-text-on-brand',
  damaged: 'border-status-warning-deep bg-status-warning-deep text-text-on-brand',
  lost: 'border-status-danger-text bg-status-danger-text text-text-on-brand',
  'used-up': 'border-brand-primary bg-brand-primary text-text-on-brand',
}
