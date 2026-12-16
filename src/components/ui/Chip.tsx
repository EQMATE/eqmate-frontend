import { cn } from '../../utils/cn'

export type ChipTone = 'brand' | 'success' | 'danger'

type ChipProps = {
  label: string
  selected?: boolean
  tone?: ChipTone
  onClick?: () => void
}

const selectedClass: Record<ChipTone, string> = {
  brand: 'bg-brand-primary border-brand-primary text-text-on-brand',
  success: 'bg-status-success border-status-success text-text-on-brand',
  // Selected "หมด" is not designed; solid danger follows the selected = solid fill pattern.
  danger: 'bg-status-danger-text border-status-danger-text text-text-on-brand',
}

const idleClass: Record<ChipTone, string> = {
  brand: 'bg-white border-border-chip text-brand-primary',
  success: 'bg-white border-border-chip text-brand-primary',
  danger: 'bg-status-danger-soft border-status-danger-text text-status-danger-text',
}

export default function Chip({ label, selected = false, tone = 'brand', onClick }: ChipProps) {
  const classes = cn(
    'inline-flex h-[29px] items-center whitespace-nowrap rounded-pill border px-[13px] text-meta',
    selected ? selectedClass[tone] : idleClass[tone],
  )

  if (!onClick) return <span className={classes}>{label}</span>

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        classes,
        'hit-area focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary',
      )}
    >
      {label}
    </button>
  )
}
