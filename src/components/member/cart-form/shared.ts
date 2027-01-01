import type { Booking } from '../../../features/borrowing/booking'
import type { getBookingBlock } from '../../../features/borrowing/booking-policy'
import { demoNow } from '../../../features/borrowing/tracking'

export type BookingWindow = Pick<Booking, 'day' | 'returnDay' | 'start' | 'end'>

export type BookingBlock = NonNullable<ReturnType<typeof getBookingBlock>>

export function sameWindow(first: BookingWindow, second: BookingWindow) {
  return (
    first.day === second.day &&
    (first.returnDay ?? first.day) === (second.returnDay ?? second.day) &&
    first.start === second.start &&
    first.end === second.end
  )
}

export function hasInvalidTime(item: Booking) {
  return (item.returnDay ?? item.day) === item.day && item.start >= item.end
}

export function dateLabel(day: number) {
  return `${['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'][(day - 1) % 7]} ${day}`
}

export const panel = 'grid gap-3 rounded-[26px] bg-white p-4'
export const soft = 'bg-[#f0f2f9]'
export const muted = 'text-[#5b6478]'
export const pill =
  'inline-flex min-h-[22px] items-center rounded-full bg-accent-soft px-2 text-[11px] text-accent-strong'

export const calendarDays = Array.from({ length: 30 }, (_, index) => index + 1)

/** Today in Bangkok. Earlier days cannot be picked. */
export const firstSelectableDay = Number(
  new Intl.DateTimeFormat('en', { timeZone: 'Asia/Bangkok', day: 'numeric' }).format(demoNow),
)
