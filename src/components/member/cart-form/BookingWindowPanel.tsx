import type { ReactNode } from 'react'
import { Info } from 'lucide-react'
import { cn } from '../../../utils/cn'
import type { Booking } from '../../../features/borrowing/booking'
import { clubBookingDays } from '../../../features/borrowing/booking-policy'
import { getEquipment } from '../../../features/equipment/catalog'
import BookingTimeDropdown from './BookingTimeDropdown'
import CartBookingCalendar from './CartBookingCalendar'
import { dateLabel, firstSelectableDay, hasInvalidTime, panel, sameWindow } from './shared'
import type { BookingBlock, BookingWindow } from './shared'

/** The one "วันที่ รับ–คืน" panel for every Member page that picks a borrowing window. */
export default function BookingWindowPanel({
  editing,
  scope,
  brief = false,
  draftPickup,
  onDraftPickup,
  onChange,
  blockFor,
  capacityFor,
  children,
  footer,
}: {
  editing: Booking[]
  /** Whose limits the info strip describes, usually the club name. */
  scope: string
  /** Hides the hints that explain the calendar itself. */
  brief?: boolean
  /** Pickup day already tapped while the return day is still missing. */
  draftPickup: number | undefined
  onDraftPickup: (day: number | undefined) => void
  onChange: (change: Partial<BookingWindow>) => void
  blockFor: (item: Booking) => BookingBlock | undefined
  capacityFor?: (item: Booking) => number
  children?: ReactNode
  footer?: ReactNode
}) {
  const window = editing[0]
  const pickingReturn = draftPickup !== undefined
  const pickupDay = draftPickup ?? window.day
  const returnDay = window.returnDay ?? window.day
  const mixedWindows = editing.some((item) => !sameWindow(item, window))
  const maxDays = Math.min(...editing.map((item) => clubBookingDays(item) ?? 30))
  const hourLimited = editing.some(
    (item) => getEquipment(item.equipmentId)?.maxDuration === '6 ชั่วโมง',
  )
  const sameDayBookings = editing.filter((item) => (item.returnDay ?? item.day) === item.day)
  const invalidTimes = editing.some(hasInvalidTime)

  function selectDay(day: number) {
    if (pickingReturn && day >= pickupDay) {
      onChange({ day: pickupDay, returnDay: day })
      onDraftPickup(undefined)
    } else if (maxDays === 1) onChange({ day, returnDay: day })
    else onDraftPickup(day)
  }

  return (
    <section className={panel}>
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xl font-semibold">
          วันที่ <span className="font-normal text-[#7b8499]">รับ–คืน</span>
        </h2>
        <strong className="text-sm">พ.ย. 2569</strong>
      </div>
      {children}
      <p className="flex items-start gap-2 rounded-[14px] bg-accent-soft px-3 py-2.5 text-[13px] leading-5 text-accent-strong">
        <Info size={15} className="mt-0.5 shrink-0" aria-hidden />
        <span>
          {scope}
          {maxDays < 30
            ? ` ยืมได้สูงสุด ${maxDays === 1 ? '1 วัน (คืนภายในวันเดียวกัน)' : `${maxDays} วัน`}`
            : ' · เลือกวันรับและวันคืนอุปกรณ์'}
          {hourLimited && ' · อุปกรณ์บางรายการยืมได้สูงสุด 6 ชั่วโมง'}
          {pickingReturn
            ? ' · เลือกวันคืน'
            : !brief && maxDays < 30
              ? ' · วันที่ลายขีดคือเกินสิทธิ์ของชมรมนี้'
              : ''}
        </span>
      </p>
      <CartBookingCalendar
        editing={editing}
        pickingReturn={pickingReturn}
        pickupDay={pickupDay}
        returnDay={returnDay}
        windowDay={window.day}
        mixedWindows={mixedWindows}
        firstSelectableDay={firstSelectableDay}
        blockFor={blockFor}
        capacityFor={capacityFor}
        onSelectDay={selectDay}
      />
      <div className="mt-0.5 grid grid-cols-2 gap-2">
        <BookingTimeDropdown
          label="เวลารับ"
          caption={`รับ · ${dateLabel(pickupDay)}`}
          value={mixedWindows ? '' : window.start}
          isUnavailable={(start) => sameDayBookings.some((item) => start >= item.end)}
          invalid={invalidTimes}
          onSelect={(start) => onChange({ start })}
        />
        <BookingTimeDropdown
          label="เวลาคืน"
          caption={pickingReturn ? 'คืน · เลือกวันที่' : `คืน · ${dateLabel(returnDay)}`}
          value={mixedWindows ? '' : window.end}
          isUnavailable={(end) => sameDayBookings.some((item) => end <= item.start)}
          invalid={invalidTimes}
          onSelect={(end) => onChange({ end })}
        />
      </div>
      {sameDayBookings.length > 0 && (!brief || invalidTimes) && (
        <p
          role={invalidTimes ? 'alert' : undefined}
          className={cn(
            'flex items-start gap-2 rounded-xl px-3 py-2 text-xs',
            invalidTimes
              ? 'bg-tone-danger-bg text-tone-danger'
              : 'bg-accent-soft text-accent-strong',
          )}
        >
          <Info size={15} className="shrink-0" aria-hidden />
          รับและคืนวันเดียวกัน ต้องเลือกเวลาคืนหลังเวลารับ
        </p>
      )}
      {footer && <div className="grid gap-3 text-[13px]">{footer}</div>}
    </section>
  )
}
