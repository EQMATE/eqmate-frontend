import BorrowTermsDialog from '../../components/member/cart-form/BorrowTermsDialog'
import MemberOriginLink from '../../components/member/MemberOriginLink'
import '../../styles/member-request.css'
import GuarantorField from '../../features/borrowing/components/GuarantorField'
import { requiresGuarantor, validGuarantor } from '../../features/borrowing/guest-policy'
import MemberFlowHeading from '../../components/common/MemberFlowHeading'
import { useId, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import acceptedIcon from '../../assets/member/review/accepted.svg'
import clockIcon from '../../assets/member/home/Schedule.svg'
import documentIcon from '../../assets/member/review/document.svg'
import {
  isBorrowingDraft,
  isReviewFields,
  minimumBorrowReasonLength,
  readCart,
  writeCart,
} from '../../features/borrowing/booking'
import { groupItems, isBookingList, submitMockRequest } from '../../features/borrowing/submission'
import {
  borrowingCaseQuery,
  getBookingBlock,
  readBorrowingCase,
} from '../../features/borrowing/booking-policy'
import type { BookingBlock } from '../../features/borrowing/booking-policy'
import type { Booking } from '../../features/borrowing/booking'
import BookingSchedule from '../../features/borrowing/components/BookingSchedule'
import { getPendingRequests } from '../../features/borrowing/tracking'
import { getEquipment } from '../../features/equipment/catalog'

export default function BorrowReviewPage() {
  const { state }: { state: unknown } = useLocation()
  const routeState = typeof state === 'object' && state !== null ? state : {}
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const scenario = readBorrowingCase(params.get('case'))
  const caseQuery = borrowingCaseQuery(scenario)
  const formId = useId()
  const titleInput = useRef<HTMLInputElement>(null)
  const submitDialog = useRef<HTMLDialogElement>(null)
  const [failure, setFailure] = useState<{ item: Booking; block: BookingBlock }>()
  const draft =
    'draft' in routeState && isBorrowingDraft(routeState.draft) ? routeState.draft : undefined
  const items = draft
    ? [
        {
          equipmentId: draft.equipmentId,
          day: draft.day,
          returnDay: draft.returnDay,
          start: draft.start,
          end: draft.end,
          quantity: draft.quantity,
          reapplicationOf: draft.reapplicationOf,
        },
      ]
    : 'items' in routeState && isBookingList(routeState.items)
      ? routeState.items
      : []
  const repeatId =
    'repeatId' in routeState && typeof routeState.repeatId === 'string'
      ? routeState.repeatId
      : undefined
  const fromCart = !draft && 'origin' in routeState && routeState.origin === 'cart'
  const fromCatalog = !draft && 'origin' in routeState && routeState.origin === 'catalog'
  const fromRequestForm =
    (fromCart || fromCatalog) && 'source' in routeState && routeState.source === 'cart-form'
  const cartItems =
    fromCart && fromRequestForm && 'cartItems' in routeState && isBookingList(routeState.cartItems)
      ? routeState.cartItems.filter((entry) =>
          items.some((item) => item.equipmentId === entry.equipmentId),
        )
      : items
  const savedFields =
    (fromCart || fromCatalog) &&
    'reviewFields' in routeState &&
    isReviewFields(routeState.reviewFields)
      ? routeState.reviewFields
      : undefined
  const [title, setTitle] = useState(draft?.title ?? savedFields?.title ?? '')
  const [reason, setReason] = useState(draft?.reason ?? savedFields?.reason ?? '')
  const needsGuarantor = requiresGuarantor(items)
  const [guarantor, setGuarantor] = useState(draft?.guarantor ?? savedFields?.guarantor ?? '')
  const termsDialog = useRef<HTMLDialogElement>(null)
  const [accepted, setAccepted] = useState(Boolean(draft) || Boolean(savedFields?.accepted))
  const [error, setError] = useState('')
  const total = items.reduce((sum, item) => sum + item.quantity, 0)
  const groups = groupItems(items)
  const editDraft = draft ? { ...draft, title, reason, guarantor } : undefined
  const reviewFields = { title, reason, guarantor, accepted }
  const catalogSearch =
    'catalogSearch' in routeState && typeof routeState.catalogSearch === 'string'
      ? routeState.catalogSearch
      : undefined
  const backState = draft
    ? { draft: isBorrowingDraft(editDraft) ? editDraft : draft, reviewFields, catalogSearch }
    : fromCart || fromCatalog
      ? {
          items,
          cartItems,
          origin: fromCatalog ? 'catalog' : 'cart',
          catalogSearch,
          reviewFields,
          bookingWindows: items,
          repeatId,
        }
      : undefined
  const reapplicationOf = draft?.reapplicationOf
  const canSubmit =
    (!needsGuarantor || validGuarantor(guarantor)) &&
    items.length > 0 &&
    accepted &&
    Boolean(title.trim()) &&
    reason.trim().length >= minimumBorrowReasonLength
  const submitLabel = reapplicationOf ? 'ยืนยันส่งคำขอใหม่' : 'ยืนยันส่งคำขอ'
  const backScenario = scenario === 'stock-change' && failure ? 'stock-refresh' : scenario
  const cartPath = `/member/cart${borrowingCaseQuery(backScenario)}`
  const backTo = draft
    ? `/member/equipment/${draft.equipmentId}/availability${borrowingCaseQuery(backScenario, reapplicationOf ? { reapply: reapplicationOf } : {})}`
    : fromRequestForm
      ? `/member/borrow/form${borrowingCaseQuery(backScenario)}`
      : cartPath
  const editBooking = (
    <Link to={backTo} state={backState}>
      แก้ไข
    </Link>
  )

  function submit() {
    if (!canSubmit) return
    const pending = getPendingRequests()
    for (const item of items) {
      const block = getBookingBlock(item, pending, scenario, true)
      if (block) {
        setFailure({ item, block })
        submitDialog.current?.showModal()
        return
      }
    }
    let submission
    try {
      submission = submitMockRequest({
        items,
        ...(repeatId ? { repeatId } : {}),
        title: title.trim(),
        reason: reason.trim(),
        ...(needsGuarantor ? { guarantor: guarantor.trim() } : {}),
      })
    } catch {
      setError('ส่งคำขอไม่ได้ กรุณาลองอีกครั้ง')
      return
    }
    if (fromCart) {
      try {
        writeCart(
          readCart().filter(
            (item) =>
              !cartItems.some(
                (entry) =>
                  entry.equipmentId === item.equipmentId &&
                  entry.day === item.day &&
                  entry.start === item.start &&
                  entry.end === item.end &&
                  entry.quantity === item.quantity &&
                  entry.reapplicationOf === item.reapplicationOf,
              ),
          ),
        )
      } catch {
        // The stored submission is authoritative even if the cart cannot be cleared.
      }
    }
    navigate(`/member/borrow/success${borrowingCaseQuery(scenario, { activity: submission.id })}`, {
      replace: true,
    })
  }

  return (
    <>
      <MemberFlowHeading
        title="ตรวจทานคำขอยืม"
        backTo={backTo}
        backLabel="ย้อนกลับ"
        backState={backState}
        actions={
          items.length > 0 && (
            <button
              className="member-review-header-submit"
              type="submit"
              form={formId}
              disabled={!canSubmit}
            >
              {submitLabel}
            </button>
          )
        }
      />
      {!items.length ? (
        <div className="member-booking-content">
          <p className="member-catalog-empty">ยังไม่มีอุปกรณ์สำหรับส่งคำขอ</p>
          <Link to={`/member/equipment${caseQuery}`}>กลับไปหน้ารายการอุปกรณ์</Link>
        </div>
      ) : (
        <form
          id={formId}
          className="member-booking-content member-booking-form member-borrow-review"
          onSubmit={(event) => {
            event.preventDefault()
            submit()
          }}
        >
          <p className="member-review-intro">
            {reapplicationOf
              ? `ตรวจทานคำขอใหม่ · อ้างอิงคำขอเดิม ${reapplicationOf}`
              : 'ตรวจสอบรายละเอียดให้ถูกต้องก่อนยืนยันส่งคำขอ'}
          </p>
          <section className="member-booking-panel member-review-selection">
            <div className="member-section-title">
              <h2>
                {total} ชิ้น · {groups.size} ชมรม
              </h2>
              <Link to={fromCart && fromRequestForm ? cartPath : backTo} state={backState}>
                แก้ไข
              </Link>
            </div>
            {Array.from(groups, ([club, entries]) => (
              <div key={club} className="member-review-group">
                <h3>{club}</h3>
                {entries.map((entry) => (
                  <div key={entry.equipmentId} className="member-review-item">
                    <span>
                      {getEquipment(entry.equipmentId)?.name}
                      {reapplicationOf ? ` · #${entry.equipmentId}` : ''}
                    </span>
                    <strong>×{entry.quantity}</strong>
                  </div>
                ))}
              </div>
            ))}
            <div className="member-review-total">
              <div>
                <h3>จำนวนอุปกรณ์ทั้งหมด</h3>
                <small>
                  {reapplicationOf
                    ? `${items.length} รายการ · ${groups.keys().next().value}`
                    : `${items.length} รายการจาก ${groups.size} ชมรม`}
                </small>
              </div>
              <strong>{total} ชิ้น</strong>
            </div>
            {groups.size > 1 && (
              <p className="member-review-split">ระบบจะแยกคำขอยืมตามชมรมเจ้าของอุปกรณ์โดยอัตโนมัติ</p>
            )}
            {reapplicationOf && <p>คำขอเดิม {reapplicationOf} จะยังเก็บประวัติการปฏิเสธไว้</p>}
          </section>
          {Array.from(groups, ([club, entries], index) => (
            <BookingSchedule
              key={club}
              items={entries}
              showDuration
              edit={editBooking}
              title={`คำขอ ${index + 1} · ${club}`}
            />
          ))}
          <section className="member-booking-panel member-review-request">
            <div className="member-section-title">
              <div className="member-review-heading">
                <img src={documentIcon} alt="" />
                <h2>ข้อมูลสำหรับคำขอยืม</h2>
              </div>
              {fromRequestForm ? (
                editBooking
              ) : (
                <button type="button" onClick={() => titleInput.current?.focus()}>
                  แก้ไข
                </button>
              )}
            </div>
            {needsGuarantor && <GuarantorField value={guarantor} onChange={setGuarantor} />}
            <label>
              ชื่อกิจกรรมที่นำอุปกรณ์ไปใช้
              <input
                ref={titleInput}
                required
                value={title}
                onChange={(event) => setTitle(event.target.value)}
              />
            </label>
            <label>
              เหตุผลและวัตถุประสงค์ในการยืม
              <textarea
                required
                minLength={minimumBorrowReasonLength}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
              />
            </label>
          </section>
          <section className="member-booking-panel member-review-terms">
            <h2>เงื่อนไขการยืม–คืน</h2>
            <div className="flex items-start gap-2">
              <label className="member-booking-terms">
                <input
                  type="checkbox"
                  required
                  checked={accepted}
                  onChange={(event) => setAccepted(event.target.checked)}
                />
                <span>
                  {accepted && (
                    <strong className="member-review-accepted">
                      <img src={acceptedIcon} alt="" />
                      ยอมรับเงื่อนไขแล้ว
                    </strong>
                  )}
                  <span>ฉันอ่านและยอมรับเงื่อนไขการยืม–คืนของชมรม และจะดูแลอุปกรณ์ตลอดระยะเวลาที่ยืม</span>
                </span>
              </label>
              <button
                type="button"
                className="tap shrink-0 text-sm font-semibold underline"
                onClick={() => termsDialog.current?.showModal()}
              >
                อ่าน
              </button>
            </div>
            <div className="member-review-next-step">
              <img src={clockIcon} alt="" />
              <div>
                {reapplicationOf ? (
                  <p>อุปกรณ์จะถูกสำรองเมื่อคำขอได้รับการอนุมัติจากชมรมเจ้าของเท่านั้น</p>
                ) : (
                  <>
                    <p>ส่งคำขอยังไม่สำรอง · สำรองเมื่ออนุมัติ</p>
                    <p>รับจริงจึงเปลี่ยนเป็นกำลังยืม</p>
                  </>
                )}
              </div>
            </div>
          </section>
          {error && <p role="alert">{error}</p>}
          <div className="member-flow-actions">
            <Link to={backTo} state={backState}>
              {reapplicationOf ? 'กลับไปแก้วัน–เวลา' : 'กลับไปแก้ไข'}
            </Link>
            <button className="member-flow-primary" type="submit" disabled={!canSubmit}>
              {submitLabel}
            </button>
          </div>
        </form>
      )}
      <BorrowTermsDialog dialogRef={termsDialog} onAccept={() => setAccepted(true)} />
      <dialog
        ref={submitDialog}
        className="member-request-dialog"
        aria-labelledby="submission-block-title"
      >
        {failure && (
          <>
            <h2 id="submission-block-title">
              {failure.block.kind === 'stock' ? 'จำนวนอุปกรณ์ว่างเปลี่ยนแปลง' : failure.block.label}
            </h2>
            {failure.block.kind === 'stock' && (
              <p>
                {getEquipment(failure.item.equipmentId)?.name} · ต้องการ {failure.item.quantity} ·
                ว่างล่าสุด {failure.block.limit} ชิ้น
              </p>
            )}
            <p>
              {failure.block.kind === 'stock'
                ? 'คำขอยังไม่ถูกส่ง กรุณาเลือกเวลาใหม่หรือแก้ไขจำนวน'
                : 'คำขอยังไม่ถูกส่ง'}
            </p>
            <div className="member-flow-actions">
              <Link className="member-flow-primary" to={backTo} state={backState}>
                กลับไปแก้ไข
              </Link>
              {failure.block.kind === 'pending' && (
                <Link to={`/member/borrowings/${failure.block.requestId}${caseQuery}`}>
                  ดูคำขอเดิม
                </Link>
              )}
              {failure.block.kind === 'score' && (
                <MemberOriginLink to={`/member/reliability-score${caseQuery}`}>
                  ดูข้อจำกัดการยืม
                </MemberOriginLink>
              )}
            </div>
          </>
        )}
      </dialog>
    </>
  )
}
