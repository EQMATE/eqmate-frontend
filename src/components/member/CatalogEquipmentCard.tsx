import { requiresSpecialApproval } from '../../features/borrowing/special-approval'
import MemberOriginLink from './MemberOriginLink'
import { Check, ChevronRight, Hourglass, LockKeyhole, ShieldAlert } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Booking } from '../../features/borrowing/booking'
import { borrowingAccess } from '../../features/borrowing/guest-policy'
import { clubs } from '../../features/clubs/club-directory'
import { photographyClub, type Equipment } from '../../features/equipment/catalog'
import camera from '../../assets/member/account/club-camera.svg'
import microphone from '../../assets/member/account/club-microphone.svg'
import speaker from '../../assets/member/catalog/speaker.svg'
import { cn } from '../../utils/cn'

type Props = {
  inCart: boolean
  onAddToCart: () => void
  item: Equipment
  available: number
  restricted: boolean
  query: string
  catalogSearch: string
  booking: Booking
  pendingRequestId?: string
}

const illustrations: Record<string, string> = {
  'EQ-CAM-110': camera,
  'EQ-CAM-108': camera,
  'EQ-AUD-122': microphone,
  'EQ-SPK-012': speaker,
}
const action =
  'tap grid min-h-11 flex-1 place-items-center rounded-full px-2 text-center font-semibold'

export default function CatalogEquipmentCard({
  item,
  available,
  restricted,
  query,
  catalogSearch,
  booking,
  pendingRequestId,
  inCart,
  onAddToCart,
}: Props) {
  const blocked = borrowingAccess(item.id) === 'blocked'
  const special = requiresSpecialApproval(item)
  const repair = item.status === 'อยู่ระหว่างซ่อม'
  const Icon =
    blocked || restricted
      ? LockKeyhole
      : pendingRequestId
        ? Hourglass
        : special
          ? ShieldAlert
          : Check
  const clubName = item.club ?? photographyClub
  const club = clubs.find((entry) => entry.name === clubName)
  const detail = '/member/equipment/' + item.id + query
  const canBorrow = !blocked && !restricted && !pendingRequestId && available > 0
  const bookingState = { catalogSearch, selectedDay: booking.day }
  const illustration = illustrations[item.id]

  return (
    <article className="flex h-full min-w-0 flex-col gap-2 rounded-[26px] bg-white px-2 pt-2 pb-3">
      <Link
        to={detail}
        state={{ catalogSearch }}
        aria-label={item.name}
        className="tap relative grid h-32 place-items-center overflow-hidden rounded-[20px] bg-sunken"
      >
        <img
          src={illustration ?? item.image}
          alt=""
          className={cn(
            'object-contain mix-blend-multiply',
            illustration ? 'size-[100px]' : 'h-[100px] w-[100px]',
            !available && 'opacity-45',
          )}
        />
        <span
          className={cn(
            'absolute top-1.5 left-1.5 inline-flex min-h-6 max-w-[calc(100%-12px)] items-center rounded-full px-[9px] text-[11px] font-semibold',
            available
              ? 'bg-[#e2f3e6] text-[#1c6b36]'
              : repair
                ? 'bg-[#fff0d4] text-[#8a5300]'
                : 'bg-[#e8ebf2] text-[#4b5468]',
          )}
        >
          {available
            ? `ว่าง ${available}/${item.total}`
            : item.available
              ? 'ไม่ว่างช่วงที่เลือก'
              : item.status}
        </span>
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 px-1.5">
        <h3 className="min-h-[42px] text-[15px] leading-[21px] font-semibold">
          <Link className="line-clamp-2" to={detail} state={{ catalogSearch }}>
            {item.name}
          </Link>
        </h3>
        <p className="text-xs leading-[17px] text-ink-muted">{clubName}</p>
        <div className="mt-auto pt-2.5">
          <p
            className={cn(
              'flex items-start gap-[5px] border-t border-[#e3e7f1] pt-2.5 text-[13px] leading-[19px] font-semibold',
              blocked || restricted
                ? 'text-[#4b5468]'
                : pendingRequestId || special
                  ? 'text-[#8a5300]'
                  : 'text-[#1c6b36]',
            )}
          >
            <Icon size={15} aria-hidden className="mt-0.5 shrink-0" />
            {restricted
              ? 'สิทธิ์การยืมถูกระงับ'
              : blocked
                ? 'เฉพาะสมาชิกชมรม'
                : pendingRequestId
                  ? 'มีคำขอรออนุมัติ'
                  : special
                    ? 'ต้องอนุมัติพิเศษ'
                    : 'มีสิทธิ์ยืม'}
          </p>
          {pendingRequestId && (
            <MemberOriginLink
              to={`/member/borrowings/${pendingRequestId}${query}`}
              className="inline-flex min-h-8 items-center gap-0.5 text-[13px] font-semibold text-accent-strong underline underline-offset-[3px]"
            >
              ดูคำขอ <ChevronRight aria-hidden size={14} />
            </MemberOriginLink>
          )}
          {blocked && !restricted && (
            <>
              <p className="mt-0.5 text-xs leading-[17px] text-ink-muted">เข้าร่วมชมรมก่อนจึงยืมได้</p>
              <Link
                to={detail}
                state={{ catalogSearch }}
                className="inline-flex min-h-8 items-center gap-0.5 text-[13px] font-semibold text-accent-strong underline underline-offset-[3px]"
              >
                ดูเงื่อนไข <ChevronRight aria-hidden size={14} />
              </Link>
            </>
          )}
        </div>
        <div className="mt-3 flex gap-1.5">
          {pendingRequestId ? (
            <button
              type="button"
              disabled
              className={cn(action, 'cursor-not-allowed bg-sunken text-[13px] text-ink-muted')}
            >
              รออนุมัติ
            </button>
          ) : canBorrow ? (
            <>
              <MemberOriginLink
                to={`/member/borrow/form${query}`}
                state={{
                  origin: 'catalog',
                  catalogSearch,
                  items: [booking],
                }}
                className={cn(action, 'bg-accent text-sm text-white')}
              >
                ยืมเลย
              </MemberOriginLink>
              {inCart ? (
                <MemberOriginLink
                  to={`/member/cart${query}`}
                  aria-label={`${item.name} อยู่ในตะกร้าแล้ว`}
                  className="tap grid size-11 shrink-0 place-items-center rounded-full bg-tone-success-bg text-tone-success ring-1 ring-inset ring-[#72c891]"
                >
                  <Check aria-hidden size={20} />
                </MemberOriginLink>
              ) : (
                <button
                  type="button"
                  onClick={onAddToCart}
                  aria-label={`เพิ่ม ${item.name} ลงตะกร้า`}
                  className="tap grid size-11 shrink-0 place-items-center rounded-full bg-accent-soft text-accent ring-1 ring-inset ring-[#c4cbff]"
                >
                  <svg
                    aria-hidden="true"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 8h14l-1.2 11.1a1 1 0 0 1-1 .9H7.2a1 1 0 0 1-1-.9zM9 8V6a3 3 0 0 1 6 0v2m-5 6h4m-2-2v4" />
                  </svg>
                </button>
              )}
            </>
          ) : (
            <MemberOriginLink
              to={blocked && club && !restricted ? '/member/clubs/' + club.id + query : detail}
              state={bookingState}
              className={cn(action, 'bg-sunken text-[13px]')}
            >
              {blocked && club && !restricted ? 'ขอเข้าร่วมชมรม' : 'ดูรายละเอียด'}
            </MemberOriginLink>
          )}
        </div>
      </div>
    </article>
  )
}
