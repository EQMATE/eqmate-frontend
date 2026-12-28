import type { CSSProperties } from 'react'
import { Link, type To } from 'react-router-dom'
import type { IconName } from '../../assets/staff-icons'
import { cn } from '../../utils/cn'
import Icon from './Icon'

export type SegmentedTab = {
  value: string
  label: string
  /** Shown whether or not the tab is selected, so the label never moves. */
  icon?: IconName
} & (
  | /** The tab is a URL, so back / refresh keep it. */ { to: To; onSelect?: never }
  | /** A toggle button on the current page. */ { to?: never; onSelect: () => void }
)

type SegmentedTabsProps = {
  label: string
  tabs: SegmentedTab[]
  value: string
  variant?: keyof typeof variants
  /** Link tabs replace the history entry unless this is off. */
  replace?: boolean
}

/** `inset` is the space left and right of the pill, `gap` the space between tabs (px). */
const variants = {
  /** `1:1070`: white 38 px track, gradient pill. */
  solid: {
    inset: 7,
    gap: 15,
    track: 'h-[38px] rounded-stat bg-white',
    pill: 'rounded-sm bg-(image:--gradient-avatar)',
    tab: 'rounded-sm text-[15px]',
  },
  /** Statistics (`1:5928`): translucent 36 px track, flat pill. */
  soft: {
    inset: 3,
    gap: 0,
    track: 'h-9 rounded-sm bg-surface-card-soft',
    pill: 'rounded-[8px] bg-brand-primary',
    tab: 'rounded-[8px] text-caption',
  },
}

/**
 * Segmented control. Tabs share the width equally whatever their number, and one pill slides
 * behind the selected tab, so it sits the same distance from the track on every option.
 */
export default function SegmentedTabs({
  label,
  tabs,
  value,
  variant = 'solid',
  replace = true,
}: SegmentedTabsProps) {
  const style = variants[variant]
  const selectedIndex = tabs.findIndex((tab) => tab.value === value)
  const links = tabs.every((tab) => tab.to !== undefined)
  const Track = links ? 'nav' : 'div'
  const pillStyle: CSSProperties = {
    left: style.inset,
    width: `calc((100% - ${2 * style.inset + (tabs.length - 1) * style.gap}px) / ${tabs.length})`,
    transform: `translateX(calc(${selectedIndex} * (100% + ${style.gap}px)))`,
  }

  return (
    <Track
      role={links ? undefined : 'group'}
      aria-label={label}
      className={cn('relative flex w-full shrink-0 items-center', style.track)}
      style={{ gap: style.gap, paddingInline: style.inset }}
    >
      {selectedIndex >= 0 && (
        <span
          aria-hidden="true"
          data-testid="segment-pill"
          className={cn(
            'absolute top-1/2 -mt-[15px] h-[30px] transition-transform duration-200 ease-out motion-reduce:transition-none',
            style.pill,
          )}
          style={pillStyle}
        />
      )}
      {tabs.map((tab, index) => {
        const active = index === selectedIndex
        const className = cn(
          'hit-area flex h-[30px] min-w-0 flex-1 items-center justify-center gap-[5px] px-1 font-semibold whitespace-nowrap transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-brand-primary motion-reduce:transition-none',
          style.tab,
          active ? 'text-text-on-brand' : 'text-text-primary',
        )
        const content = (
          <>
            {tab.icon && <Icon name={tab.icon} className="size-3.5" />}
            {tab.label}
          </>
        )
        return tab.to !== undefined ? (
          <Link
            key={tab.value}
            to={tab.to}
            replace={replace}
            aria-current={active ? 'page' : undefined}
            className={className}
          >
            {content}
          </Link>
        ) : (
          <button
            key={tab.value}
            type="button"
            aria-pressed={active}
            onClick={tab.onSelect}
            className={className}
          >
            {content}
          </button>
        )
      })}
    </Track>
  )
}
