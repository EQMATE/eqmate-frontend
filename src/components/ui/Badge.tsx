import type { ReactNode } from 'react'
import { cn } from '../../utils/cn'

/** Status pill used on detail and review screens (`1:2339`, `1:5261`, `1:5333`): 10/600, 3 × 9 padding. */
export type BadgeTone = 'brand' | 'success' | 'success-strong' | 'warning' | 'danger' | 'neutral'

const toneClass: Record<BadgeTone, string> = {
  brand: 'bg-brand-tint text-brand-primary',
  success: 'bg-status-success-tint text-status-success-deep',
  'success-strong': 'bg-status-success-tint-strong text-status-success-deep',
  warning: 'bg-status-warning-tint text-status-warning-deep',
  danger: 'bg-status-danger-tint text-status-danger-text',
  neutral: 'bg-neutral-tint text-text-muted',
}

type BadgeProps = {
  tone: BadgeTone
  children: ReactNode
  className?: string
}

export default function Badge({ tone, children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center rounded-pill px-[9px] py-[3px] text-micro leading-3 whitespace-nowrap',
        toneClass[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}
