import BorrowTermsDialog from '../../components/member/cart-form/BorrowTermsDialog'
import { requiresSpecialApproval } from '../../features/borrowing/special-approval'
import MemberOriginLink from '../../components/member/MemberOriginLink'
import GuarantorField from '../../features/borrowing/components/GuarantorField'
import {
  borrowingAccess,
  validGuarantor,
} from '../../features/borrowing/guest-policy'
import BookingCalendarGrid from '../../features/borrowing/components/BookingCalendarGrid'
import MemberFlowHeading from '../../components/common/MemberFlowHeading'
import { useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import eligibleIcon from '../../assets/member/cart/eligible.svg'
import calendarIcon from '../../assets/member/review/schedule.svg'
import bookingBattery from '../../assets/member/detail/booking-battery.png'
import locationIcon from '../../assets/member/detail/booking-location.svg'
import externalIcon from '../../assets/member/detail/booking-external.svg'
import AvailabilityPicker from '../../features/borrowing/components/AvailabilityPicker'
import { getClubReturnPoint, getEquipment, photographyClub } from '../../features/equipment/catalog'
import {
  endTimes,
  isBooking,
  isBorrowingDraft,
  isReviewFields,
  minimumBorrowReasonLength,
  readCart,
  reapplicationCase,
  startTimes,
  writeCart,
} from '../../features/borrowing/booking'
import {
  readReservations,
  borrowingCaseQuery,
  currentBookingCapacity,
  currentBookingLimit,
  getBookingBlock,
  readBorrowingCase,
} from '../../features/borrowing/booking-policy'
import type { BorrowingCase } from '../../features/borrowing/booking-policy'
import { getPendingRequests } from '../../features/borrowing/tracking'
import type { Booking, BorrowingDraft, ReviewFields } from '../../features/borrowing/booking'

const sampleDay = 26
const quickDays = [sampleDay, 27]

export default function EquipmentAvailabilityPage() {
  const { equipmentId } = useParams()
  const item = getEquipment(equipmentId)
  const [params] = useSearchParams()
  const scenario = readBorrowingCase(params.get('case'))
  const reapplication =
    equipmentId === reapplicationCase.equipmentId &&
    params.get('reapply') === reapplicationCase.originalId
  const { state } = useLocation()
  const catalogSearch: unknown = state?.catalogSearch
  const candidateDay: unknown = state?.selectedDay
  const selectedDay =
    typeof candidateDay === 'number' &&
    Number.isInteger(candidateDay) &&
    candidateDay >= 1 &&
    candidateDay <= 30
      ? candidateDay
      : undefined
  const candidate: unknown = state?.draft
  const draft =
    isBorrowingDraft(candidate) && candidate.equipmentId === equipmentId ? candidate : undefined
  const reviewFields: unknown = state?.reviewFields
  const fields = draft && isReviewFields(reviewFields) ? reviewFields : undefined
  const retryCandidate: unknown = state?.retryBooking
  const retryBooking =
    isBooking(retryCandidate) &&
    retryCandidate.equipmentId === equipmentId &&
    (retryCandidate.returnDay ?? retryCandidate.day) === retryCandidate.day
      ? retryCandidate
      : undefined
  const retryFields: unknown = state?.retryFields
  const retry = retryBooking
    ? {
        booking: retryBooking,
        fields: isReviewFields(retryFields)
          ? { title: retryFields.title, reason: retryFields.reason }
          : undefined,
      }
    : undefined

  if (!item || borrowingAccess(item.id) === 'blocked') {
    return (
      <section className="member-booking-content member-availability">
        <h1>{item ? 'เฉพาะสมาชิกชมรม' : 'ไม่พบอุปกรณ์'}</h1>
        <Link to={`/member/equipment${item ? `/${item.id}` : ''}${borrowingCaseQuery(scenario)}`}>
          ย้อนกลับ
        </Link>
      </section>
    )
  }

  return (
    <BookingCalendar
      key={item.id}
      item={item}
      draft={draft}
      fields={fields}
      retry={retry}
      reapplication={reapplication}
      scenario={scenario}
      cartIntent={!reapplication && params.get('intent') === 'cart'}
      selectedDay={selectedDay}
      catalogSearch={typeof catalogSearch === 'string' ? catalogSearch : undefined}
    />
  )
}

function BookingCalendar({
  item,
  draft,
  fields,
  retry,
  reapplication,
  scenario,
  cartIntent,
  selectedDay,
  catalogSearch,
}: {
  item: NonNullable<ReturnType<typeof getEquipment>>
  draft?: BorrowingDraft
  fields?: ReviewFields
  retry?: { booking: Booking; fields?: Pick<ReviewFields, 'title' | 'reason'> }
  reapplication: boolean
  scenario?: BorrowingCase
  cartIntent: boolean
  selectedDay?: number
  catalogSearch?: string
}) {
  const navigate = useNavigate()
  const initialBooking = draft ?? retry?.booking
  const [day, setDay] = useState(initialBooking?.day ?? selectedDay ?? sampleDay)
  const [start, setStart] = useState(initialBooking?.start ?? startTimes[0])
  const [end, setEnd] = useState(initialBooking?.end ?? endTimes[0])
  const [quantity, setQuantity] = useState(() => {
    if (!initialBooking) return 1
    return Math.max(
      1,
      Math.min(initialBooking.quantity, currentBookingLimit(initialBooking, scenario)),
    )
  })
  const [title, setTitle] = useState(
    fields?.title ??
      draft?.title ??
      retry?.fields?.title ??
      (reapplication ? reapplicationCase.title : ''),
  )
  const [reason, setReason] = useState(
    fields?.reason ??
      draft?.reason ??
      (retry?.fields?.reason || (reapplication ? reapplicationCase.reason : '')),
  )
  const [guarantor, setGuarantor] = useState(fields?.guarantor ?? draft?.guarantor ?? '')
  const access = borrowingAccess(item.id)
  const needsGuarantor = access === 'guarantor'
  const special = requiresSpecialApproval(item)
  const permission = special || item.permission === 'members-only' ? item.permission : 'normal'
  const termsDialog = useRef<HTMLDialogElement>(null)
  const [accepted, setAccepted] = useState(fields?.accepted ?? Boolean(draft))
  const [cartError, setCartError] = useState(false)
  const reapplicationOf = reapplication ? reapplicationCase.originalId : undefined
  const booking: Booking = { equipmentId: item.id, day, start, end, quantity, reapplicationOf }
  const reservations = readReservations()
  const limit = currentBookingLimit(booking, scenario, false, reservations)
  const capacity = currentBookingCapacity(booking, scenario, false, reservations)
  const block = getBookingBlock(booking, getPendingRequests(), scenario, false, reservations)
  const caseQuery = borrowingCaseQuery(scenario)
  const club = item.club ?? photographyClub
  const location = getClubReturnPoint(club)
  const canSubmit =
    !block &&
    (!needsGuarantor || validGuarantor(guarantor)) &&
    limit > 0 &&
    accepted &&
    Boolean(title.trim()) &&
    reason.trim().length >= minimumBorrowReasonLength

  function selectDay(nextDay: number) {
    if (nextDay === day) return
    setDay(nextDay)
    setQuantity(1)
  }

  function addToCart() {
    if (!limit || block) return
    try {
      writeCart([...readCart().filter((entry) => entry.equipmentId !== item.id), booking])
      navigate(`/member/cart${caseQuery}`)
    } catch {
      setCartError(true)
    }
  }

  return (
    <>
      <MemberFlowHeading
        title={reapplication ? 'กรอกคำขอยืม' : 'ตรวจสอบอุปกรณ์ว่าง'}
        backTo={
          reapplication
            ? `/member/borrowings/${reapplicationOf}`
            : `/member/equipment/${item.id}${caseQuery}`
        }
        backLabel="กลับไปรายละเอียดอุปกรณ์"
        subtitle="Availability Calendar"
        backState={{ catalogSearch }}
      />
      <div className="member-booking-content member-availability">
        {reapplication && <p>ส่งใหม่จาก {reapplicationOf} · คำขอเดิมยังคงถูกปฏิเสธ</p>}
        <section className="member-booking-panel member-availability-summary">
          <div className="member-booking-item">
            <img src={item.id === 'EQ-CAM-442' ? bookingBattery : item.image} alt="" />
            <div>
              <h2>{item.name}</h2>
              <p>
                {club} · {item.category}
              </p>
              <small>#{item.id}</small>
            </div>
          </div>
          {access !== 'member' && (
            <p>
              Guest ของ{club}
              {needsGuarantor && ' · ต้องมีผู้รับรอง'}
            </p>
          )}
          <div className="member-permission" data-permission={permission}>
            {permission === 'normal' && (
              <span>
                <img src={eligibleIcon} alt="" />
              </span>
            )}
            <strong>{special ? 'ต้องรออนุมัติพิเศษ' : 'คุณมีสิทธิ์ส่งคำขอยืม'}</strong>
            <p>
              {special ? 'ผู้ดูแลชมรมจะพิจารณาคำขอ' : 'ชมรมอนุญาตให้คุณส่งคำขอยืมได้'}
            </p>
          </div>
        </section>
        <section className="member-booking-panel member-availability-period">
          <h2>เลือกช่วงเวลาใช้งาน</h2>
          <div className="member-booking-fields">
            <AvailabilityPicker
              label="เวลาเริ่มต้น"
              title="เลือกเวลาเริ่มต้น"
              value={start}
              options={startTimes}
              onSelect={setStart}
            />
            <AvailabilityPicker
              label="เวลาสิ้นสุด"
              title="เลือกเวลาสิ้นสุด"
              value={end}
              options={endTimes}
              onSelect={setEnd}
            />
          </div>
          <h3>
            <img src={calendarIcon} alt="" />
            พฤศจิกายน 2026
          </h3>
          <BookingCalendarGrid
            day={day}
            capacity={(date) =>
              currentBookingCapacity({ ...booking, day: date }, scenario, false, reservations)
            }
            onSelect={selectDay}
          />
          <small>
            ข้อมูลจำลองวันที่ {day} พ.ย. · จำนวนว่างอ้างอิง {start}–{end} น.
          </small>
          <div className="member-booking-location">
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
                aria-label="เปิดจุดรับ–คืนในแผนที่"
              >
                <img src={externalIcon} alt="" />
              </a>
            )}
          </div>
        </section>
        <section className="member-booking-panel">
          <h2>อุปกรณ์ที่ว่าง</h2>
          <p>
            {day} พ.ย. 2026 · {start}–{end}
          </p>
          <strong aria-live="polite">
            {capacity}/{item.total} ชิ้น
          </strong>
          {(block?.kind === 'permission' || (block?.kind === 'stock' && capacity > 0)) && (
            <p role="status">{block.label}</p>
          )}
          {!capacity && <p role="status">ไม่มีอุปกรณ์ว่างในช่วงเวลาที่เลือก</p>}
          {block?.kind === 'pending' && (
            <p role="status">
              {block.label}{' '}
              <a href={`/member/borrowings/${block.requestId}${caseQuery}`}>
                ดูคำขอ {block.requestId}
              </a>
            </p>
          )}
          {block?.kind === 'score' && (
            <p role="status">
              {block.label}{' '}
              <MemberOriginLink to={`/member/reliability-score${caseQuery}`}>
                ดูข้อจำกัดการยืม
              </MemberOriginLink>
            </p>
          )}
        </section>
        <form
          className="member-booking-panel member-booking-form"
          onSubmit={(event) => {
            event.preventDefault()
            if (cartIntent) addToCart()
            else if (canSubmit) {
              const draft: BorrowingDraft = {
                ...booking,
                title: title.trim(),
                reason: reason.trim(),
                ...(needsGuarantor ? { guarantor: guarantor.trim() } : {}),
              }
              navigate(`/member/borrow/review${caseQuery}`, { state: { draft, catalogSearch } })
            }
          }}
        >
          <h2>{cartIntent ? 'เพิ่มอุปกรณ์ลงตะกร้า' : 'ส่งคำขอยืมอุปกรณ์'}</h2>
          <div className="member-booking-facts">
            <div className="member-booking-fields">
              <AvailabilityPicker
                date
                label="วันที่รับอุปกรณ์"
                title="เลือกวันที่รับ–คืน"
                value={day}
                options={quickDays}
                onSelect={selectDay}
              />
              <AvailabilityPicker
                date
                label="วันที่คืนอุปกรณ์"
                title="เลือกวันที่รับ–คืน"
                value={day}
                options={quickDays}
                onSelect={selectDay}
              />
            </div>
            <p>
              {day} พ.ย. 2026 · {start}–{end} น.
            </p>
          </div>
          <p>
            ระยะเวลา {Number(end.slice(0, 2)) - Number(start.slice(0, 2))} ชั่วโมง · ภายในวันเดียวกัน
          </p>
          <label>
            จำนวนที่ต้องการยืม
            <select
              value={limit ? Math.min(quantity, limit) : 0}
              disabled={!limit}
              onChange={(event) => setQuantity(Number(event.target.value))}
            >
              {!limit && <option value={0}>0 ชิ้น</option>}
              {Array.from({ length: limit }, (_, index) => (
                <option key={index + 1} value={index + 1}>
                  {index + 1} ชิ้น
                </option>
              ))}
            </select>
          </label>
          {item.maxPerRequest && <small>สูงสุด {item.maxPerRequest} ชิ้นต่อคำขอ</small>}
          {!cartIntent && (
            <>
              {needsGuarantor && <GuarantorField value={guarantor} onChange={setGuarantor} />}
              <label>
                ชื่อกิจกรรมที่นำอุปกรณ์ไปใช้ <span aria-hidden="true">*</span>
                <input required value={title} onChange={(event) => setTitle(event.target.value)} />
              </label>
              <label>
                เหตุผลและวัตถุประสงค์ในการยืม <span aria-hidden="true">*</span>
                <textarea
                  required
                  minLength={minimumBorrowReasonLength}
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                />
              </label>
              <small>กรุณาระบุรายละเอียดอย่างน้อย {minimumBorrowReasonLength} ตัวอักษร</small>
              <div className="flex items-start gap-2">
                <label className="member-booking-terms">
                  <input
                    type="checkbox"
                    checked={accepted}
                    onChange={(event) => setAccepted(event.target.checked)}
                  />{' '}
                  ฉันอ่านและยอมรับเงื่อนไขการยืม-คืนของชมรม และจะดูแลอุปกรณ์ตลอดระยะเวลาที่ยืม
                </label>
                <button
                  type="button"
                  className="tap shrink-0 text-sm font-semibold underline"
                  onClick={() => termsDialog.current?.showModal()}
                >
                  อ่าน
                </button>
              </div>
            </>
          )}
          {cartError && <p role="alert">เพิ่มลงตะกร้าไม่ได้ กรุณาลองอีกครั้ง</p>}
          <div className="member-flow-actions">
            {cartIntent ? (
              <button
                className="member-flow-primary"
                disabled={!limit || Boolean(block)}
              >
                เพิ่มลงตะกร้า
              </button>
            ) : (
              <>
                <button className="member-flow-primary" disabled={!canSubmit}>
                  ส่งคำขอยืม
                </button>
                {!reapplication && (
                  <button
                    type="button"
                    disabled={!limit || Boolean(block)}
                    onClick={addToCart}
                  >
                    เพิ่มลงตะกร้า
                  </button>
                )}
              </>
            )}
          </div>
        </form>
        <BorrowTermsDialog dialogRef={termsDialog} onAccept={() => setAccepted(true)} />
      </div>
    </>
  )
}
