import '../../styles/member-request.css'
import { useId, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import GuarantorField from '../../features/borrowing/components/GuarantorField'
import { requiresGuarantor, validGuarantor } from '../../features/borrowing/guest-policy'
import {
  ArrowRight,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  Clock,
  Info,
} from 'lucide-react'
import camera from '../../assets/member/account/club-camera.svg'
import microphone from '../../assets/member/account/club-microphone.svg'
import { useMemberBack } from '../../utils/useMemberBack'
import { cn } from '../../utils/cn'
import MemberFlowHeading from '../../components/common/MemberFlowHeading'
import { bookingTimeSlots, isReviewFields } from '../../features/borrowing/booking'
import type { Booking, ReviewFields } from '../../features/borrowing/booking'
import {
  readReservations,
  guestQuotaError,
  clubBookingDays,
  durationError,
  borrowingCaseQuery,
  getBookingBlock,
  readBorrowingCase,
} from '../../features/borrowing/booking-policy'
import type { BorrowingCase } from '../../features/borrowing/booking-policy'
import { groupItems, isBookingList, itemClub } from '../../features/borrowing/submission'
import { demoNow, getPendingRequests } from '../../features/borrowing/tracking'
import { getEquipment } from '../../features/equipment/catalog'

type BookingWindow = Pick<Booking, 'day' | 'returnDay' | 'start' | 'end'>

function sameWindow(first: BookingWindow, second: BookingWindow) {
  return (
    first.day === second.day &&
    (first.returnDay ?? first.day) === (second.returnDay ?? second.day) &&
    first.start === second.start &&
    first.end === second.end
  )
}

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
  const hasInvalidTime = (item: Booking) =>
    (item.returnDay ?? item.day) === item.day && item.start >= item.end
  const invalidTimes = bookings.some(hasInvalidTime)
  const invalidEditingTimes = editing.some(hasInvalidTime)
  const dateLabel = (day: number) =>
    `${['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'][(day - 1) % 7]} ${day}`
  const panel = 'grid gap-3 rounded-[26px] bg-white p-4'
  const soft = 'bg-[#f0f2f9]'
  const muted = 'text-[#5b6478]'
  const pill =
    'inline-flex min-h-[22px] items-center rounded-full bg-accent-soft px-2 text-[11px] text-accent-strong'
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

      <section className={cn(panel, 'pt-5')}>
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xl font-semibold">
            {total} ชิ้น <span className="font-normal text-[#7b8499]">· {groups.size} ชมรม</span>
          </h2>
          <Link
            to={returnPath}
            state={returnState}
            className="tap py-2 text-sm font-semibold underline"
          >
            แก้ไข
          </Link>
        </div>
        {groups.size > 1 && (
          <p className={cn('text-[13px]', muted)}>แต่ละชมรมให้ยืมนานไม่เท่ากัน ตั้งวันแยกได้ด้านล่าง</p>
        )}
        {Array.from(groups, ([name, entries]) => {
          const first = entries[0]
          const last = first.returnDay ?? first.day
          const groupMixed = entries.some((item) => !sameWindow(item, first))
          const valid =
            entries.every((item) => !hasInvalidTime(item) && !blockFor(item)) &&
            !(pickingReturn && (shared || club === name))
          const illustration =
            name === 'ชมรมถ่ายภาพ'
              ? camera
              : name === 'ชมรมดนตรี'
                ? microphone
                : getEquipment(first.equipmentId)?.image
          return (
            <div
              key={name}
              className={cn(
                'flex min-h-[79px] items-center gap-3 rounded-[20px] px-2.5 py-2',
                soft,
              )}
            >
              {illustration && (
                <img src={illustration} alt="" className="size-12 shrink-0 object-contain" />
              )}
              <div className="min-w-0 flex-1">
                <h3 className="text-[15px] leading-5 font-semibold">{name}</h3>
                <p className={cn('text-[13px] leading-[19px]', muted)}>
                  {entries
                    .map(
                      (item) =>
                        `${item.equipmentId === 'EQ-CAM-442' ? 'แบตสำรอง' : (getEquipment(item.equipmentId)?.name ?? item.equipmentId)} ×${item.quantity}`,
                    )
                    .join(' · ')}
                </p>
                <p className="flex items-start gap-1 text-[13px] leading-[19px] font-semibold">
                  <CalendarDays size={13} className="mt-0.5 shrink-0" aria-hidden />
                  {groupMixed
                    ? 'ช่วงเวลาต่างกันตามอุปกรณ์'
                    : last === first.day
                      ? `${dateLabel(first.day)} พ.ย. · ${first.start}–${first.end}`
                      : `${dateLabel(first.day)} – ${dateLabel(last)} พ.ย.`}
                </p>
              </div>
              <span
                className={cn(
                  'grid size-7 shrink-0 place-items-center rounded-full',
                  valid ? 'bg-[#e2f3e6] text-[#1c6b36]' : 'bg-accent-soft text-accent-strong',
                )}
              >
                {valid ? (
                  <Check size={15} aria-label="ช่วงเวลาพร้อมส่ง" />
                ) : (
                  <Info size={15} aria-label="ตรวจสอบช่วงเวลา" />
                )}
              </span>
            </div>
          )
        })}
      </section>

      <section className={panel}>
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xl font-semibold">
            วันที่ <span className="font-normal text-[#7b8499]">รับ–คืน</span>
          </h2>
          <strong className="text-sm">พ.ย. 2569</strong>
        </div>
        {groups.size > 1 && (
          <>
            <button
              type="button"
              role="switch"
              aria-checked={shared}
              aria-label="ใช้วันเดียวกันทุกชมรม"
              onClick={toggleShared}
              className={cn(
                'tap flex min-h-[59px] items-center justify-between gap-2 rounded-2xl px-3 py-2 text-left',
                soft,
              )}
            >
              <span>
                <strong className="block text-sm">ใช้วันเดียวกันทุกชมรม</strong>
                <small className={cn('text-xs', muted)}>
                  {shared ? 'เปิดอยู่ · ใช้ช่วงเดียวกันทุกชมรม' : 'ปิดอยู่ · ตั้งวันคืนแยกตามชมรมได้'}
                </small>
              </span>
              <span
                aria-hidden
                className={cn(
                  'flex h-[26px] w-11 shrink-0 items-center rounded-full p-[3px]',
                  shared ? 'justify-end bg-accent' : 'bg-[#c8cfdf]',
                )}
              >
                <span className="size-5 rounded-full bg-white shadow-sm" />
              </span>
            </button>
            {!shared && (
              <div
                role="group"
                aria-label="ตั้งวันของชมรม"
                className={cn('flex gap-1 overflow-x-auto rounded-full p-1', soft)}
              >
                {Array.from(groups, ([name, entries]) => (
                  <button
                    type="button"
                    key={name}
                    aria-label={name}
                    aria-pressed={club === name}
                    onClick={() => {
                      setClub(name)
                      setDraftPickup(undefined)
                    }}
                    className={cn(
                      'tap flex min-h-10 flex-1 items-center justify-center gap-1 rounded-full px-2 text-[13px] font-semibold whitespace-nowrap',
                      club === name ? 'bg-white shadow-[0_2px_8px_#14183c1a]' : muted,
                    )}
                  >
                    {entries.every((item) => !hasInvalidTime(item) && !blockFor(item)) && (
                      <Check size={13} aria-hidden />
                    )}
                    {name}
                  </button>
                ))}
              </div>
            )}
          </>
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
        <div
          role="group"
          aria-label="ปฏิทินพฤศจิกายน 2569"
          className="grid grid-cols-7 gap-y-0.5 text-center"
        >
          {['จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส', 'อา'].map((name) => (
            <span key={name} aria-hidden className={cn('pb-1 text-xs', muted)}>
              {name}
            </span>
          ))}
          {Array.from({ length: 6 }, (_, index) => (
            <span key={`blank-${index}`} aria-hidden />
          ))}
          {Array.from({ length: 30 }, (_, index) => {
            const day = index + 1
            const receive = (pickingReturn || !mixedWindows) && day === pickupDay
            const returns = !mixedWindows && !pickingReturn && day === returnDay
            const between = !mixedWindows && !pickingReturn && day > window.day && day < returnDay
            const past = day < firstSelectableDay
            const candidate = {
              day: pickingReturn && day >= pickupDay ? pickupDay : day,
              returnDay: day,
            }
            const isOver =
              pickingReturn &&
              day >= pickupDay &&
              editing.some((item) => durationError({ ...item, ...candidate }, day))
            const blocks = editing.map((item) => blockFor({ ...item, ...candidate }))
            const stock = !past && blocks.some((block) => block?.kind === 'stock')
            const available = !past && blocks.every((block) => !block)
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
                        : ''
            return (
              <button
                type="button"
                key={day}
                aria-label={`${day} พฤศจิกายน 2569 ${label || (available ? 'ว่าง' : 'เลือกไม่ได้')}`}
                aria-pressed={receive || returns}
                disabled={!available && !receive && !returns}
                className={cn(
                  'tap grid min-h-[46px] place-content-center text-[15px] leading-4 font-semibold',
                  receive || returns
                    ? 'rounded-xl bg-accent text-white'
                    : between
                      ? 'bg-accent-soft text-accent-strong'
                      : isOver
                        ? 'rounded-xl bg-[repeating-linear-gradient(135deg,#f2f4fa_0_4px,white_4px_8px)] text-[#777f94]'
                        : stock
                          ? 'rounded-xl bg-[#fae8e6] text-[#a8231e]'
                          : !available
                            ? 'text-[#a3a6b2]'
                            : '',
                )}
                onClick={() => {
                  if (!available) return
                  if (pickingReturn && day >= pickupDay) {
                    updateWindow({ day: pickupDay, returnDay: day })
                    setDraftPickup(undefined)
                  } else {
                    if (maxDays === 1) updateWindow({ day, returnDay: day })
                    else setDraftPickup(day)
                  }
                }}
              >
                {day}
                {label && <small className="text-[9px] leading-3">{label}</small>}
              </button>
            )
          })}
        </div>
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

      <section
        aria-label="สรุปแต่ละคำขอ"
        className="rounded-[26px] bg-white px-4 py-1.5 shadow-[0_8px_24px_#1e286414]"
      >
        {Array.from(groups, ([name, entries], index) => {
          const groupedWindows = entries.filter(
            (item, position) => entries.findIndex((entry) => sameWindow(entry, item)) === position,
          )
          const unfinished = pickingReturn && (shared || name === club)
          return (
            <div
              key={name}
              className="grid gap-1 py-2.5 [&+div]:border-t-2 [&+div]:border-dashed [&+div]:border-accent"
            >
              <h3 className={cn('text-[13px]', muted)}>
                คำขอ #{index + 1} · {name}
              </h3>
              {groupedWindows.map((item, windowIndex) => {
                const due = item.returnDay ?? item.day
                return (
                  <div key={windowIndex} className="grid gap-1">
                    {groupedWindows.length > 1 && (
                      <small className={muted}>
                        {entries
                          .filter((entry) => sameWindow(entry, item))
                          .map(
                            (entry) => getEquipment(entry.equipmentId)?.name ?? entry.equipmentId,
                          )
                          .join(' · ')}
                      </small>
                    )}
                    {!unfinished && (
                      <span
                        className={cn(
                          pill,
                          'justify-self-end',
                          groupedWindows.length === 1 && '-mt-6',
                        )}
                      >
                        {due === item.day ? 'วันเดียว' : `${due - item.day + 1} วัน`}
                      </span>
                    )}
                    <div className="grid grid-cols-[1fr_40px_1fr] items-center gap-2 text-[clamp(12px,4.3vw,17px)] leading-6 font-semibold">
                      <span>
                        {dateLabel(item.day)} · {item.start}
                      </span>
                      <span aria-hidden className="border-t-2 border-dashed border-[#e3e7f1]" />
                      <span className="text-right">
                        {unfinished ? 'เลือกวันคืน' : `${dateLabel(due)} · ${item.end}`}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          )
        })}
      </section>

      <section className={panel}>
        <h2 className="text-xl font-semibold">
          ยืมไป <span className="font-normal text-[#7b8499]">ใช้ทำอะไร</span>
        </h2>
        {needsGuarantor && (
          <GuarantorField
            value={reviewFields.guarantor ?? ''}
            onChange={(guarantor) => setReviewFields({ ...reviewFields, guarantor })}
          />
        )}
        {quotaError && <p role="alert">{quotaError}</p>}
        <label className="grid gap-1.5 text-sm font-semibold">
          <span>
            ชื่อกิจกรรม <span className="text-[#a8231e]">*</span>
          </span>
          <input
            required
            className={cn('h-12 rounded-[14px] px-3.5 text-[15px] font-normal', soft)}
            value={reviewFields.title}
            onChange={(event) => setReviewFields({ ...reviewFields, title: event.target.value })}
          />
        </label>
        <label className="grid gap-1.5 text-sm font-semibold">
          <span>
            เหตุผลที่ยืม <span className="text-[#a8231e]">*</span>
          </span>
          <textarea
            required
            minLength={10}
            rows={2}
            className={cn(
              'min-h-[68px] resize-y rounded-[14px] px-3.5 py-2.5 text-[15px] font-normal',
              soft,
            )}
            value={reviewFields.reason}
            onChange={(event) => setReviewFields({ ...reviewFields, reason: event.target.value })}
          />
        </label>
        <div className="flex items-start gap-1 text-sm">
          <label className="flex items-start gap-3">
            <input
              type="checkbox"
              required
              className="size-[26px] shrink-0 accent-accent"
              checked={reviewFields.accepted}
              onChange={(event) =>
                setReviewFields({ ...reviewFields, accepted: event.target.checked })
              }
            />
            <span>รับเงื่อนไขการยืม–คืนของ{groups.size > 1 ? `ทั้ง ${groups.size} ชมรม` : 'ชมรม'}</span>
          </label>
          <button
            type="button"
            className="tap font-semibold underline"
            onClick={() => terms.current?.showModal()}
          >
            อ่าน
          </button>
        </div>
        {!!blocked.length && (
          <ul className="grid gap-1 text-sm text-[#a8231e]" role="status">
            {blocked.map(({ booking, block }) => (
              <li key={booking.equipmentId}>
                {getEquipment(booking.equipmentId)?.name} · {block.label}
              </li>
            ))}
          </ul>
        )}
      </section>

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

      <dialog ref={terms} className="member-request-dialog" aria-labelledby="cart-borrow-terms">
        <h2 id="cart-borrow-terms" className="text-xl font-bold">
          เงื่อนไขการยืม–คืน
        </h2>
        <ul className="my-3 list-disc space-y-2 pl-5 text-sm">
          <li>รับและคืนอุปกรณ์ตามวัน เวลา และจุดที่ชมรมกำหนด</li>
          <li>ตรวจสอบสภาพและจำนวนอุปกรณ์ตอนรับ และดูแลอุปกรณ์ตลอดระยะเวลาที่ยืม</li>
          <li>หากอุปกรณ์ชำรุดหรือสูญหาย ให้แจ้งเจ้าหน้าที่ของชมรม</li>
        </ul>
        <button
          type="button"
          className="tap min-h-11 rounded-full bg-accent px-5 text-white"
          onClick={() => terms.current?.close()}
        >
          ปิด
        </button>
      </dialog>
    </form>
  )
}

function BookingTimeDropdown({
  label,
  caption,
  value,
  isUnavailable,
  invalid,
  onSelect,
}: {
  label: string
  caption: string
  value: string
  isUnavailable: (time: string) => boolean
  invalid: boolean
  onSelect: (time: string) => void
}) {
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const menuId = useId()

  function close() {
    trigger.current?.focus()
    setOpen(false)
  }

  return (
    <div
      className="relative min-w-0"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
      onKeyDown={(event) => {
        if (open && event.key === 'Escape') {
          event.preventDefault()
          close()
        }
      }}
    >
      <button
        ref={trigger}
        type="button"
        aria-label={`${label} ${value || 'ตามอุปกรณ์'}`}
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((current) => !current)}
        className={cn(
          'tap grid w-full gap-1 rounded-[18px] bg-sunken px-3 py-2.5 text-left ring-1 ring-inset',
          invalid ? 'ring-tone-danger' : open ? 'ring-accent' : 'ring-transparent',
        )}
      >
        <span className="text-xs text-ink-muted">{caption}</span>
        <span className="flex items-center gap-1.5">
          <strong className="min-w-0 flex-1 truncate text-lg font-semibold tabular-nums">
            {value || 'ตามอุปกรณ์'}
          </strong>
          <Clock size={16} className="shrink-0 text-accent" aria-hidden />
          <ChevronDown
            size={14}
            className={cn('shrink-0 text-ink-muted', open && 'rotate-180')}
            aria-hidden
          />
        </span>
      </button>
      {open && (
        <div
          id={menuId}
          role="group"
          aria-label={`เลือก${label}`}
          className="absolute inset-x-0 top-full z-20 mt-2 max-h-60 overflow-y-auto overscroll-y-contain rounded-[20px] border border-[#e3e7f1] bg-white p-1.5 shadow-[0_12px_30px_#1e28642e]"
        >
          {bookingTimeSlots.map((time) => (
            <button
              key={time}
              type="button"
              disabled={isUnavailable(time)}
              aria-pressed={time === value}
              className={cn(
                'tap flex min-h-11 w-full items-center justify-between rounded-xl px-3 text-sm font-semibold tabular-nums focus-visible:-outline-offset-2 disabled:cursor-not-allowed disabled:bg-transparent disabled:text-ink-muted/60',
                time === value ? 'bg-accent-soft text-accent-strong' : 'hover:bg-sunken',
              )}
              onClick={() => {
                onSelect(time)
                close()
              }}
            >
              {time}
              {time === value && <Check size={16} aria-hidden />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
