import { Link } from 'react-router-dom'
import { cn } from '../../utils/cn'

export type SegmentedTab = {
  value: string
  label: string
  /** The tab is a URL, so back / refresh keep it. */
  to: string
}

type SegmentedTabsProps = {
  label: string
  tabs: SegmentedTab[]
  value: string
}

/**
 * Segmented control (`1:1070`): white 38 px track, 30 px gradient pill on the active tab. Tabs share the
 * width equally whatever their number; three tabs come out at the designed 99 px.
 */
export default function SegmentedTabs({ label, tabs, value }: SegmentedTabsProps) {
  return (
    <nav aria-label={label} className="flex h-[38px] w-full items-center gap-[15px] rounded-stat bg-white px-[7px]">
      {tabs.map((tab) => {
        const active = tab.value === value
        return (
          <Link
            key={tab.value}
            to={tab.to}
            replace
            aria-current={active ? 'page' : undefined}
            className={cn(
              'hit-area flex h-[30px] min-w-0 flex-1 items-center justify-center rounded-sm text-[15px] font-semibold focus-visible:outline-2 focus-visible:outline-brand-primary',
              active ? 'bg-(image:--gradient-avatar) text-text-on-brand' : 'text-text-primary',
            )}
          >
            {tab.label}
          </Link>
        )
      })}
    </nav>
  )
}
