import { getEquipment, photographyClub, searchableEquipment } from '../equipment/catalog'
import { reapplicationCase, type Booking } from './booking'
import {
  borrowingCaseQuery,
  getBookingBlock,
  guestQuotaError,
  readReservations,
  type BorrowingCase,
} from './booking-policy'
import { demoNow, getPendingRequests, type TrackedRequest } from './tracking'

export function getRejectedRequestOptions(request: TrackedRequest, scenario?: BorrowingCase) {
  const first = request.items[0]
  const item = getEquipment(first?.equipmentId)
  const isReapplication =
    request.id === reapplicationCase.originalId &&
    first?.equipmentId === reapplicationCase.equipmentId
  const caseQuery = borrowingCaseQuery(scenario)
  if (!first || !item) {
    return {
      days: [],
      alternatives: [],
      bookingPath: '/member/equipment' + caseQuery,
      isReapplication,
    }
  }

  const sameDay = (request.returnDay ?? first.returnDay ?? first.day) === first.day
  const canPrefill = request.items.length === 1 && sameDay
  const reservations = readReservations()
  const pending = getPendingRequests()
  const today = new Date(demoNow + 7 * 3_600_000).getUTCDate()
  const available = (booking: Booking) =>
    booking.day >= today &&
    !getBookingBlock(booking, pending, scenario, false, reservations) &&
    !guestQuotaError([booking], reservations)
  const firstDay = Math.max(1, Math.min(first.day - 3, 24))
  const options = Array.from({ length: 7 }, (_, index) => {
    const day = firstDay + index
    return {
      day,
      available:
        day !== first.day &&
        available({
          ...first,
          day,
          returnDay: undefined,
          reapplicationOf: isReapplication ? request.id : undefined,
        }),
    }
  })
  const alternatives = searchableEquipment
    .filter(
      (candidate) =>
        candidate.category === item.category &&
        (candidate.club ?? photographyClub) !== request.club &&
        sameDay &&
        available({
          ...first,
          equipmentId: candidate.id,
          returnDay: undefined,
          reapplicationOf: undefined,
        }),
    )
    .slice(0, 2)
  const bookingPath = canPrefill
    ? `/member/equipment/${item.id}/availability${borrowingCaseQuery(scenario, isReapplication ? { reapply: request.id } : {})}`
    : '/member/equipment' + caseQuery
  return { days: canPrefill ? options : [], alternatives, bookingPath, isReapplication }
}
