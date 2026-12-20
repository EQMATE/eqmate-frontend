import '../../styles/member-request.css'
import { useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import GuarantorField from '../../features/borrowing/components/GuarantorField'
import { borrowingAccess, requiresGuarantor, validGuarantor } from '../../features/borrowing/guest-policy'
import BookingCalendarGrid from '../../features/borrowing/components/BookingCalendarGrid'
import MemberFlowHeading from '../../components/common/MemberFlowHeading'
import basketIcon from '../../assets/member/cart/basket.svg'
import BookingSchedule from '../../features/borrowing/components/BookingSchedule'
import EquipmentThumb from '../../components/member/EquipmentThumb'
import scheduleIcon from '../../assets/member/review/schedule.svg'
import { endTimes, isReviewFields, startTimes } from '../../features/borrowing/booking'
import type { Booking, ReviewFields } from '../../features/borrowing/booking'
import { readReservations, guestQuotaError, borrowingCaseQuery, getBookingBlock, readBorrowingCase } from '../../features/borrowing/booking-policy'
import type { BorrowingCase } from '../../features/borrowing/booking-policy'
import { groupItems, isBookingList, itemClub } from '../../features/borrowing/submission'
import { getPendingRequests } from '../../features/borrowing/tracking'
import { getEquipment } from '../../features/equipment/catalog'

type BookingWindow = Pick<Booking, 'day' | 'returnDay' | 'start' | 'end'>

function sameWindow(first: BookingWindow, second: BookingWindow) {
  return first.day === second.day && (first.returnDay ?? first.day) === (second.returnDay ?? second.day) && first.start === second.start && first.end === second.end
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
  const [bookings, setBookings] = useState(items)
  const groups = groupItems(bookings)
  const [club, setClub] = useState(itemClub(items[0]))
  const [shared, setShared] = useState(groups.size === 1)
  const editing = shared ? bookings : groups.get(club)!
  const window = editing[0]
  const mixedWindows = editing.some(item => !sameWindow(item, window))
  function updateWindow(change: Partial<BookingWindow>) {
    setBookings(current => current.map(item => {
      if (!shared && itemClub(item) !== club) return item
      const next = { ...item, ...change }
      if (change.day !== undefined) next.returnDay = Math.max(change.day, item.returnDay ?? change.day)
      return next
    }))
  }
  function toggleShared() {
    if (!shared) setBookings(current => current.map(item => ({
      ...item, day: window.day, start: window.start, end: window.end, returnDay: window.returnDay,
    })))
    setShared(!shared)
  }
  const caseQuery = borrowingCaseQuery(scenario)
  const cartPath = `/member/cart${caseQuery}`
  const cartState = { items: cartItems, reviewFields, bookingWindows: bookings }
  const pending = getPendingRequests()
  const reservations = readReservations()
  const blocked = bookings.flatMap((booking) => {
    const block = getBookingBlock(booking, pending, scenario, false, reservations)
    return block ? [{ booking, block }] : []
  })
  const total = items.reduce((sum, item) => sum + item.quantity, 0)
  const firstReturnDay = Math.max(...editing.map(item => item.day))
  const limits = new Set(editing.flatMap(item => {
    const duration = getEquipment(item.equipmentId)?.maxDuration
    return [
      ...(duration ? [`ยืมได้สูงสุด ${duration}`] : []),
      ...(borrowingAccess(item.equipmentId) !== 'member' ? ['Guest คืนภายในวันเดียวกัน'] : []),
    ]
  }))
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
            <h2>{total} ชิ้น <span className="text-slate-500">· {groups.size} ชมรม</span></h2><Link to={cartPath} state={cartState}>แก้ไข</Link>
          </div>
          <p>ตั้งวันรับและวันคืนตามเงื่อนไขของแต่ละชมรม</p>
          {Array.from(groups, ([club, entries]) => (
            <div className="member-review-group" key={club}>
              <h3>{club}</h3>
              {entries.map((entry) => (
                <div className="member-review-item" key={entry.equipmentId}>
                  <EquipmentThumb image={getEquipment(entry.equipmentId)?.image} alt="" className="size-12" />
                  <span className="flex-1">{getEquipment(entry.equipmentId)?.name}<small className="block text-slate-500">{entry.day}–{entry.returnDay ?? entry.day} พ.ย. · {entry.start}–{entry.end} น.</small></span><strong>×{entry.quantity}</strong>
                </div>
              ))}
            </div>
          ))}
          {groups.size > 1 && <p className="member-review-split">ระบบจะแยกคำขอยืมตามชมรมเจ้าของอุปกรณ์โดยอัตโนมัติ</p>}
        </section>
        <section className="member-booking-panel member-cart-request-window">
          <h2>วันที่รับ–คืน</h2>
          {groups.size > 1 && <>
            <button type="button" className="request-shared-switch" role="switch" aria-checked={shared} onClick={toggleShared}>
              ใช้วันเดียวกันทุกชมรม <span aria-hidden="true">{shared ? 'เปิด' : 'ปิด'}</span>
            </button>
            {!shared && <div className="request-tabs" role="group" aria-label="ตั้งวันของชมรม">
              {Array.from(groups.keys(), name => <button type="button" key={name} aria-pressed={club === name} onClick={() => setClub(name)}>{name}</button>)}
            </div>}
          </>}
          <p className="rounded-xl bg-indigo-50 p-3 text-sm text-indigo-900">
            {Array.from(limits).join(' · ') || 'เลือกวันรับและวันคืนอุปกรณ์'}
          </p>
          <div className="member-booking-fields">
            <label>เวลาเริ่มต้น
              <select value={mixedWindows ? '' : window.start} onChange={(event) => updateWindow({ start: event.target.value })}>
                {mixedWindows && <option value="" disabled>ตามรายการที่เลือก</option>}
                {startTimes.map((time) => <option key={time}>{time}</option>)}
              </select>
            </label>
            <label>เวลาสิ้นสุด
              <select value={mixedWindows ? '' : window.end} onChange={(event) => updateWindow({ end: event.target.value })}>
                {mixedWindows && <option value="" disabled>ตามรายการที่เลือก</option>}
                {endTimes.map((time) => <option key={time}>{time}</option>)}
              </select>
            </label>
          </div>
          <div className="member-review-heading"><img src={scheduleIcon} alt="" /><h3>พฤศจิกายน 2026</h3></div>
          <BookingCalendarGrid day={mixedWindows ? undefined : window.day}
            capacity={day => editing.every(item => !getBookingBlock({
              ...item, day, returnDay: Math.max(day, item.returnDay ?? day), start: window.start, end: window.end,
            }, pending, scenario, false, reservations))}
            onSelect={day => updateWindow({ day })} />
          <label>วันคืนอุปกรณ์
            <select value={mixedWindows ? '' : window.returnDay ?? window.day} onChange={event => updateWindow({ returnDay: Number(event.target.value) })}>
              {mixedWindows && <option value="" disabled>ตามรายการที่เลือก</option>}
              {Array.from({ length: 31 - firstReturnDay }, (_, index) => index + firstReturnDay).map(day =>
                <option key={day} value={day}>{day} พฤศจิกายน 2569</option>)}
            </select>
          </label>
          <small>จำนวนว่างในปฏิทินอ้างอิงช่วง {window.start}–{window.end} น.</small>
        </section>
        {Array.from(groups, ([name, entries], index) => (
          <BookingSchedule key={name} items={entries} showDuration title={`คำขอ ${index + 1} · ${name}`} />
        ))}
        <section className="member-booking-panel member-cart-request-details">
          <h2>ยืมไปใช้ทำอะไร</h2>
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
          <button className="member-flow-primary" disabled={!canReview}>ตรวจทานคำขอยืม</button>
        </div>
      </form>
    </>
  )
}
