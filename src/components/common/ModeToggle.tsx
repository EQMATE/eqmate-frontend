import { Link } from 'react-router-dom'
import type { IconName } from '../../assets/staff-icons'
import { cn } from '../../utils/cn'
import Icon from '../ui/Icon'

export type StaffMode = 'borrow' | 'stock'

const SEGMENTS: Array<{ mode: StaffMode; label: string; to: string; icon: IconName }> = [
  { mode: 'borrow', label: 'โหมดยืม-คืน', to: '/staff/dashboard', icon: 'clip' },
  { mode: 'stock', label: 'โหมดคลัง', to: '/staff/stock', icon: 'boxSm' },
]

export default function ModeToggle({ mode }: { mode: StaffMode }) {
  return (
    <nav
      aria-label="สลับโหมด"
      className="flex h-10 w-full max-w-toggle-w gap-1 rounded-xl border-[1.5px] border-white bg-surface-toggle p-1"
    >
      {SEGMENTS.map((segment) => {
        const active = segment.mode === mode
        const content = (
          <>
            <Icon name={segment.icon} className="size-[18px]" />
            {segment.label}
          </>
        )
        const base =
          'flex h-[30px] min-w-0 flex-1 items-center justify-center gap-[7px] rounded-md px-2 text-toggle-label whitespace-nowrap'

        return active ? (
          <span
            key={segment.mode}
            aria-current="page"
            className={cn(base, 'bg-(image:--gradient-brand) text-text-on-brand shadow-brand')}
          >
            {content}
          </span>
        ) : (
          <Link
            key={segment.mode}
            to={segment.to}
            className={cn(
              base,
              'hit-area text-text-muted focus-visible:outline-2 focus-visible:outline-brand-primary',
            )}
          >
            {content}
          </Link>
        )
      })}
    </nav>
  )
}
