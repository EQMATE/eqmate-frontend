import { cn } from '../../utils/cn'

export type QuickChip = { value: string; label: string }

type QuickChipsProps = {
  chips: readonly QuickChip[]
  /** The selected chip's value; `null` = none selected. */
  value: string | null
  onSelect: (value: string) => void
  label?: string
  /** One horizontally scrollable row instead of wrapping. */
  scroll?: boolean
  className?: string
}

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary'

/**
 * Quick filter chips under the tabs (plan §2.13 RL-chips, Figma "Filtered tab" `1:602`): selected = lilac
 * fill, idle = white; every chip, เลยกำหนด included, looks the same (user 2026-12-24). Single choice, `aria-pressed` per chip.
 */
export default function QuickChips({ chips, value, onSelect, label = 'ตัวกรองด่วน', scroll = false, className }: QuickChipsProps) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        'flex gap-chip-gap',
        // The scroll box clips vertically: its padding keeps the 44 px hit area and the focus ring inside.
        scroll ? '-mx-1 -my-[11px] overflow-x-auto px-1 py-[11px] scrollbar-none' : 'flex-wrap',
        className,
      )}
    >
      {chips.map((chip) => {
        const selected = value === chip.value
        return (
          <button
            key={chip.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onSelect(chip.value)}
            className={cn(
              'hit-area h-[23px] rounded-sm px-chip-x text-body whitespace-nowrap',
              scroll && 'shrink-0',
              selected
                ? 'bg-quick-chip-selected-bg text-quick-chip-selected'
                : 'bg-quick-chip-idle font-medium text-text-secondary',
              focusRing,
            )}
          >
            {chip.label}
          </button>
        )
      })}
    </div>
  )
}
