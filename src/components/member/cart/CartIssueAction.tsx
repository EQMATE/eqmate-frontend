import { ArrowLeftRight, CalendarDays, Check, ChevronRight, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import MemberOriginLink from '../MemberOriginLink'
import type { Booking } from '../../../features/borrowing/booking'
import {
  currentBookingCapacity,
  guestQuotaError,
  type BorrowingCase,
  type getBookingBlock,
  type readReservations,
} from '../../../features/borrowing/booking-policy'
import { itemClub } from '../../../features/borrowing/submission'
import {
  clubs,
  getClubApplicationDate,
  membershipStatus,
} from '../../../features/clubs/club-directory'
import {
  getEquipment,
  photographyClub,
  searchableEquipment,
} from '../../../features/equipment/catalog'
import { cn } from '../../../utils/cn'
import CartDateSheet from './CartDateSheet'
import ClubApplicationSheet from '../ClubApplicationSheet'
import CartOtherClubSheet from './CartOtherClubSheet'
import { cartIllustrations } from './shared'

export type CartBlock = ReturnType<typeof getBookingBlock>

const action =
  'tap inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-4 text-center text-sm font-semibold'
const primary = cn(action, 'bg-accent text-white')

export default function CartIssueAction({
  entry,
  block,
  caseQuery,
  changeQuantity,
  cartItems,
  blockFor,
  onResolve,
  scenario,
  reservations,
}: {
  entry: Booking
  block: CartBlock
  caseQuery: string
  changeQuantity: (entry: Booking, quantity: number) => void
  cartItems: Booking[]
  blockFor: (booking: Booking) => CartBlock
  onResolve: (previous: Booking[], replacements: Booking[]) => boolean
  scenario?: BorrowingCase
  reservations: ReturnType<typeof readReservations>
}) {
  const availability = `/member/equipment/${entry.equipmentId}/availability${caseQuery}`
  const equipment = getEquipment(entry.equipmentId)
  const clubName = itemClub(entry)
  const club = clubs.find((candidate) => candidate.name === clubName)
  const alertKey = `eqmate-cart-stock-alert:${entry.equipmentId}`
  const [watching, setWatching] = useState(() => {
    try {
      return sessionStorage.getItem(alertKey) === '1'
    } catch {
      return false
    }
  })
  const pending = Boolean(club && getClubApplicationDate(club.id))
  const [, refreshApplication] = useState(0)
  const rejected = Boolean(club && membershipStatus(club) === 'ถูกปฏิเสธ')
  const [sheet, setSheet] = useState<'join' | 'date' | 'other'>()
  const [error, setError] = useState('')
  const dialog = useRef<HTMLDialogElement>(null)

  const equipmentChoices =
    entry.equipmentId === 'EQ-TRI-102'
      ? ['EQ-TRI-210', 'EQ-TRI-310']
      : rejected && entry.equipmentId === 'EQ-CAM-108'
        ? ['EQ-CAM-110']
        : []
  const alternatives = equipmentChoices.flatMap((equipmentId) => {
    const equipment = getEquipment(equipmentId)
    const replacement = { ...entry, equipmentId, reapplicationOf: undefined }
    if (
      !equipment ||
      cartItems.some((item) => item.equipmentId === equipmentId) ||
      blockFor(replacement) ||
      guestQuotaError([replacement], reservations)
    )
      return []
    return [
      {
        equipment,
        capacity: currentBookingCapacity(replacement, scenario, false, reservations),
        sameRequest: cartItems.some((item) => itemClub(item) === equipment.club && !blockFor(item)),
      },
    ]
  })

  function open(next: typeof sheet) {
    setError('')
    setSheet(next)
    if (next !== 'join') dialog.current?.showModal()
  }

  function close() {
    dialog.current?.close()
  }

  const date = `${entry.day}${entry.returnDay && entry.returnDay !== entry.day ? `–${entry.returnDay}` : ''} พ.ย.`
  const title =
    sheet === 'join' ? `ขอเข้าร่วม${clubName}` : sheet === 'other' ? 'ยืมจากชมรมอื่น' : 'เปลี่ยนวันรับคืน'

  if (!block) return null

  return (
    <>
      {block.kind === 'permission' &&
        (club && equipment?.permission === 'members-only' ? (
          <button
            type="button"
            className={cn(
              action,
              pending ? 'bg-tone-warning-bg text-tone-warning' : 'bg-accent text-white',
            )}
            onClick={() => open('join')}
          >
            {pending ? 'รอตอบรับจากชมรม' : 'ขอเข้าร่วมชมรม'}
          </button>
        ) : (
          <MemberOriginLink
            className={primary}
            to={availability}
            state={{ selectedDay: entry.day }}
          >
            เลือกช่วงเวลาใหม่
          </MemberOriginLink>
        ))}
      {alternatives.length > 0 && (
        <button
          type="button"
          className="tap flex min-h-16 items-center gap-2.5 rounded-2xl bg-tone-success-bg px-3 text-left text-ink"
          onClick={() => open('other')}
        >
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white text-tone-success">
            <ArrowLeftRight aria-hidden size={15} />
          </span>
          <span className="min-w-0 flex-1">
            <strong className="block text-sm font-semibold">
              อีก {alternatives.length} ชมรมมีว่างวันนี้
            </strong>
            <span className="block text-xs text-tone-success">{date} · ยืมได้ทันที</span>
          </span>
          <ChevronRight aria-hidden size={16} className="text-tone-success" />
        </button>
      )}
      {block.kind === 'stock' && (
        <div className="grid gap-2.5">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className={cn(action, 'bg-sunken text-ink')}
              onClick={() => open('date')}
            >
              <CalendarDays aria-hidden size={16} /> เปลี่ยนวัน
            </button>
            {block.limit ? (
              <button
                type="button"
                className={cn(primary, 'flex-1')}
                onClick={() => changeQuantity(entry, block.limit)}
              >
                ปรับจำนวนเหลือ {block.limit} ชิ้น
              </button>
            ) : (
              <button
                type="button"
                className={cn(
                  action,
                  'flex-1',
                  watching ? 'bg-tone-success-bg text-tone-success' : 'bg-accent text-white',
                )}
                aria-pressed={watching}
                onClick={() => {
                  const next = !watching
                  try {
                    if (next) sessionStorage.setItem(alertKey, '1')
                    else sessionStorage.removeItem(alertKey)
                  } catch {
                    // The current view retains the preference.
                  }
                  setWatching(next)
                }}
              >
                {watching && <Check aria-hidden size={16} />}
                {watching ? 'จะแจ้งเตือนเมื่อว่าง' : 'แจ้งฉันเมื่อว่าง'}
              </button>
            )}
          </div>
        </div>
      )}
      {block.kind === 'pending' && (
        <Link className={primary} to={`/member/borrowings/${block.requestId}${caseQuery}`}>
          ดูคำขอ {block.requestId}
        </Link>
      )}
      {block.kind === 'score' && (
        <MemberOriginLink className={primary} to={`/member/reliability-score${caseQuery}`}>
          ดูคะแนนและข้อจำกัด
        </MemberOriginLink>
      )}
      <dialog
        ref={dialog}
        aria-label={title}
        onClose={() => setSheet(undefined)}
        className="member-cart-sheet fixed inset-x-0 top-auto bottom-0 mx-auto max-h-dvh w-full max-w-[560px] overflow-y-auto rounded-t-[32px] bg-white px-5 pt-2.5 pb-[max(28px,env(safe-area-inset-bottom))] text-ink backdrop:bg-[#1418306b]"
        onClick={(event) => {
          if (
            event.target === event.currentTarget &&
            event.clientY < event.currentTarget.getBoundingClientRect().top
          )
            close()
        }}
      >
        <div
          aria-hidden
          className={cn(
            'mx-auto h-[5px] w-10 rounded-full bg-[#e0e4ef]',
            sheet === 'join' ? 'mb-[18px]' : 'mb-3',
          )}
        />
        {sheet && sheet !== 'join' && (
          <div className="mb-3 flex min-h-10 items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold">
                {sheet === 'date' ? (
                  <>
                    เปลี่ยนวัน <span className="font-normal text-[#64748b]">รับ–คืน</span>
                  </>
                ) : (
                  'ยืมจากชมรมอื่น'
                )}
              </h2>
            </div>
            <button
              type="button"
              aria-label="ปิด"
              className="tap grid size-10 shrink-0 place-items-center rounded-full bg-sunken"
              onClick={close}
            >
              <X aria-hidden size={18} />
            </button>
          </div>
        )}
        {sheet === 'date' && (
          <CartDateSheet
            entry={entry}
            club={clubName}
            clubItems={cartItems.filter((item) => itemClub(item) === clubName)}
            blockFor={blockFor}
            onSave={(bookings) => {
              const originals = bookings.map(
                (booking) =>
                  cartItems.find((item) => item.equipmentId === booking.equipmentId) ?? booking,
              )
              if (onResolve(originals, bookings)) return true
              setError('บันทึกวันใหม่ไม่ได้ กรุณาตรวจสอบรายการแล้วลองอีกครั้ง')
              return false
            }}
            onClose={close}
          />
        )}
        {sheet === 'other' && (
          <CartOtherClubSheet
            entry={entry}
            options={alternatives}
            onChoose={(equipmentId) => {
              if (onResolve([entry], [{ ...entry, equipmentId, reapplicationOf: undefined }]))
                close()
              else setError('ย้ายรายการไม่ได้ กรุณาลองอีกครั้ง')
            }}
          />
        )}
        {error && (
          <p role="alert" className="mt-2 text-sm text-tone-danger">
            {error}
          </p>
        )}
      </dialog>
      {sheet === 'join' && club && equipment && (
        <ClubApplicationSheet
          club={club}
          cartEquipment={{
            name: equipment.name,
            image: cartIllustrations[equipment.id] ?? equipment.image,
          }}
          equipmentCount={searchableEquipment.reduce(
            (count, item) =>
              (item.club ?? photographyClub) === club.name ? count + item.total : count,
            0,
          )}
          openLending={searchableEquipment.some(
            (item) =>
              (item.club ?? photographyClub) === club.name && item.permission !== 'members-only',
          )}
          onChange={() => refreshApplication((revision) => revision + 1)}
          onClose={() => setSheet(undefined)}
        />
      )}
    </>
  )
}
