import { getEquipment } from '../equipment/catalog'
import { getScoreCase, isScoreRestricted, isScoreScenario } from '../reliability-score/score-data'
import type { ScoreScenario } from '../reliability-score/score-data'
import { bookingCapacity } from './booking'
import type { Booking } from './booking'

const borrowingCases = ['stock-change', 'stock-refresh', 'cart-stock', 'pending-request'] as const

export type BorrowingCase = typeof borrowingCases[number] | ScoreScenario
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

export function currentBookingCapacity(booking: Booking, scenario?: BorrowingCase, submitting = false) {
  const available = bookingCapacity(booking.equipmentId, booking.day, booking.reapplicationOf)
  if (booking.equipmentId !== 'EQ-CAM-442') return available
  const stockConflict = scenario === 'stock-refresh' || (scenario === 'stock-change' && submitting)
  if (stockConflict && booking.day === 26 && booking.start === '09:00' && booking.end === '15:00') return 0
  if (scenario === 'cart-stock') return Math.min(1, available)
  return available
}

export function currentBookingLimit(booking: Booking, scenario?: BorrowingCase, submitting = false) {
  const capacity = currentBookingCapacity(booking, scenario, submitting)
  return Math.min(getEquipment(booking.equipmentId)?.maxPerRequest ?? capacity, capacity)
}

export function getBookingBlock(
  booking: Booking,
  pending: PendingRequest[],
  scenario?: BorrowingCase,
  submitting = false,
): BookingBlock | undefined {
  if (getEquipment(booking.equipmentId)?.permission === 'members-only') {
    return { kind: 'permission', label: 'เฉพาะสมาชิกชมรมเจ้าของอุปกรณ์' }
  }
  if (scoreBlocked(scenario)) return { kind: 'score', label: 'ไม่สามารถส่งคำขอยืมใหม่ได้' }
  if (scenario === 'pending-request' && booking.equipmentId === 'EQ-CAM-442') {
    return { kind: 'pending', label: 'มีคำขอรออนุมัติอยู่แล้ว', requestId: 'TX-PH-002' }
  }
  const existing = pending.find((request) => request.items.some((entry) =>
    entry.equipmentId === booking.equipmentId && entry.day === booking.day
    && entry.start < booking.end && booking.start < entry.end,
  ))
  if (existing) return { kind: 'pending', label: 'มีคำขอรออนุมัติอยู่แล้ว', requestId: existing.id }
  const limit = currentBookingLimit(booking, scenario, submitting)
  if (limit < booking.quantity) {
    return { kind: 'stock', label: limit ? 'จำนวนเปลี่ยน กรุณาปรับลด' : 'ไม่มีอุปกรณ์ว่างในช่วงเวลาที่เลือก', limit }
  }
}
