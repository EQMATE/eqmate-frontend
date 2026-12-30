import '../../styles/member-request.css'
import { useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import {
  borrowingAccess,
  requiresGuarantor,
  validGuarantor,
} from '../../features/borrowing/guest-policy'
import { ArrowRight, ChevronLeft, Info } from 'lucide-react'
import { useMemberBack } from '../../utils/useMemberBack'
import { cn } from '../../utils/cn'
import ScrollToTop from '../../components/common/ScrollToTop'
import AddToCartButton from '../../components/member/AddToCartButton'
import Toast from '../../components/ui/Toast'
import { showToast } from '../../components/ui/toastStore'
import MemberFlowHeading from '../../components/common/MemberFlowHeading'
import { isReviewFields, minimumBorrowReasonLength, readCart, writeCart } from '../../features/borrowing/booking'
import type { Booking, ReviewFields } from '../../features/borrowing/booking'
import {
  currentBookingLimit,
  currentBookingCapacity,
  readReservations,
  clubBookingDays,
  borrowingCaseQuery,
  getBookingBlock,
  readBorrowingCase,
} from '../../features/borrowing/booking-policy'
import type { BorrowingCase } from '../../features/borrowing/booking-policy'
import { groupItems, isBookingList, itemClub, submitMockRequest } from '../../features/borrowing/submission'
import { demoNow, getPendingRequests } from '../../features/borrowing/tracking'
import { getClubReturnPoint, getEquipment } from '../../features/equipment/catalog'
import BookingTimeDropdown from '../../components/member/cart-form/BookingTimeDropdown'
import BorrowConfirmSheet from '../../components/member/cart-form/BorrowConfirmSheet'
import BorrowPurposeFields from '../../components/member/cart-form/BorrowPurposeFields'
import BorrowTermsDialog from '../../components/member/cart-form/BorrowTermsDialog'
import CartBookingCalendar from '../../components/member/cart-form/CartBookingCalendar'
import CartItemsSummary from '../../components/member/cart-form/CartItemsSummary'
import ClubWindowControls from '../../components/member/cart-form/ClubWindowControls'
import RequestWindowsSummary from '../../components/member/cart-form/RequestWindowsSummary'
import {
  dateLabel,
  hasInvalidTime,
  muted,
  panel,
  sameWindow,
} from '../../components/member/cart-form/shared'
import type { BookingWindow } from '../../components/member/cart-form/shared'
export default function CartBorrowFormPage() {
  const location = useLocation()
  const [params] = useSearchParams()
  const scenario = readBorrowingCase(params.get('case'))
  const cartPath = `/member/cart${borrowingCaseQuery(scenario)}`
  const state: unknown = location.state

  if (
    typeof state !== 'object' ||
    state === null ||
    !('items' in state) ||
    !isBookingList(state.items)
  ) {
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
  const fromCatalog = 'origin' in state && state.origin === 'catalog'
  const catalogSearch =
    'catalogSearch' in state &&
    typeof state.catalogSearch === 'string' &&
    state.catalogSearch.startsWith('?')
      ? state.catalogSearch
      : undefined
  const fields =
    'reviewFields' in state && isReviewFields(state.reviewFields)
      ? state.reviewFields
      : { title: '', reason: '', accepted: false }
  return (
    <CartRequestForm
      key={location.key}
      items={items}
      cartItems={cartItems}
      fromCatalog={fromCatalog}
      repeatId={
        'repeatId' in state && typeof state.repeatId === 'string' ? state.repeatId : undefined
      }
      catalogSearch={catalogSearch}
      fields={fields}
      scenario={scenario}
    />
  )
}

function CartRequestForm({
  items,
  cartItems,
  fromCatalog,
  repeatId,
  catalogSearch,
  fields,
  scenario: initialScenario,
}: {
  items: Booking[]
  cartItems: Booking[]
  fromCatalog: boolean
  repeatId?: string
  catalogSearch?: string
  fields: ReviewFields
  scenario?: BorrowingCase
}) {
  const navigate = useNavigate()
  const [scenario, setScenario] = useState(initialScenario)
  const [reviewFields, setReviewFields] = useState(fields)
  const [bookings, setBookings] = useState(items)
  const [cartError, setCartError] = useState(false)
  const groups = groupItems(bookings)
  const [club, setClub] = useState(itemClub(items[0]))
  const [shared, setShared] = useState(groups.size === 1)
  const [draftPickup, setDraftPickup] = useState<number>()
  const pickingReturn = draftPickup !== undefined
  const terms = useRef<HTMLDialogElement>(null)
  const confirmation = useRef<HTMLDialogElement>(null)
  const submitted = useRef(false)
  const [submitError, setSubmitError] = useState('')
  const editing = shared ? bookings : groups.get(club)!
  const window = editing[0]
  const pickupDay = draftPickup ?? window.day
  const returnDay = window.returnDay ?? window.day
  const firstSelectableDay = Number(
    new Intl.DateTimeFormat('en', { timeZone: 'Asia/Bangkok', day: 'numeric' }).format(demoNow),
  )
  const mixedWindows = editing.some((item) => !sameWindow(item, window))
  const caseQuery = borrowingCaseQuery(scenario)
  const returnPath = fromCatalog ? `/member/equipment${catalogSearch ?? caseQuery}` : `/member/cart${caseQuery}`
  const returnState = fromCatalog
    ? undefined
    : { items: cartItems, reviewFields, bookingWindows: bookings }
  const back = useMemberBack(
    repeatId ? `/member/borrowings/${encodeURIComponent(repeatId)}${caseQuery}` : returnPath,
    repeatId ? 'กลับไปที่ใบคำขอ' : fromCatalog ? 'กลับไปหน้าค้นหาอุปกรณ์' : 'กลับไปที่ตะกร้า',
    repeatId ? undefined : returnState,
  )
  const pending = getPendingRequests()
  const reservations = readReservations()

  function blockFor(item: Booking) {
    return getBookingBlock(item, pending, scenario, false, reservations)
  }

  function updateWindow(change: Partial<BookingWindow>) {
    setBookings((current) =>
      current.map((item) => (shared || itemClub(item) === club ? { ...item, ...change } : item)),
    )
  }

  function toggleShared() {
    if (!shared) {
      const source = groups.get(club)![0]
      const maxDays = Math.min(...bookings.map((item) => clubBookingDays(item) ?? 30))
      const last = Math.min(source.returnDay ?? source.day, source.day + maxDays - 1)
      setBookings((current) =>
        current.map((item) => ({
          ...item,
          day: source.day,
          start: source.start,
          end: source.end,
          returnDay: last,
        })),
      )
    }
    setDraftPickup(undefined)
    setShared(!shared)
  }

  function selectClub(name: string) {
    setClub(name)
    setDraftPickup(undefined)
  }

  function selectDay(day: number) {
    if (pickingReturn && day >= pickupDay) {
      updateWindow({ day: pickupDay, returnDay: day })
      setDraftPickup(undefined)
    } else {
      if (maxDays === 1) updateWindow({ day, returnDay: day })
      else setDraftPickup(day)
    }
  }

  function isClubReady(entries: Booking[]) {
    return entries.every((item) => !hasInvalidTime(item) && !blockFor(item))
  }

  function isUnfinished(name: string) {
    return pickingReturn && (shared || name === club)
  }

  const blocked = bookings.flatMap((booking) => {
    const block = blockFor(booking)
    return block ? [{ booking, block }] : []
  })
  const total = bookings.reduce((sum, item) => sum + item.quantity, 0)
  const maxDays = Math.min(...editing.map((item) => clubBookingDays(item) ?? 30))
  const equipmentLimits = [
    ...new Set(
      editing.flatMap((item) => {
        const limit = getEquipment(item.equipmentId)?.maxDuration
        return limit === '6 ชั่วโมง' ? [limit] : []
      }),
    ),
  ]
  const sameDayBookings = editing.filter((item) => (item.returnDay ?? item.day) === item.day)
  const invalidTimes = bookings.some(
    (item) => hasInvalidTime(item) || (Boolean(repeatId) && item.day < firstSelectableDay),
  )
  const invalidEditingTimes = editing.some(hasInvalidTime)
  const disabledReason = pickingReturn
    ? 'เลือกวันคืนก่อนส่ง'
    : blocked.length || invalidTimes
      ? 'ตรวจสอบวันและเวลาที่เลือก'
      : !reviewFields.title.trim() || reviewFields.reason.trim().length < minimumBorrowReasonLength
        ? `กรอกชื่อกิจกรรมและเหตุผลอย่างน้อย ${minimumBorrowReasonLength} ตัวอักษร`
        : !reviewFields.accepted
          ? 'ติ๊กรับเงื่อนไขก่อนส่ง'
          : ''
  const needsGuarantor = requiresGuarantor(bookings)
  const canReview =
    (!needsGuarantor || validGuarantor(reviewFields.guarantor ?? '')) &&
    !blocked.length &&
    !invalidTimes &&
    !pickingReturn &&
    reviewFields.accepted &&
    Boolean(reviewFields.title.trim()) &&
    reviewFields.reason.trim().length >= minimumBorrowReasonLength

  function addToCart() {
    const affectedIds = new Set(bookings.map(({ equipmentId }) => equipmentId))
    const isAffected = (item: Booking) => affectedIds.has(item.equipmentId)
    const current = readCart()
    const previous = current.filter(isAffected)
    if (JSON.stringify(previous) === JSON.stringify(bookings)) return

    try {
      writeCart([...current.filter((item) => !isAffected(item)), ...bookings])
    } catch {
      setCartError(true)
      return
    }
    setCartError(false)
    showToast('เพิ่มอุปกรณ์ลงตะกร้าแล้ว', 5000, {
      label: 'เลิกทำ',
      run: () => {
        const latest = readCart()
        if (JSON.stringify(latest.filter(isAffected)) !== JSON.stringify(bookings)) {
          showToast('ตะกร้ามีการเปลี่ยนแปลง กรุณาตรวจสอบรายการในตะกร้า')
          return
        }
        try {
          writeCart([...latest.filter((item) => !isAffected(item)), ...previous])
          showToast('เลิกเพิ่มอุปกรณ์ลงตะกร้าแล้ว')
        } catch {
          showToast('เลิกทำไม่ได้ กรุณาลองอีกครั้ง')
        }
      },
    })
  }

  function confirmSubmission() {
    if (!canReview || submitted.current) return
    const currentPending = getPendingRequests()
    for (const booking of bookings) {
      const block = getBookingBlock(booking, currentPending, scenario, true)
      if (block) {
        if (scenario === 'stock-change' && block.kind === 'stock') setScenario('stock-refresh')
        setSubmitError(block.label)
        return
      }
    }

    let submission
    try {
      submission = submitMockRequest({
        items: bookings,
        repeatId,
        title: reviewFields.title.trim(),
        reason: reviewFields.reason.trim(),
        ...(needsGuarantor ? { guarantor: reviewFields.guarantor?.trim() } : {}),
      })
    } catch {
      setSubmitError('ส่งคำขอไม่ได้ กรุณาลองอีกครั้ง')
      return
    }

    submitted.current = true
    if (!fromCatalog) {
      try {
        writeCart(
          readCart().filter(
            (item) => !cartItems.some(
              (entry) =>
                entry.equipmentId === item.equipmentId &&
                sameWindow(entry, item) &&
                entry.quantity === item.quantity &&
                entry.reapplicationOf === item.reapplicationOf,
            ),
          ),
        )
      } catch {
        // The stored submission is authoritative even if the cart cannot be cleared.
      }
    }

    confirmation.current?.close()
    navigate(
      `/member/borrow/success${borrowingCaseQuery(scenario, { activity: submission.id, view: 'summary' })}`,
      { replace: true },
    )
  }

  return (
    <form
      className="member-request-r3 mx-auto flex min-h-dvh w-full max-w-[560px] flex-col gap-3 px-4 pb-6 font-thai text-ink"
      onSubmit={(event) => {
        event.preventDefault()
        if (!canReview) return
        setSubmitError('')
        confirmation.current?.showModal()
      }}
    >
      {repeatId && (
        <>
          <ScrollToTop />
          <Toast />
        </>
      )}
      <header className="grid grid-cols-[48px_1fr_48px] items-center pt-[max(16px,env(safe-area-inset-top))] pb-0.5">
        <Link
          {...back}
          className="tap grid size-12 place-items-center rounded-full bg-white/70"
        >
          <ChevronLeft size={21} aria-hidden />
        </Link>
        <h1
          className={cn('text-center', repeatId ? 'text-2xl font-semibold' : 'text-lg font-bold')}
        >
          {repeatId ? 'ยืมอีกครั้ง' : 'กรอกคำขอยืม'}
        </h1>
        {repeatId && (
          <AddToCartButton
            label="เพิ่มลงตะกร้า"
            className="size-12! [&_svg]:size-6"
            disabled={!!blocked.length || invalidTimes || pickingReturn}
            onClick={addToCart}
          />
        )}
      </header>
      {cartError && (
        <p role="alert" className="rounded-2xl bg-white p-3 text-sm text-tone-danger">
          เพิ่มลงตะกร้าไม่ได้ กรุณาลองอีกครั้ง
        </p>
      )}

      {repeatId ? (
        <section className={panel} aria-label="อุปกรณ์ที่ยืมอีกครั้ง">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">{club}</h2>
            <span className="text-xs text-ink-muted">จาก {repeatId}</span>
          </div>
          {bookings.map((booking, index) => {
            const equipment = getEquipment(booking.equipmentId)
            const limit = currentBookingLimit(booking, scenario, false, reservations)
            const capacity = currentBookingCapacity(booking, scenario, false, reservations)
            const changeQuantity = (quantity: number) =>
              setBookings((current) =>
                current.map((entry, i) => (i === index ? { ...entry, quantity } : entry)),
              )
            return (
              <div key={booking.equipmentId} className="flex flex-wrap items-center gap-3">
                <img
                  className="size-14 rounded-2xl bg-sunken object-contain p-1"
                  src={equipment?.image}
                  alt=""
                />
                <div className="min-w-28 flex-1">
                  <h3 className="text-[15px] font-semibold">{equipment?.name}</h3>
                  <p className="text-xs text-ink-muted">{booking.equipmentId}</p>
                  <p
                    aria-live="polite"
                    className={cn(
                      'text-xs font-semibold',
                      limit ? 'text-[#1c6b36]' : 'text-tone-danger',
                    )}
                  >
                    ว่าง {capacity} ชิ้น{limit < capacity && ` · ยืมได้ ${limit}`}
                  </p>
                </div>
                <div className="ml-auto flex items-center rounded-full bg-sunken font-semibold">
                  <button
                    type="button"
                    className="tap size-11 text-xl text-accent disabled:text-ink-muted"
                    aria-label={`ลดจำนวน${equipment?.name}`}
                    disabled={booking.quantity <= 1}
                    onClick={() => changeQuantity(booking.quantity - 1)}
                  >
                    −
                  </button>
                  {booking.quantity}
                  <button
                    type="button"
                    className="tap size-11 text-xl text-accent disabled:text-ink-muted"
                    aria-label={`เพิ่มจำนวน${equipment?.name}`}
                    disabled={booking.quantity >= limit}
                    onClick={() => changeQuantity(booking.quantity + 1)}
                  >
                    +
                  </button>
                </div>
              </div>
            )
          })}
          <p className="border-t border-sunken pt-3 text-[13px] text-ink-muted">
            {borrowingAccess(window.equipmentId) === 'member' ? 'สมาชิก' : 'Guest'} · จุดรับ–คืน{' '}
            {getClubReturnPoint(club)}
          </p>
        </section>
      ) : (
        <CartItemsSummary
          groups={groups}
          total={total}
          returnPath={returnPath}
          returnState={returnState}
          isGroupReady={(name, entries) => isClubReady(entries) && !isUnfinished(name)}
        />
      )}

      <section className={panel}>
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xl font-semibold">
            วันที่ <span className="font-normal text-[#7b8499]">รับ–คืน</span>
          </h2>
          <strong className="text-sm">พ.ย. 2569</strong>
        </div>
        {groups.size > 1 && (
          <ClubWindowControls
            groups={groups}
            shared={shared}
            onToggleShared={toggleShared}
            club={club}
            onSelectClub={selectClub}
            isClubReady={isClubReady}
          />
        )}
        <p className="flex items-start gap-2 rounded-[14px] bg-accent-soft px-3 py-2.5 text-[13px] leading-5 text-accent-strong">
          <Info size={15} className="mt-0.5 shrink-0" aria-hidden />
          <span>
            {shared && groups.size > 1 ? 'ใช้เงื่อนไขของชมรมที่ให้ยืมสั้นที่สุด' : club}
            {maxDays < 30
              ? ` ยืมได้สูงสุด ${maxDays === 1 ? '1 วัน (คืนภายในวันเดียวกัน)' : `${maxDays} วัน`}`
              : ' · เลือกวันรับและวันคืนอุปกรณ์'}
            {equipmentLimits.length > 0 &&
              ` · อุปกรณ์บางรายการยืมได้สูงสุด ${equipmentLimits.join(', ')}`}
            {pickingReturn
              ? ' · เลือกวันคืน'
              : !repeatId && maxDays < 30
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
          capacityFor={
            repeatId
              ? (item) => currentBookingCapacity(item, scenario, false, reservations)
              : undefined
          }
          onSelectDay={selectDay}
        />
        <div className="mt-0.5 grid grid-cols-2 gap-2">
          <BookingTimeDropdown
            label="เวลารับ"
            caption={`รับ · ${dateLabel(pickupDay)}`}
            value={mixedWindows ? '' : window.start}
            isUnavailable={(start) => sameDayBookings.some((item) => start >= item.end)}
            invalid={invalidEditingTimes}
            onSelect={(start) => updateWindow({ start })}
          />
          <BookingTimeDropdown
            label="เวลาคืน"
            caption={pickingReturn ? 'คืน · เลือกวันที่' : `คืน · ${dateLabel(returnDay)}`}
            value={mixedWindows ? '' : window.end}
            isUnavailable={(end) => sameDayBookings.some((item) => end <= item.start)}
            invalid={invalidEditingTimes}
            onSelect={(end) => updateWindow({ end })}
          />
        </div>
        {sameDayBookings.length > 0 && (!repeatId || invalidEditingTimes) && (
          <p
            role={invalidEditingTimes ? 'alert' : undefined}
            className={cn(
              'flex items-start gap-2 rounded-xl px-3 py-2 text-xs',
              invalidEditingTimes
                ? 'bg-tone-danger-bg text-tone-danger'
                : 'bg-accent-soft text-accent-strong',
            )}
          >
            <Info size={15} className="shrink-0" aria-hidden />
            รับและคืนวันเดียวกัน ต้องเลือกเวลาคืนหลังเวลารับ
          </p>
        )}
      </section>

      <RequestWindowsSummary groups={groups} isUnfinished={isUnfinished} />

      <BorrowPurposeFields
        reviewFields={reviewFields}
        onChange={setReviewFields}
        needsGuarantor={needsGuarantor}
        clubCount={groups.size}
        onOpenTerms={() => terms.current?.showModal()}
        blocked={blocked}
      />

      <div className={cn('mt-auto grid gap-2', repeatId ? 'pt-2' : 'pt-28')}>
        {disabledReason && <p className={cn('text-center text-[13px]', muted)}>{disabledReason}</p>}
        <button
          type="submit"
          disabled={!canReview}
          className="tap relative flex h-16 items-center justify-center rounded-full bg-accent pr-14 pl-14 text-base font-semibold text-white shadow-[0_14px_32px_#1e286438] disabled:bg-[#e8ebf2] disabled:text-[#495266]"
        >
          ส่ง {groups.size} คำขอ
          <span
            aria-hidden
            className={cn(
              'absolute right-1.5 grid size-[52px] place-items-center rounded-full',
              canReview ? 'bg-white text-accent' : 'bg-[#d4d9e5]',
            )}
          >
            <ArrowRight size={20} />
          </span>
        </button>
      </div>

      <BorrowConfirmSheet
        dialogRef={confirmation}
        groups={groups}
        error={submitError}
        onConfirm={confirmSubmission}
      />
      <BorrowTermsDialog
        dialogRef={terms}
        onAccept={() => setReviewFields((current) => ({ ...current, accepted: true }))}
      />
    </form>
  )
}
