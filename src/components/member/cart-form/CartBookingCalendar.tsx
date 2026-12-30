import { cn } from '../../../utils/cn'
import type { Booking } from '../../../features/borrowing/booking'
import { durationError } from '../../../features/borrowing/booking-policy'
import { calendarDays, muted } from './shared'
import type { BookingBlock } from './shared'

export default function CartBookingCalendar({
  editing,
  pickingReturn,
  pickupDay,
  returnDay,
  windowDay = pickupDay,
  mixedWindows = false,
  compact = false,
  canSelectWindow,
  firstSelectableDay,
  blockFor,
  onSelectDay,
  capacityFor,
}: {
  editing: Booking[]
  pickingReturn: boolean
  pickupDay: number
  returnDay: number
  windowDay?: number
  mixedWindows?: boolean
  compact?: boolean
  canSelectWindow?: (day: number, returnDay: number) => boolean
  firstSelectableDay: number
  blockFor: (item: Booking) => BookingBlock | undefined
  onSelectDay: (day: number) => void
  capacityFor?: (item: Booking) => number
}) {
  return (
    <div
      role="group"
      aria-label={compact ? (pickingReturn ? 'เลือกวันคืน' : 'เลือกวันรับ') : 'ปฏิทินพฤศจิกายน 2569'}
      className={cn('grid grid-cols-7 text-center', compact ? 'gap-1' : 'gap-y-0.5')}
    >
      {['จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส', 'อา'].map((name) => (
        <span
          key={name}
          aria-hidden
          className={cn(
            compact
              ? 'grid h-6 place-items-center text-[11px] font-semibold text-ink-muted'
              : cn('pb-1 text-xs', muted),
          )}
        >
          {name}
        </span>
      ))}
      {Array.from({ length: 6 }, (_, index) => (
        <span key={`blank-${index}`} aria-hidden />
      ))}
      {calendarDays.map((day) => {
        const receive = (pickingReturn || !mixedWindows) && day === pickupDay
        const returns = !mixedWindows && (compact || !pickingReturn) && day === returnDay
        const between =
          !compact && !mixedWindows && !pickingReturn && day > windowDay && day < returnDay
        const past = day < firstSelectableDay
        const candidate = {
          day: pickingReturn && day >= pickupDay ? pickupDay : day,
          returnDay: day,
        }
        const isOver =
          !compact &&
          pickingReturn &&
          day >= pickupDay &&
          editing.some((item) => durationError({ ...item, ...candidate }, day))
        const blocks = editing.map((item) => blockFor({ ...item, ...candidate }))
        const stock = !past && blocks.some((block) => block?.kind === 'stock')
        const available =
          !past &&
          blocks.every((block) => !block) &&
          (canSelectWindow?.(candidate.day, candidate.returnDay) ?? true)
        const selected = receive || returns
        const capacity =
          available && capacityFor && editing.length === 1
            ? capacityFor({ ...editing[0], ...candidate })
            : undefined
        const label =
          receive && returns
            ? 'รับ·คืน'
            : receive
              ? 'รับ'
              : returns
                ? 'คืน'
                : isOver
                  ? 'เกินสิทธิ์'
                  : stock
                    ? 'เต็ม'
                    : capacity !== undefined
                      ? `ว่าง ${capacity}`
                      : ''
        return (
          <button
            type="button"
            key={day}
            aria-label={`${day} พฤศจิกายน 2569 ${label || (available ? 'ว่าง' : 'เลือกไม่ได้')}`}
            aria-pressed={selected}
            disabled={!available && (compact || !selected)}
            className={cn(
              compact
                ? 'grid min-h-[38px] place-content-center rounded-xl text-sm leading-4 font-semibold'
                : 'tap grid min-h-[46px] place-content-center text-[15px] leading-4 font-semibold',
              selected && (!compact || available)
                ? 'rounded-xl bg-accent text-white'
                : between
                  ? 'bg-accent-soft text-accent-strong'
                  : isOver
                    ? 'rounded-xl bg-[repeating-linear-gradient(135deg,#f2f4fa_0_4px,white_4px_8px)] text-[#777f94]'
                    : stock
                      ? 'rounded-xl bg-[#fae8e6] text-[#a8231e]'
                      : !available
                        ? compact
                          ? 'text-ink-muted opacity-50'
                          : 'text-[#a3a6b2]'
                        : '',
            )}
            onClick={() => {
              if (!available) return
              onSelectDay(day)
            }}
          >
            {day}
            {label && (
              <small
                className={cn(
                  'text-[10px] leading-3',
                  !selected && capacity !== undefined && 'text-[#1c6b36]',
                )}
              >
                {label}
              </small>
            )}
          </button>
        )
      })}
    </div>
  )
}
