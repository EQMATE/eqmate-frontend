import type { IconName } from '../../assets/staff-icons'
import { cn } from '../../utils/cn'
import Icon from '../ui/Icon'

export type OverviewTone = 'warning' | 'success' | 'neutral'

const overviewTone: Record<OverviewTone, { text: string; ring: string }> = {
  warning: { text: 'text-status-warning', ring: 'border-ring-warning' },
  success: { text: 'text-status-success-alt', ring: 'border-ring-success' },
  neutral: { text: 'text-status-neutral', ring: 'border-ring-neutral' },
}

type OverviewStatCardProps = { value: number; label: string; tone: OverviewTone }

export function OverviewStatCard({ value, label, tone }: OverviewStatCardProps) {
  const style = overviewTone[tone]
  return (
    <div
      className={cn(
        'flex h-[173px] w-[130px] shrink-0 snap-start flex-col items-center rounded-lg border-4 bg-white pt-[11px] shadow-neu-card',
        style.ring,
        style.text,
      )}
    >
      <span className="text-display-stat">{value}</span>
      <span className="mt-[15px] w-[70px] text-center text-stat-label-lg leading-[18px]">
        {label}
      </span>
    </div>
  )
}

export type StatTone = 'brand' | 'success' | 'warning' | 'danger'

const statTone: Record<StatTone, { circle: string; value: string; label: string }> = {
  brand: {
    circle: 'bg-(image:--gradient-status-brand)',
    value: 'text-brand-indigo',
    label: 'text-brand-primary',
  },
  success: {
    circle: 'bg-(image:--gradient-status-success)',
    value: 'text-status-success',
    label: 'text-status-success',
  },
  warning: {
    circle: 'bg-(image:--gradient-status-warning)',
    value: 'text-status-warning',
    label: 'text-status-warning-label',
  },
  danger: {
    circle: 'bg-(image:--gradient-status-danger)',
    value: 'text-status-danger',
    label: 'text-status-danger',
  },
}

type StatCardProps = {
  value: number
  label: string
  icon: IconName
  tone: StatTone
  /** Quick filter state: selected style (`1:2188`) and `aria-pressed`. */
  selected?: boolean
  iconClass?: string
  onClick: () => void
}

export function StatCard({
  value,
  label,
  icon,
  tone,
  selected = false,
  iconClass = 'size-8',
  onClick,
}: StatCardProps) {
  const style = statTone[tone]
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        'flex h-[115px] w-[102px] shrink-0 snap-start flex-col rounded-lg border-2 border-white pt-[13px] pl-[7px] text-left backdrop-blur-glass focus-visible:outline-2 focus-visible:outline-brand-primary',
        selected ? 'bg-surface-glass-selected' : 'bg-surface-glass',
      )}
    >
      <span className="flex w-[45px] justify-center">
        <span
          className={cn(
            'flex size-[45px] items-center justify-center rounded-full shadow-neu-icon',
            style.circle,
          )}
        >
          <Icon name={icon} className={cn(iconClass, 'text-text-on-brand')} />
        </span>
      </span>
      <span className={cn('mt-1 text-stat-number', style.value)}>{value}</span>
      <span className={cn('text-micro whitespace-nowrap', style.label)}>{label}</span>
    </button>
  )
}
