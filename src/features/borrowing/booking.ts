import { OPERATING_HOURS } from '../../config/operatingHours'
import { getEquipment } from '../equipment/catalog'

export type Booking = {
  equipmentId: string
  day: number
  returnDay?: number
  start: string
  end: string
  quantity: number
  reapplicationOf?: string
}

export type BorrowingDraft = Booking & {
  title: string
  reason: string
  guarantor?: string
}

export type ReviewFields = Pick<BorrowingDraft, 'title' | 'reason' | 'guarantor'> & {
  accepted: boolean
}

export const minimumBorrowReasonLength = 40

export function isReviewFields(value: unknown): value is ReviewFields {
  return (
    typeof value === 'object' &&
    value !== null &&
    'title' in value &&
    typeof value.title === 'string' &&
    'reason' in value &&
    typeof value.reason === 'string' &&
    (!('guarantor' in value) || typeof value.guarantor === 'string') &&
    'accepted' in value &&
    typeof value.accepted === 'boolean'
  )
}

export const reapplicationCase = {
  originalId: 'TX-PH-004',
  activityId: 'ACT-261125-03',
  equipmentId: 'EQ-TRI-102',
  availableDay: 26,
  title: 'บันทึกภาพกิจกรรมนักศึกษา',
  reason: 'ใช้ถ่ายภาพและบันทึกเสียงกิจกรรมนักศึกษาภายในมหาวิทยาลัย',
} as const

export const startTimes = ['09:00', '10:00']
export const endTimes = ['15:00', '16:00']

const toMinutes = (time: string) => {
  const [hour, minute] = time.split(':').map(Number)
  return hour * 60 + minute
}

/** 30-minute slots across the same pickup/return hours Staff uses (OPERATING_HOURS). */
export const bookingTimeSlots = Array.from(
  { length: (toMinutes(OPERATING_HOURS.close) - toMinutes(OPERATING_HOURS.open)) / 30 + 1 },
  (_, index) => {
    const minutes = toMinutes(OPERATING_HOURS.open) + index * 30
    return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${minutes % 60 === 0 ? '00' : '30'}`
  },
)

export function minutesOfDay(time: string) {
  const [hour, minute] = time.split(':').map(Number)
  return hour * 60 + minute
}

export function formatDuration(start: string, end: string, days: number) {
  const total = days * 1440 + minutesOfDay(end) - minutesOfDay(start)
  const hours = Math.floor(total / 60)
  const minutes = total % 60
  return [hours && `${hours} ชั่วโมง`, minutes && `${minutes} นาที`].filter(Boolean).join(' ')
}

export function bookingCapacity(equipmentId: string, day: number, reapplicationOf?: string) {
  if (
    equipmentId === reapplicationCase.equipmentId &&
    reapplicationOf === reapplicationCase.originalId
  )
    return day === reapplicationCase.availableDay ? 1 : 0
  const item = getEquipment(equipmentId)
  if (!item || day < 1 || day > 30) return 0
  if (equipmentId === 'EQ-TRI-102' && day >= 29) return 3
  if (equipmentId === 'EQ-CAM-442' && day === 21) return 0
  // The 26 November snapshot includes TX-PH-003. Its approval is deducted dynamically.
  if (equipmentId === 'EQ-CAM-442' && day === 26) return item.available + 1
  return item.available
}

export function equipmentQuantityError(booking: Booking) {
  const item = getEquipment(booking.equipmentId)
  if (item?.maxPerRequest !== undefined && booking.quantity > item.maxPerRequest)
    return `${item.name} · ยืมได้สูงสุด ${item.maxPerRequest} ชิ้นต่อคำขอ`
}

export function bookingLimit(equipmentId: string, day: number, reapplicationOf?: string) {
  const item = getEquipment(equipmentId)
  const capacity = bookingCapacity(equipmentId, day, reapplicationOf)
  return Math.min(item?.maxPerRequest ?? capacity, capacity)
}

export function editBookingLimit(requestId: string, item: Booking, day: number) {
  const limit = bookingLimit(item.equipmentId, day, item.reapplicationOf)
  if (requestId === 'TX-MU-001' && item.equipmentId === 'EQ-AUD-122') {
    if (day === 25) return 0
    if (day === 27) return Math.min(limit, 1)
  }
  return limit
}

export function isBooking(value: unknown): value is Booking {
  if (typeof value !== 'object' || !value) return false
  if (
    !('equipmentId' in value) ||
    !('day' in value) ||
    !('start' in value) ||
    !('end' in value) ||
    !('quantity' in value)
  )
    return false
  const { equipmentId, day, start, end, quantity } = value
  const reapplicationOf = 'reapplicationOf' in value ? value.reapplicationOf : undefined
  if (reapplicationOf !== undefined && reapplicationOf !== reapplicationCase.originalId)
    return false
  return (
    typeof equipmentId === 'string' &&
    Boolean(getEquipment(equipmentId)) &&
    typeof day === 'number' &&
    Number.isInteger(day) &&
    day >= 1 &&
    day <= 30 &&
    (!('returnDay' in value) ||
      value.returnDay === undefined ||
      (typeof value.returnDay === 'number' &&
        Number.isInteger(value.returnDay) &&
        value.returnDay >= day &&
        value.returnDay <= 30)) &&
    typeof start === 'string' &&
    bookingTimeSlots.includes(start) &&
    typeof end === 'string' &&
    bookingTimeSlots.includes(end) &&
    typeof quantity === 'number' &&
    Number.isInteger(quantity) &&
    quantity > 0
  )
}

export function isBorrowingDraft(value: unknown): value is BorrowingDraft {
  return (
    isBooking(value) &&
    (!('guarantor' in value) || typeof value.guarantor === 'string') &&
    'title' in value &&
    typeof value.title === 'string' &&
    Boolean(value.title.trim()) &&
    'reason' in value &&
    typeof value.reason === 'string' &&
    value.reason.trim().length >= 10
  )
}

const cartKey = 'eqmate-member-cart'

export function readCart(): Booking[] {
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem(cartKey) ?? '[]')
    return Array.isArray(saved) ? saved.filter(isBooking) : []
  } catch {
    return []
  }
}

export function writeCart(items: Booking[]) {
  sessionStorage.setItem(cartKey, JSON.stringify(items))
}
