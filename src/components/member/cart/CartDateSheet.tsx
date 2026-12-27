import { useState } from 'react'
import { ChevronLeft, ChevronRight, Clock, Info } from 'lucide-react'
import { bookingTimeSlots, type Booking } from '../../../features/borrowing/booking'
import { clubBookingDays } from '../../../features/borrowing/booking-policy'
import { demoNow } from '../../../features/borrowing/tracking'
import { getEquipment } from '../../../features/equipment/catalog'
import CartBookingCalendar, { calendarDays } from '../cart-form/CartBookingCalendar'
import type { CartBlock } from './CartIssueAction'

const firstDay = Number(
  new Intl.DateTimeFormat('en', { timeZone: 'Asia/Bangkok', day: 'numeric' }).format(demoNow),
)
const weekdays = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.']

export default function CartDateSheet({
  entry,
  club,
  clubItems,
  blockFor,
  onSave,
  onClose,
}: {
  entry: Booking
  club: string
  clubItems: Booking[]
  blockFor: (booking: Booking) => CartBlock
  onSave: (bookings: Booking[]) => boolean
  onClose: () => void
}) {
  const [start, setStart] = useState(entry.start)
  const [end, setEnd] = useState(entry.end)
  const canMove = (items: Booking[], day: number, returnDay: number) =>
    day >= firstDay &&
    (day < returnDay || (day === returnDay && start < end)) &&
    items.every((item) => !blockFor({ ...item, day, returnDay, start, end }))
  const nextDay = (items: Booking[]) =>
    calendarDays.find((day) => day >= entry.day && canMove(items, day, day)) ?? entry.day
  const [scope, setScope] = useState<'club' | 'one'>('club')
  const [pickup, setPickup] = useState(() => nextDay(clubItems))
  const [returnDay, setReturnDay] = useState(pickup)
  const [pickingReturn, setPickingReturn] = useState(false)
  const items = scope === 'club' ? clubItems : [entry]
  const total = items.reduce((sum, item) => sum + item.quantity, 0)
  const clubTotal = clubItems.reduce((sum, item) => sum + item.quantity, 0)
  const maxDays = Math.min(...items.map((item) => clubBookingDays(item) ?? Infinity))
  const valid = canMove(items, pickup, returnDay)
  const range = pickup === returnDay ? pickup : `${pickup}–${returnDay}`
  const name = getEquipment(entry.equipmentId)?.name ?? 'รายการนี้'

  return (
    <div className="grid min-w-0 gap-3">
      <div
        className="grid grid-cols-2 rounded-full bg-sunken p-1"
        role="group"
        aria-label="รายการที่เปลี่ยนวัน"
      >
        {(['club', 'one'] as const).map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={option === scope}
            className="min-h-10 rounded-full px-1 text-[13px] font-semibold text-ink-muted aria-pressed:bg-white aria-pressed:text-ink aria-pressed:shadow-sm"
            onClick={() => {
              setScope(option)
              const day = nextDay(option === 'club' ? clubItems : [entry])
              setPickup(day)
              setReturnDay(day)
              setPickingReturn(false)
            }}
          >
            {option === 'club' ? `ทั้ง${club} · ${clubTotal} ชิ้น` : `เฉพาะ${name}`}
          </button>
        ))}
      </div>
      <p className="flex min-h-[52px] items-center gap-2 rounded-[14px] bg-accent-soft px-3 py-2 text-xs leading-[18px] text-accent-strong">
        <Info aria-hidden size={15} className="shrink-0" />
        <span>
          {scope === 'club' ? `ย้ายอุปกรณ์ ${total} ชิ้นไปวันเดียวกัน` : `เปลี่ยนวันเฉพาะ${name}`}
          {Number.isFinite(maxDays) && ` · ยืมได้สูงสุด ${maxDays} วัน`}
        </span>
      </p>
      <div className="flex items-center justify-between">
        <button
          type="button"
          disabled
          aria-label="เดือนก่อนหน้า"
          className="grid size-8 place-items-center rounded-full bg-sunken text-ink-muted opacity-50"
        >
          <ChevronLeft aria-hidden size={17} />
        </button>
        <h3 className="text-[15px] font-semibold">พฤศจิกายน 2569</h3>
        <button
          type="button"
          disabled
          aria-label="เดือนถัดไป"
          className="grid size-8 place-items-center rounded-full bg-sunken text-ink-muted opacity-50"
        >
          <ChevronRight aria-hidden size={17} />
        </button>
      </div>
      <CartBookingCalendar
        compact
        editing={items.map((item) => ({ ...item, start, end }))}
        pickupDay={pickup}
        returnDay={returnDay}
        pickingReturn={pickingReturn}
        firstSelectableDay={firstDay}
        blockFor={blockFor}
        canSelectWindow={(day, endDay) => day < endDay || start < end}
        onSelectDay={(day) => {
          const useReturn = pickingReturn && day >= pickup
          if (!useReturn) setPickup(day)
          setReturnDay(day)
          setPickingReturn(!useReturn)
        }}
      />
      <div className="grid grid-cols-2 gap-2.5">
        {[
          { label: 'รับ', day: pickup, time: start, onChange: setStart },
          { label: 'คืน', day: returnDay, time: end, onChange: setEnd },
        ].map(({ label, day, time, onChange }) => (
          <label
            key={label}
            className="relative flex min-h-[66px] flex-col justify-center rounded-[18px] bg-sunken px-3.5"
          >
            <span className="text-xs text-ink-muted">
              {label} · {weekdays[new Date(2026, 10, day).getDay()]} {day}
            </span>
            <select
              aria-label={`เวลา${label}`}
              className="w-full appearance-none bg-transparent pr-6 text-xl font-semibold text-ink"
              value={time}
              onChange={(event) => onChange(event.target.value)}
            >
              {bookingTimeSlots.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
            <Clock
              aria-hidden
              size={16}
              className="pointer-events-none absolute right-3.5 top-[25px]"
            />
          </label>
        ))}
      </div>
      <button
        type="button"
        disabled={!valid}
        className="min-h-14 rounded-full bg-accent px-4 font-semibold text-white disabled:bg-sunken disabled:text-ink-muted"
        onClick={() => {
          if (onSave(items.map((item) => ({ ...item, day: pickup, returnDay, start, end }))))
            onClose()
        }}
      >
        {valid ? `ย้าย ${total} ชิ้นไป ${range} พ.ย.` : 'เลือกวันและเวลาที่ว่าง'}
      </button>
    </div>
  )
}
