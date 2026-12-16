import { useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import GuarantorField from '../../features/borrowing/components/GuarantorField'
import { requiresGuarantor, validGuarantor } from '../../features/borrowing/guest-policy'
import BookingCalendarGrid from '../../features/borrowing/components/BookingCalendarGrid'
import MemberFlowHeading from '../../components/common/MemberFlowHeading'
import basketIcon from '../../assets/member/cart/basket.svg'
import externalIcon from '../../assets/member/detail/booking-external.svg'
import locationIcon from '../../assets/member/detail/booking-location.svg'
import scheduleIcon from '../../assets/member/review/schedule.svg'
import { endTimes, isReviewFields, startTimes } from '../../features/borrowing/booking'
import type { Booking, ReviewFields } from '../../features/borrowing/booking'
import { readReservations, guestQuotaError, borrowingCaseQuery, getBookingBlock, readBorrowingCase } from '../../features/borrowing/booking-policy'
import type { BorrowingCase } from '../../features/borrowing/booking-policy'
import { groupItems, isBookingList } from '../../features/borrowing/submission'
import { getPendingRequests } from '../../features/borrowing/tracking'
import { getEquipment } from '../../features/equipment/catalog'

type BookingWindow = Pick<Booking, 'day' | 'start' | 'end'>

function sameWindow(first: BookingWindow, second: BookingWindow) {
  return first.day === second.day && first.start === second.start && first.end === second.end
}

export default function CartBorrowFormPage() {
  const location = useLocation()
  const [params] = useSearchParams()
  const scenario = readBorrowingCase(params.get('case'))
  const cartPath = `/member/cart${borrowingCaseQuery(scenario)}`
  const state: unknown = location.state

  if (typeof state !== 'object' || state === null || !('items' in state) || !isBookingList(state.items)) {
    return (
      <>
        <MemberFlowHeading title="กรอกคำขอยืม" backTo={cartPath} backLabel="กลับไปที่ตะกร้า" />
        <div className="member-booking-content">
          <p className="member-catalog-empty">ยังไม่ได้เลือกอุปกรณ์สำหรับส่งคำขอ</p>
          <Link to={cartPath}>กลับไปที่ตะกร้า</Link>
        </div>
      </>
    )
  }

  const items = state.items
  const cartItems = 'cartItems' in state && isBookingList(state.cartItems) ? state.cartItems : items
  const fields = 'reviewFields' in state && isReviewFields(state.reviewFields) ? state.reviewFields : { title: '', reason: '', accepted: false }
  return <CartRequestForm key={location.key} items={items} cartItems={cartItems} fields={fields} scenario={scenario} />
}

function CartRequestForm({ items, cartItems, fields, scenario }: {
  items: Booking[]
  cartItems: Booking[]
  fields: ReviewFields
  scenario?: BorrowingCase
}) {
  const navigate = useNavigate()
  const [reviewFields, setReviewFields] = useState(fields)
  const [override, setOverride] = useState<BookingWindow | null>(null)
  const caseQuery = borrowingCaseQuery(scenario)
  const cartPath = `/member/cart${caseQuery}`
  const window = override ?? items[0]
  const mixedWindows = !override && items.some((item) => !sameWindow(item, window))
  const bookings = override ? items.map((item) => ({ ...item, ...override })) : items
  const cartState = { items: cartItems, reviewFields, bookingWindows: bookings }
  const pending = getPendingRequests()
  const reservations = readReservations()
  const blocked = bookings.flatMap((booking) => {
    const block = getBookingBlock(booking, pending, scenario, false, reservations)
    return block ? [{ booking, block }] : []
  })
  const groups = groupItems(items)
  const total = items.reduce((sum, item) => sum + item.quantity, 0)
  const schedulePreview = mixedWindows
    ? bookings.map((booking) => ({ booking, key: booking.equipmentId, name: getEquipment(booking.equipmentId)?.name }))
    : [{ booking: window, key: 'shared', name: undefined }]
  const pickupLocations = new Set(items.map((item) =>
    getEquipment(item.equipmentId)?.location ?? 'ห้องชมรมถ่ายภาพ อาคารกิจกรรม',
  ))
  const needsGuarantor = requiresGuarantor(bookings)
  const quotaError = guestQuotaError(bookings, reservations)
  const canReview = !quotaError && (!needsGuarantor || validGuarantor(reviewFields.guarantor ?? ''))
    && !blocked.length && reviewFields.accepted
    && Boolean(reviewFields.title.trim()) && reviewFields.reason.trim().length >= 10

  return (
    <>
      <MemberFlowHeading title="กรอกคำขอยืม" backTo={cartPath} backLabel="กลับไปที่ตะกร้า" backState={cartState}
        actions={
          <div className="member-cart-header-actions">
            <Link to={cartPath} state={cartState} className="member-cart-count" aria-label={`กลับตะกร้า อุปกรณ์ที่เลือก ${total} ชิ้น`}>
              <img src={basketIcon} alt="" />{total}
            </Link>
          </div>
        }
      />
      <form className="member-booking-content member-booking-form member-cart-request-form" onSubmit={(event) => {
        event.preventDefault()
        const currentPending = getPendingRequests()
        if (!canReview || bookings.some((booking) => getBookingBlock(booking, currentPending, scenario))) return
        navigate(`/member/borrow/review${caseQuery}`, {
          state: { items: bookings, cartItems, origin: 'cart', source: 'cart-form', reviewFields },
        })
      }}>
        <section className="member-booking-panel member-review-selection">
          <div className="member-section-title">
            <h2>รายการที่เลือกไว้</h2><Link to={cartPath} state={cartState}>แก้ไข</Link>
          </div>
          {Array.from(groups, ([club, entries]) => (
            <div className="member-review-group" key={club}>
              <h3>{club}</h3>
              {entries.map((entry) => (
                <div className="member-review-item" key={entry.equipmentId}>
                  <span>{getEquipment(entry.equipmentId)?.name}</span><strong>×{entry.quantity}</strong>
                </div>
              ))}
            </div>
          ))}
          {groups.size > 1 && <p className="member-review-split">ระบบจะแยกคำขอยืมตามชมรมเจ้าของอุปกรณ์โดยอัตโนมัติ</p>}
        </section>
        <section className="member-booking-panel member-cart-request-window">
          <h2>เลือกช่วงเวลาใช้งาน</h2>
          <div className="member-booking-fields">
            <label>เวลาเริ่มต้น
              <select value={mixedWindows ? '' : window.start} onChange={(event) => setOverride({
                day: window.day, start: event.target.value, end: window.end,
              })}>
                {mixedWindows && <option value="" disabled>ตามรายการที่เลือก</option>}
                {startTimes.map((time) => <option key={time}>{time}</option>)}
              </select>
            </label>
            <label>เวลาสิ้นสุด
              <select value={mixedWindows ? '' : window.end} onChange={(event) => setOverride({
                day: window.day, start: window.start, end: event.target.value,
              })}>
                {mixedWindows && <option value="" disabled>ตามรายการที่เลือก</option>}
                {endTimes.map((time) => <option key={time}>{time}</option>)}
              </select>
            </label>
          </div>
          <div className="member-review-heading"><img src={scheduleIcon} alt="" /><h3>พฤศจิกายน 2026</h3></div>
          <BookingCalendarGrid day={mixedWindows ? undefined : window.day}
            capacity={day => items.every(item => !getBookingBlock({
              ...item, day, start: window.start, end: window.end,
            }, pending, scenario, false, reservations))}
            onSelect={day => setOverride({ day, start: window.start, end: window.end })} />
          <small>จำนวนว่างในปฏิทินอ้างอิงช่วง {window.start}–{window.end} น.</small>
        </section>
        <section className="member-booking-panel member-cart-request-details">
          <h2>ส่งคำขอยืมอุปกรณ์</h2>
          {schedulePreview.map(({ booking, key, name }) => (
            <div key={key}>
              {name && <strong>{name}</strong>}
              <dl className="member-booking-facts">
                <div><dt>วันที่รับอุปกรณ์</dt><dd>{booking.day}/11/26 · {booking.start} น.</dd></div>
                <div><dt>วันที่คืนอุปกรณ์</dt><dd>{booking.day}/11/26 · {booking.end} น.</dd></div>
              </dl>
              <small>ระยะเวลา {Number(booking.end.slice(0, 2)) - Number(booking.start.slice(0, 2))} ชั่วโมง · ภายในวันเดียวกัน</small>
            </div>
          ))}
          <div className="member-review-total member-detail-name">
            <div><strong>จำนวนรวมในตะกร้า</strong><p>{items.length} รายการจาก {groups.size} ชมรม · แก้จำนวนได้ที่ตะกร้า</p></div>
            <b>{total} ชิ้น</b>
          </div>
          {Array.from(pickupLocations, (location) => (
            <div className="member-booking-location" key={location}>
              <img src={locationIcon} alt="" /><div><strong>จุดรับ–คืน</strong><p>{location}</p></div>
              {!location.startsWith('ยังไม่ระบุ') && (
                <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`} target="_blank" rel="noreferrer"
                  aria-label={`เปิดแผนที่ ${location}`}><img src={externalIcon} alt="" /></a>
              )}
            </div>
          ))}
          {needsGuarantor && <GuarantorField value={reviewFields.guarantor ?? ''}
            onChange={guarantor => setReviewFields({ ...reviewFields, guarantor })} />}
          {quotaError && <p role="alert">{quotaError}</p>}
          <label>ชื่อกิจกรรมที่นำอุปกรณ์ไปใช้
            <input required value={reviewFields.title} onChange={(event) => setReviewFields({ ...reviewFields, title: event.target.value })} />
          </label>
          <label>เหตุผลและวัตถุประสงค์ในการยืม
            <textarea required minLength={10} value={reviewFields.reason} onChange={(event) => setReviewFields({ ...reviewFields, reason: event.target.value })} />
          </label>
          <small>กรุณาระบุรายละเอียดอย่างน้อย 10 ตัวอักษร</small>
          <label className="member-booking-terms">
            <input type="checkbox" required checked={reviewFields.accepted} onChange={(event) => setReviewFields({ ...reviewFields, accepted: event.target.checked })} />
            ฉันอ่านและยอมรับเงื่อนไขการยืม–คืนของชมรม และจะดูแลอุปกรณ์ตลอดระยะเวลาที่ยืม
          </label>
          {!!blocked.length && (
            <ul className="member-cart-block" role="status">
              {blocked.map(({ booking, block }) => (
                <li key={booking.equipmentId}>{getEquipment(booking.equipmentId)?.name} · {block.label}</li>
              ))}
            </ul>
          )}
        </section>
        <div className="member-flow-actions">
          <Link to={cartPath} state={cartState}>กลับไปที่ตะกร้า</Link>
          <button className="member-flow-primary" disabled={!canReview}>ส่งคำขอยืม</button>
        </div>
      </form>
    </>
  )
}
