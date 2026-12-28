import { Box, History, ShoppingBag, House, User, type LucideIcon } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { cn } from '../../utils/cn'

type NavItem = { to: string; label: string; icon: LucideIcon }

const items: NavItem[] = [
  { to: '/member', label: 'หน้าแรก', icon: House },
  { to: '/member/equipment', label: 'อุปกรณ์', icon: Box },
  { to: '/member/history', label: 'การยืมของฉัน', icon: ShoppingBag },
  { to: '/member/profile', label: 'บัญชี', icon: User },
]

type MemberBottomNavProps = {
  /** Extra query kept on each link (preview scenarios such as `?case=`). */
  query?: (to: string) => string
  solid?: boolean
  discovery?: boolean
}

export default function MemberBottomNav({
  query = () => '',
  solid = false,
  discovery = false,
}: MemberBottomNavProps) {
  return (
    <nav
      aria-label="เมนูหลัก"
      className={cn(
        'fixed inset-x-4 z-40 mx-auto flex h-16 max-w-[400px] items-center justify-between rounded-full border border-white/65 bg-[linear-gradient(135deg,#ffffff6b,#ffffff1f)] px-1.5 font-thai shadow-[inset_0_1px_0_#fffffff2,inset_0_-1px_0_#ffffff4d,0_12px_32px_#1e28642e] backdrop-blur-[16px] backdrop-saturate-[1.8]',
        discovery
          ? 'bottom-[calc(16px+env(safe-area-inset-bottom))] h-[68px] bg-white bg-none shadow-[0_12px_30px_#14183c40]'
          : 'bottom-[calc(22px+env(safe-area-inset-bottom))]',
        solid && 'h-[68px] bg-white bg-none shadow-[0_14px_28px_#1e286447]',
      )}
    >
      {items.map(({ to, label, icon }) => {
        const Icon = discovery && to === '/member/history' ? History : icon
        return (
          <NavLink
            key={to}
            to={to + query(to)}
            end
            aria-label={label}
            className={({ isActive }) =>
              cn(
                'tap flex h-[52px] items-center justify-center rounded-full text-sm font-semibold whitespace-nowrap',
                isActive || (discovery && to === '/member')
                  ? cn(
                      'shrink-0 gap-[7px] pr-[18px] pl-3.5',
                      discovery
                        ? 'h-14 bg-white text-ink'
                        : solid
                          ? 'h-14 bg-accent-soft text-accent-strong'
                          : 'bg-white/72 text-[#5458e4] shadow-[inset_0_1px_1px_white,inset_0_-1px_2px_#5458e41f,0_3px_10px_#1e28641f]',
                    )
                  : cn('w-14 min-w-11', solid || discovery ? 'text-ink-muted' : 'text-[#111827]'),
              )
            }
          >
            {({ isActive }) => (
              <>
                <Icon aria-hidden className="size-[22px] shrink-0" strokeWidth={2} />
                {(isActive || (discovery && to === '/member')) && <span aria-hidden>{label}</span>}
              </>
            )}
          </NavLink>
        )
      })}
    </nav>
  )
}

/** Space reserved at the end of a page so the floating nav never covers content. */
export function BottomNavSpacer() {
  return <div aria-hidden className="h-[calc(120px+env(safe-area-inset-bottom))] shrink-0" />
}
