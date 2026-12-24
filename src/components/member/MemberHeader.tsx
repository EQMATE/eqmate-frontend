import MemberOriginLink from './MemberOriginLink'
import { useMemberBack } from '../../utils/useMemberBack'
import { Bell, ChevronLeft, ShoppingBag, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'

function CountLink({
  to,
  label,
  count,
  icon: Icon,
}: {
  to: string
  label: string
  count: number
  icon: LucideIcon
}) {
  return (
    <MemberOriginLink
      to={to}
      aria-label={label}
      className="tap relative flex size-12 shrink-0 items-center justify-center rounded-full bg-frost text-ink"
    >
      <Icon aria-hidden className="size-[21px]" strokeWidth={2} />
      {count > 0 && (
        <span
          aria-hidden
          className="absolute top-0 right-0 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-accent px-1 text-[11px] font-bold text-white"
        >
          {count}
        </span>
      )}
    </MemberOriginLink>
  )
}

export function EqmateLogo() {
  return (
    <svg aria-hidden width="32" height="32" viewBox="0 0 32 32" className="shrink-0">
      <rect width="32" height="32" rx="10" className="fill-accent" />
      <path
        d="M10 12h12l-3-3M22 20H10l3 3"
        stroke="#fff"
        strokeWidth="2.2"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

type MemberHeaderProps = {
  notifications: number
  cartItems: number
  /** Query string kept on the cart link (e.g. a `?case=` preview scenario). */
  cartQuery?: string
  showCart?: boolean
  title?: string
  backTo?: string
  backLabel?: string
}

/** Top bar of the member screens: logo, notifications and cart (R3Main header). */
export default function MemberHeader({
  notifications,
  cartItems,
  cartQuery = '',
  showCart = true,
  title,
  backTo = '/member',
  backLabel = 'ย้อนกลับหน้าแรก',
}: MemberHeaderProps) {
  const back = useMemberBack(backTo, backLabel)
  return (
    <header className="flex items-center gap-2 pt-[max(18px,env(safe-area-inset-top))] pr-4 pb-1 pl-5 font-thai text-ink">
      {title ? (
        <>
          <Link
            {...back}
            className="tap grid size-12 shrink-0 place-items-center rounded-full bg-frost"
          >
            <ChevronLeft aria-hidden size={21} />
          </Link>
          <h1 className="min-w-0 flex-1 text-xl leading-8 font-bold text-[#111827] min-[370px]:text-2xl">
            {title}
          </h1>
        </>
      ) : (
        <Link
          to="/member"
          className="flex min-h-12 flex-1 items-center gap-2 text-[19px] font-bold tracking-[-0.01em] text-ink"
        >
          <EqmateLogo />
          EQmate
        </Link>
      )}
      <CountLink
        to="/member/notifications"
        icon={Bell}
        count={notifications}
        label={notifications ? `การแจ้งเตือน ${notifications} รายการใหม่` : 'การแจ้งเตือน'}
      />
      {showCart && (
        <CountLink
          to={`/member/cart${cartQuery}`}
          icon={ShoppingBag}
          count={cartItems}
          label={cartItems ? `ตะกร้า มี ${cartItems} ชิ้น` : 'ตะกร้า'}
        />
      )}
    </header>
  )
}
