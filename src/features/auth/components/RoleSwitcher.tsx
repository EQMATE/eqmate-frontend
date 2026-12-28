import { Check, ChevronDown, UserPlus, Users } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { Link, NavLink, useMatch, useNavigate } from 'react-router-dom'
import { clubs, membershipStatus } from '../../clubs/club-directory'
import { clubOptions, signIn, type Account } from '../session'
import { cn } from '../../../utils/cn'

type RoleOption = { role: Account; club: string; title: string; sub: string }

function roleOptions(): RoleOption[] {
  const memberClubs = clubs.filter((club) => membershipStatus(club) === 'สมาชิก').length
  const staffClub = clubOptions('STAFF')[0]
  const adminClub = clubOptions('GROUP_ADMIN')[0]
  return [
    { role: 'MEMBER', club: '', title: 'สมาชิก · ทุกชมรม', sub: `ยืมอุปกรณ์ได้ทั้ง ${memberClubs} ชมรม` },
    ...(staffClub
      ? [
          {
            role: 'STAFF' as const,
            club: staffClub,
            title: `Staff · ${staffClub}`,
            sub: 'ตรวจและอนุมัติคำขอยืม',
          },
        ]
      : []),
    ...(adminClub
      ? [
          {
            role: 'GROUP_ADMIN' as const,
            club: adminClub,
            title: `แอดมิน · ${adminClub}`,
            sub: 'จัดการสมาชิกและอุปกรณ์',
          },
        ]
      : []),
  ]
}

const segment =
  'tap flex h-12 min-w-0 items-center justify-center gap-1.5 rounded-full px-2.5 text-sm font-semibold whitespace-nowrap'

/**
 * "สมาชิก ▾ | ขอเข้าร่วมชมรม" toggle of the member home (R3Main). The member half opens the role
 * menu; picking another role signs in to it and opens that role's home.
 */
export default function RoleSwitcher({ className = 'mx-4 mt-2.5' }: { className?: string }) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const menuId = useId()
  const navigate = useNavigate()
  const isJoinClubsPage = useMatch('/member/guest')
  const options = roleOptions()

  useEffect(() => {
    if (!open) return
    const close = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [open])

  function pick({ role, club }: RoleOption) {
    setOpen(false)
    if (role === 'MEMBER') {
      trigger.current?.focus()
      return
    }
    navigate(signIn(role, club))
  }

  return (
    <div
      ref={root}
      className={cn('relative font-thai', className)}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !open) return
        event.preventDefault()
        setOpen(false)
        trigger.current?.focus()
      }}
    >
      <div
        role="group"
        aria-label="สลับบทบาท"
        className="grid grid-cols-2 gap-1 rounded-full bg-frost-soft p-1"
      >
        {isJoinClubsPage ? (
          <Link to="/member" className={cn(segment, 'text-ink')}>
            <Users aria-hidden className="size-[17px] shrink-0" strokeWidth={2.2} />
            <span className="truncate">สมาชิก</span>
          </Link>
        ) : (
          <button
            ref={trigger}
            type="button"
            aria-haspopup="menu"
            aria-expanded={open}
            aria-controls={open ? menuId : undefined}
            onClick={() => setOpen((value) => !value)}
            className={cn(segment, 'bg-accent text-white')}
          >
            <Users aria-hidden className="size-[17px] shrink-0" strokeWidth={2.2} />
            <span className="truncate">สมาชิก</span>
            <ChevronDown
              aria-hidden
              className={cn(
                'size-[15px] shrink-0 transition-transform motion-reduce:transition-none',
                open && 'rotate-180',
              )}
              strokeWidth={2.2}
            />
          </button>
        )}
        <NavLink
          to="/member/guest"
          end
          className={({ isActive }) =>
            cn(segment, isActive ? 'bg-accent text-white' : 'text-ink')
          }
        >
          <UserPlus aria-hidden className="size-[17px] shrink-0" strokeWidth={2.2} />
          <span className="truncate">ขอเข้าร่วมชมรม</span>
        </NavLink>
      </div>
      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label="เลือกบทบาท"
          className="absolute inset-x-0 top-[calc(100%+8px)] z-30 flex flex-col gap-0.5 rounded-card bg-white p-1.5 text-ink shadow-menu motion-safe:animate-rise"
        >
          <p className="px-3.5 pt-2 pb-1 text-xs text-ink-muted">ใช้งานในบทบาท</p>
          {options.map((option) => {
            const current = option.role === 'MEMBER'
            return (
              <button
                key={option.role}
                type="button"
                role="menuitemradio"
                aria-checked={current}
                onClick={() => pick(option)}
                className={cn(
                  'tap flex min-h-[60px] w-full items-center gap-2.5 rounded-tile px-3.5 py-2 text-left',
                  current && 'bg-sunken',
                )}
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] leading-[21px] font-semibold">
                    {option.title}
                  </span>
                  <span className="block text-xs leading-[17px] text-ink-muted">{option.sub}</span>
                </span>
                {current && (
                  <Check
                    aria-hidden
                    className="size-[18px] shrink-0 text-accent"
                    strokeWidth={2.4}
                  />
                )}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
