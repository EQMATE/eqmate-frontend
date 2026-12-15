/**
 * The no-show rule (plan §2.10 E2-Q1), pure: pickup date = borrow date; the pickup window ends at
 * closing time that day; the release deadline is NO_SHOW_GRACE_HOURS elapsed hours later. Every screen
 * derives its no-show state from here, so a record never stores it. Times are local "YYYY-MM-DDTHH:mm"
 * strings and compare as text.
 */
import { NO_SHOW_GRACE_HOURS, OPERATING_HOURS } from '../config/operatingHours'

/** `open`: window not ended; `grace`: ไม่มารับ, still reserved and collectible; `expired`: to be released. */
export type PickupPhase = 'open' | 'grace' | 'expired'

const minutesUtc = (dateTime: string) => Date.parse(`${dateTime.slice(0, 16)}:00Z`) / 60_000

function addHours(dateTime: string, hours: number): string {
  return new Date((minutesUtc(dateTime) + hours * 60) * 60_000).toISOString().slice(0, 16)
}

export function pickupWindowEnd(borrowDate: string): string {
  return `${borrowDate}T${OPERATING_HOURS.close}`
}

export function releaseDeadline(borrowDate: string): string {
  return addHours(pickupWindowEnd(borrowDate), NO_SHOW_GRACE_HOURS)
}

export function pickupPhase(borrowDate: string, now: string): PickupPhase {
  if (now >= releaseDeadline(borrowDate)) return 'expired'
  return now >= pickupWindowEnd(borrowDate) ? 'grace' : 'open'
}

/** A not-handed-over record in its grace period: listed as ไม่มารับ, its stock still reserved. */
export function isNoShow(record: { status: string; borrowDate: string }, now: string): boolean {
  return record.status === 'waiting' && pickupPhase(record.borrowDate, now) === 'grace'
}

/** Time since the pickup window ended, "18 ชม. 24 นาที". */
export function overdueText(borrowDate: string, now: string): string {
  const minutes = Math.max(0, minutesUtc(now) - minutesUtc(pickupWindowEnd(borrowDate)))
  return `${Math.floor(minutes / 60)} ชม. ${minutes % 60} นาที`
}

/** Whether the pickup window of a borrow date has ended: such a request can no longer be approved (E2b-Q7). */
export function pickupWindowEnded(borrowDate: string, now: string): boolean {
  return pickupPhase(borrowDate.slice(0, 10), now) !== 'open'
}

/** PROPOSAL (new UI text): why an ended request cannot be approved (E2b-Q7). */
export const APPROVAL_WINDOW_ENDED = `เลยเวลารับของวันยืมแล้ว (หลัง ${OPERATING_HOURS.close} น.) จึงอนุมัติไม่ได้ แต่ยังปฏิเสธคำขอได้`

/** How an automatically released record reads (E2b-Q8); a staff ไม่มารับ keeps the staff wording. */
export const AUTO_RELEASE_TEXT = 'ระบบคืนยอดจองอัตโนมัติ เพราะไม่มารับภายในกำหนด'

export const PICKUP_WINDOW_LABEL = `${OPERATING_HOURS.open}–${OPERATING_HOURS.close}`

/** The approved pickup notice (E2b-Q3), word for word. */
export const PICKUP_NOTICE = `กรุณามารับอุปกรณ์ในเวลาทำการ (${PICKUP_WINDOW_LABEL}) หากไม่มารับภายใน ${NO_SHOW_GRACE_HOURS} ชั่วโมงหลังหมดเวลารับ ระบบจะเปลี่ยนสถานะคำขอเป็น "ไม่มารับ" และคืนยอดจองเข้าคลังโดยอัตโนมัติ`
