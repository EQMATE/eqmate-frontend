import type { ReactNode } from 'react'
import calendarIcon from '../../../assets/member/review/calendar.svg'
import clockIcon from '../../../assets/member/home/Schedule.svg'
import scheduleIcon from '../../../assets/member/review/schedule.svg'
import externalIcon from '../../../assets/member/detail/booking-external.svg'
import locationIcon from '../../../assets/member/detail/booking-location.svg'
import { getClubReturnPoint, getEquipment } from '../../equipment/catalog'
import { minutesOfDay, type Booking } from '../booking'

type BookingScheduleProps = {
  items: Booking[]
  showDuration?: boolean
  edit?: ReactNode
  returnDay?: number
  actualPickup?: { confirmedAt?: number }
  title?: string
  pickupUntil?: string
  pickupLocation?: string
}

type BorrowingWindow = {
  day: number
  returnDay: number
  start: string
  end: string
  locations: Set<string>
  equipment: string[]
}

function formatDuration(start: string, end: string, days: number) {
  const total = days * 1440 + minutesOfDay(end) - minutesOfDay(start)
  const hours = Math.floor(total / 60)
  const minutes = total % 60
  return [hours && `${hours} ชั่วโมง`, minutes && `${minutes} นาที`].filter(Boolean).join(' ')
}

export default function BookingSchedule({
  items,
  showDuration = false,
  edit,
  returnDay,
  actualPickup,
  title = 'วันและเวลาที่ยืม',
  pickupUntil,
  pickupLocation,
}: BookingScheduleProps) {
  const windows = new Map<string, BorrowingWindow>()
  const confirmed = actualPickup?.confirmedAt ? new Date(actualPickup.confirmedAt) : undefined
  const pickupDate =
    confirmed &&
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Bangkok',
      day: '2-digit',
      month: '2-digit',
      year: '2-digit',
    }).format(confirmed)
  const pickupTime =
    confirmed &&
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Bangkok',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).format(confirmed)

  for (const { equipmentId, day, start, end, returnDay: itemReturnDay } of items) {
    const item = getEquipment(equipmentId)
    const location = pickupLocation ?? getClubReturnPoint(item?.club)
    const dueDay = returnDay ?? itemReturnDay ?? day
    const key = JSON.stringify([day, dueDay, start, end])
    const name = item?.name ?? equipmentId
    const existing = windows.get(key)
    if (existing) {
      existing.equipment.push(name)
      existing.locations.add(location)
    } else {
      windows.set(key, {
        day,
        returnDay: dueDay,
        start,
        end,
        locations: new Set([location]),
        equipment: [name],
      })
    }
  }

  return (
    <section className="member-booking-panel member-review-schedule">
      <div className="member-section-title">
        <div className="member-review-heading">
          <img src={scheduleIcon} alt="" />
          <h2>{title}</h2>
        </div>
        {edit}
      </div>
      {Array.from(windows, ([key, { day, returnDay, start, end, locations, equipment }]) => {
        const date = `${day}/11/26`
        const dateTime = `2026-11-${String(day).padStart(2, '0')}`
        const returnDateTime = `2026-11-${String(returnDay).padStart(2, '0')}`
        return (
          <div className="member-review-window" key={key}>
            {windows.size > 1 && (
              <h3 className="member-review-window-items">{equipment.join(' · ')}</h3>
            )}
            <dl className="member-review-times">
              <div>
                <dt>{actualPickup ? (confirmed ? 'เวลารับจริง' : 'สถานะการรับ') : pickupUntil ? 'ช่วงเวลารับ' : 'วันที่รับอุปกรณ์'}</dt>
                {confirmed ? (
                  <>
                    <dd>
                      <img src={calendarIcon} alt="" />
                      <time dateTime={confirmed.toISOString()}>{pickupDate}</time>
                    </dd>
                    <dd>
                      <img src={clockIcon} alt="" />
                      <time dateTime={confirmed.toISOString()}>{pickupTime} น.</time>
                    </dd>
                  </>
                ) : actualPickup ? (
                  <dd>รับอุปกรณ์แล้ว</dd>
                ) : (
                  <>
                    <dd>
                      <img src={calendarIcon} alt="" />
                      <time dateTime={dateTime}>{date}</time>
                    </dd>
                    <dd>
                      <img src={clockIcon} alt="" />
                      <time dateTime={`${dateTime}T${start}`}>
                        {start}
                        {pickupUntil && `–${pickupUntil}`} น.
                      </time>
                    </dd>
                  </>
                )}
              </div>
              <div>
                <dt>วันที่คืนอุปกรณ์</dt>
                <dd>
                  <img src={calendarIcon} alt="" />
                  <time dateTime={returnDateTime}>{returnDay}/11/26</time>
                </dd>
                <dd>
                  <img src={clockIcon} alt="" />
                  <time dateTime={`${returnDateTime}T${end}`}>{end} น.</time>
                </dd>
              </div>
            </dl>
            {showDuration && (
              <p className="member-review-duration">
                ระยะเวลา {formatDuration(start, end, returnDay - day)}
                {returnDay === day && ' · ภายในวันเดียวกัน'}
              </p>
            )}
            {Array.from(locations, (location) => (
              <div key={location} className="member-booking-location">
                <img src={locationIcon} alt="" />
                <div>
                  <strong>จุดรับ–คืน</strong>
                  <p>{location}</p>
                </div>
                {!location.startsWith('ยังไม่ระบุ') && (
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`เปิดแผนที่ ${location}`}
                  >
                    <img src={externalIcon} alt="" />
                  </a>
                )}
              </div>
            ))}
          </div>
        )
      })}
    </section>
  )
}
