import {
  CalendarDays,
  Check,
  CircleX,
  Hourglass,
  Package,
  TriangleAlert,
  type LucideIcon,
} from 'lucide-react'
import type { StatusIcon, StatusLabel, StatusTone } from '../../features/borrowing/home-summary'
import { statusPresentation } from '../../features/borrowing/status-labels'
import { cn } from '../../utils/cn'

const toneClass: Record<StatusTone, string> = {
  accent: 'bg-accent-soft text-accent-strong',
  'accent-solid': 'bg-accent text-white',
  success: 'bg-tone-success-bg text-tone-success',
  warning: 'bg-tone-warning-bg text-tone-warning',
  danger: 'bg-tone-danger-bg text-tone-danger',
  neutral: 'bg-tone-neutral-bg text-tone-neutral',
}

const icons: Record<StatusIcon, LucideIcon> = {
  hourglass: Hourglass,
  calendar: CalendarDays,
  package: Package,
  check: Check,
  alert: TriangleAlert,
  x: CircleX,
}

type StatusBadgeProps = Pick<StatusLabel, 'label'> & Partial<Pick<StatusLabel, 'tone' | 'icon'>> & {
  /** `md` is the 28 px countdown pill of the due card, `sm` the 24 px pill of list rows. */
  size?: 'sm' | 'md'
  className?: string
}

/** Rounded status pill with a leading icon (R3Main, R3Borrowed, R3Equipment). */
export default function StatusBadge({
  label,
  tone = 'neutral',
  icon = 'hourglass',
  size = 'sm',
  className,
}: StatusBadgeProps) {
  const presentation = statusPresentation(label)
  const Icon = icons[presentation?.icon ?? icon]
  return (
    <span
      data-loan-status
      className={cn(
        'inline-flex shrink-0 items-center gap-1 rounded-full font-semibold whitespace-nowrap',
        size === 'md' ? 'h-7 gap-[5px] px-[11px] text-[13px]' : 'h-6 pr-[9px] pl-[7px] text-xs',
        toneClass[presentation?.tone ?? tone],
        className,
      )}
    >
      <Icon aria-hidden className={size === 'md' ? 'size-3.5' : 'size-[13px]'} strokeWidth={2.4} />
      {label}
    </span>
  )
}
