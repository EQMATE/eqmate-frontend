import { borrowingAccess, guestDailyLimit } from './guest-policy'
import { itemClub } from './submission'
import { getActivities } from './tracking'
import { getEquipment } from '../equipment/catalog'
import { getScoreCase, isScoreRestricted, isScoreScenario } from '../reliability-score/score-data'
import type { ScoreScenario } from '../reliability-score/score-data'
import { bookingCapacity, minutesOfDay } from './booking'
import type { Booking } from './booking'

const borrowingCases = ['stock-change', 'stock-refresh', 'cart-stock', 'pending-request'] as const

export type BorrowingCase = (typeof borrowingCases)[number] | ScoreScenario
export type BookingBlock =
  | { kind: 'permission'; label: string }
  | { kind: 'stock'; label: string; limit: number }
  | { kind: 'pending'; label: string; requestId: string }
  | { kind: 'score'; label: string }

type PendingRequest = { id: string; items: Booking[] }

export function readBorrowingCase(value: string | null) {
  return isScoreScenario(value) ? value : borrowingCases.find((entry) => entry === value)
}

export function borrowingCaseQuery(scenario?: BorrowingCase, fields: Record<string, string> = {}) {
  const params = new URLSearchParams(fields)
  if (scenario) params.set('case', scenario)
  return params.size ? `?${params.toString()}` : ''
}

export function scoreBlocked(scenario?: BorrowingCase) {
  return isScoreRestricted(getScoreCase(scenario ?? null))
}

export function readReservations(excludeRequestId?: string) {
  return getActivities()
    .flatMap((activity) => activity.requests)
    .flatMap((request) => {
      if (
        request.id === excludeRequestId ||
        !request.approved ||
        request.status === 'ยกเลิกแล้ว' ||
        request.status === 'ถูกปฏิเสธ' ||
        request.status === 'คืนแล้ว'
      )
        return []
      return request.items.flatMap((item) => {
        const id = item.equipmentId
        const held = request.pickup ? request.pickup.quantities[id] : request.approved?.[id]
        const quantity = (held ?? 0) - (request.returned?.[id] ?? 0)
        return quantity > 0
          ? [{ ...item, quantity, returnDay: request.returnDay ?? item.returnDay ?? item.day }]
          : []
      })
    })
}

export function guestQuotaError(items: Booking[], reservations = readReservations()) {
  for (const item of items) {
    const club = itemClub(item)
    if (borrowingAccess(item.equipmentId) === 'member') continue
    const requested = items.filter((entry) => itemClub(entry) === club && entry.day === item.day)
    const reserved = reservations.filter(
      (entry) => itemClub(entry) === club && entry.day <= item.day && entry.returnDay >= item.day,
    )
    const quantity = [...requested, ...reserved].reduce((sum, entry) => sum + entry.quantity, 0)
    if (quantity > guestDailyLimit)
      return `${club} · เกินโควตา Guest ${guestDailyLimit} ชิ้นต่อคนต่อวัน รวมรายการที่อนุมัติแล้ว`
  }
}

export function reservationCapacity(
  booking: Booking,
  reservations: ReturnType<typeof readReservations>,
) {
  const reserved = reservations
    .filter(
      (entry) =>
        entry.equipmentId === booking.equipmentId &&
        (entry.day < booking.day || (entry.day === booking.day && entry.start < booking.end)) &&
        (entry.returnDay > booking.day ||
          (entry.returnDay === booking.day && booking.start < entry.end)),
    )
    .reduce((sum, entry) => sum + entry.quantity, 0)
  return Math.max(
    0,
    bookingCapacity(booking.equipmentId, booking.day, booking.reapplicationOf) - reserved,
  )
}

export function currentBookingCapacity(
  booking: Booking,
  scenario?: BorrowingCase,
  submitting = false,
  reservations = readReservations(),
) {
  let available = Infinity
  const lastDay = booking.returnDay ?? booking.day
  for (let day = booking.day; day <= lastDay; day++) {
    available = Math.min(
      available,
      reservationCapacity(
        {
          ...booking,
          day,
          start: day === booking.day ? booking.start : '00:00',
          end: day === lastDay ? booking.end : '24:00',
        },
        reservations,
      ),
    )
  }
  if (booking.equipmentId !== 'EQ-CAM-442') return available
  const stockConflict = scenario === 'stock-refresh' || (scenario === 'stock-change' && submitting)
  if (stockConflict && booking.day === 26 && booking.start === '09:00' && booking.end === '15:00')
    return 0
  if (scenario === 'cart-stock') return Math.min(1, available)
  return available
}

export function currentBookingLimit(
  booking: Booking,
  scenario?: BorrowingCase,
  submitting = false,
  reservations = readReservations(),
) {
  const capacity = currentBookingCapacity(booking, scenario, submitting, reservations)
  const access = borrowingAccess(booking.equipmentId)
  if (access === 'blocked') return 0
  const limit = access === 'member' ? capacity : guestDailyLimit
  return Math.min(getEquipment(booking.equipmentId)?.maxPerRequest ?? capacity, capacity, limit)
}

export function clubBookingDays(booking: Booking) {
  if (borrowingAccess(booking.equipmentId) !== 'member') return 1
  const club = getEquipment(booking.equipmentId)?.club
  if (club === 'ชมรมดนตรี') return 1
  if (!club || club === 'ชมรมถ่ายภาพ') return 3
}

export function durationError(booking: Booking, returnDay: number) {
  const days = returnDay - booking.day
  if (days > 0 && borrowingAccess(booking.equipmentId) !== 'member')
    return 'Guest ต้องคืนอุปกรณ์ภายในวันเดียวกัน'
  const clubDays = clubBookingDays(booking)
  if (clubDays !== undefined && days >= clubDays)
    return clubDays === 1 ? 'ชมรมกำหนดให้คืนภายในวันเดียวกัน' : `ชมรมให้ยืมสูงสุด ${clubDays} วัน`
  const maxDuration = getEquipment(booking.equipmentId)?.maxDuration
  const minutes = 1440 * days + minutesOfDay(booking.end) - minutesOfDay(booking.start)
  if (maxDuration === '6 ชั่วโมง' && minutes > 360) return 'ยืมได้สูงสุด 6 ชั่วโมง กรุณาปรับช่วงเวลา'
  if (maxDuration === '7 วัน' && minutes > 10080) return 'ยืมได้สูงสุด 7 วัน กรุณาปรับช่วงเวลา'
}

export function getBookingBlock(
  booking: Booking,
  pending: PendingRequest[],
  scenario?: BorrowingCase,
  submitting = false,
  reservations = readReservations(),
): BookingBlock | undefined {
  if (borrowingAccess(booking.equipmentId) === 'blocked') {
    return { kind: 'permission', label: 'เฉพาะสมาชิกชมรมเจ้าของอุปกรณ์' }
  }
  const duration = durationError(booking, booking.returnDay ?? booking.day)
  if (duration) return { kind: 'permission', label: duration }
  if (scoreBlocked(scenario)) return { kind: 'score', label: 'ไม่สามารถส่งคำขอยืมใหม่ได้' }
  if (scenario === 'pending-request' && booking.equipmentId === 'EQ-CAM-442') {
    return { kind: 'pending', label: 'มีคำขอรออนุมัติอยู่แล้ว', requestId: 'TX-PH-002' }
  }
  const existing = pending.find((request) =>
    request.items.some(
      (entry) =>
        entry.equipmentId === booking.equipmentId &&
        (entry.day < (booking.returnDay ?? booking.day) ||
          (entry.day === (booking.returnDay ?? booking.day) && entry.start < booking.end)) &&
        ((entry.returnDay ?? entry.day) > booking.day ||
          ((entry.returnDay ?? entry.day) === booking.day && booking.start < entry.end)),
    ),
  )
  if (existing) return { kind: 'pending', label: 'มีคำขอรออนุมัติอยู่แล้ว', requestId: existing.id }
  const limit = currentBookingLimit(booking, scenario, submitting, reservations)
  if (limit < booking.quantity) {
    return {
      kind: 'stock',
      label: limit ? 'จำนวนเปลี่ยน กรุณาปรับลด' : 'ไม่มีอุปกรณ์ว่างในช่วงเวลาที่เลือก',
      limit,
    }
  }
}
