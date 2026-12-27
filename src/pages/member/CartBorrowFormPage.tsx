import '../../styles/member-request.css'
import { useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { requiresGuarantor, validGuarantor } from '../../features/borrowing/guest-policy'
import { ArrowRight, ChevronLeft, Info } from 'lucide-react'
import { useMemberBack } from '../../utils/useMemberBack'
import { cn } from '../../utils/cn'
import MemberFlowHeading from '../../components/common/MemberFlowHeading'
import { isReviewFields } from '../../features/borrowing/booking'
import type { Booking, ReviewFields } from '../../features/borrowing/booking'
import {
  readReservations,
  guestQuotaError,
  clubBookingDays,
  borrowingCaseQuery,
  getBookingBlock,
  readBorrowingCase,
} from '../../features/borrowing/booking-policy'
import type { BorrowingCase } from '../../features/borrowing/booking-policy'
import { groupItems, isBookingList, itemClub } from '../../features/borrowing/submission'
import { demoNow, getPendingRequests } from '../../features/borrowing/tracking'
import { getEquipment } from '../../features/equipment/catalog'
import BookingTimeDropdown from '../../components/member/cart-form/BookingTimeDropdown'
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
  catalogSearch,
  fields,
  scenario,
}: {
  items: Booking[]
  cartItems: Booking[]
  fromCatalog: boolean
  catalogSearch?: string
  fields: ReviewFields
  scenario?: BorrowingCase
}) {
  const navigate = useNavigate()
  const [reviewFields, setReviewFields] = useState(fields)
  const [bookings, setBookings] = useState(items)
  const groups = groupItems(bookings)
  const [club, setClub] = useState(itemClub(items[0]))
  const [shared, setShared] = useState(groups.size === 1)
  const [draftPickup, setDraftPickup] = useState<number>()
  const pickingReturn = draftPickup !== undefined
  const terms = useRef<HTMLDialogElement>(null)
  const editing = shared ? bookings : groups.get(club)!
  const window = editing[0]
  const pickupDay = draftPickup ?? window.day
  const returnDay = window.returnDay ?? window.day
  const firstSelectableDay = Number(
    new Intl.DateTimeFormat('en', { timeZone: 'Asia/Bangkok', day: 'numeric' }).format(demoNow),
  )
  const mixedWindows = editing.some((item) => !sameWindow(item, window))
  const caseQuery = borrowingCaseQuery(scenario)
  const cartPath = `/member/cart${caseQuery}`
  const returnPath = fromCatalog ? `/member/equipment${catalogSearch ?? caseQuery}` : cartPath
  const returnState = fromCatalog
    ? undefined
    : { items: cartItems, reviewFields, bookingWindows: bookings }
  const catalogBack = useMemberBack(returnPath, 'กลับไปหน้าค้นหาอุปกรณ์')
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
  const total = items.reduce((sum, item) => sum + item.quantity, 0)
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
  const invalidTimes = bookings.some(hasInvalidTime)
  const invalidEditingTimes = editing.some(hasInvalidTime)
  const disabledReason = pickingReturn
    ? 'เลือกวันคืนก่อนส่ง'
    : blocked.length || invalidTimes
      ? 'ตรวจสอบวันและเวลาที่เลือก'
      : !reviewFields.title.trim() || reviewFields.reason.trim().length < 10
        ? 'กรอกชื่อกิจกรรมและเหตุผลอย่างน้อย 10 ตัวอักษร'
        : !reviewFields.accepted
          ? 'ติ๊กรับเงื่อนไขก่อนส่ง'
          : ''
  const needsGuarantor = requiresGuarantor(bookings)
  const quotaError = guestQuotaError(bookings, reservations)
  const canReview =
    !quotaError &&
    (!needsGuarantor || validGuarantor(reviewFields.guarantor ?? '')) &&
    !blocked.length &&
    !invalidTimes &&
    !pickingReturn &&
    reviewFields.accepted &&
    Boolean(reviewFields.title.trim()) &&
    reviewFields.reason.trim().length >= 10

  return (
    <form
      className="member-request-r3 mx-auto flex min-h-dvh w-full max-w-[560px] flex-col gap-3 px-4 pb-6 font-thai text-ink"
      onSubmit={(event) => {
        event.preventDefault()
        const currentPending = getPendingRequests()
        if (
          !canReview ||
          bookings.some((booking) => getBookingBlock(booking, currentPending, scenario))
        )
          return
        navigate(`/member/borrow/review${caseQuery}`, {
          state: {
            items: bookings,
            cartItems,
            origin: fromCatalog ? 'catalog' : 'cart',
            source: 'cart-form',
            catalogSearch,
            reviewFields,
          },
        })
      }}
    >
      <header className="grid grid-cols-[48px_1fr_48px] items-center pt-[max(16px,env(safe-area-inset-top))] pb-0.5">
        <Link
          {...(fromCatalog
            ? catalogBack
            : { to: returnPath, state: returnState, 'aria-label': 'กลับไปที่ตะกร้า' })}
          className="tap grid size-12 place-items-center rounded-full bg-white/70"
        >
          <ChevronLeft size={21} aria-hidden />
        </Link>
        <h1 className="text-center text-lg font-bold">กรอกคำขอยืม</h1>
      </header>

      <CartItemsSummary
        groups={groups}
        total={total}
        returnPath={returnPath}
        returnState={returnState}
        isGroupReady={(name, entries) => isClubReady(entries) && !isUnfinished(name)}
      />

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
            {pickingReturn ? ' · เลือกวันคืน' : maxDays < 30 ? ' · วันที่ลายขีดคือเกินสิทธิ์ของชมรมนี้' : ''}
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
        {sameDayBookings.length > 0 && (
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
        quotaError={quotaError}
        clubCount={groups.size}
        onOpenTerms={() => terms.current?.showModal()}
        blocked={blocked}
      />

      <div className="mt-auto grid gap-2 pt-28">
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

      <BorrowTermsDialog dialogRef={terms} />
    </form>
  )
}
