import { Link, useSearchParams } from 'react-router-dom'
import Icon from '../../../components/ui/Icon'
import { cn } from '../../../utils/cn'
import type { StatsTab } from '../statistics'

/**
 * "ภาพรวม | AI คาดการณ์" tabs (`1:5928`, `1:6483`). The tab is `?tab=ai`; links keep the other params,
 * and push an entry so Back returns to the other tab. The AI page draws the active pill with the gradient.
 */
export default function StatsTabs({ active }: { active: StatsTab }) {
  const [params] = useSearchParams()
  const hrefFor = (tab: StatsTab) => {
    const next = new URLSearchParams(params)
    if (tab === 'ai') next.set('tab', 'ai')
    else next.delete('tab')
    return { search: next.toString() }
  }
  const ai = active === 'ai'
  const tabClass = 'flex min-w-0 flex-1 items-center justify-center gap-[5px] px-1.5 text-caption'

  return (
    <nav
      aria-label="มุมมองสถิติ"
      className={cn(
        'flex w-full items-center bg-surface-card-soft',
        ai ? 'h-[33px] rounded-md p-1' : 'rounded-sm p-[3px]',
      )}
    >
      <Link
        to={hrefFor('overview')}
        aria-current={ai ? undefined : 'page'}
        className={cn(
          tabClass,
          'hit-area focus-visible:outline-2 focus-visible:outline-brand-primary',
          ai ? 'py-2 font-bold text-text-card-title rounded-[9px]' : 'rounded-[8px] bg-brand-primary py-[7px] text-text-on-brand',
        )}
      >
        ภาพรวม
      </Link>
      <Link
        to={hrefFor('ai')}
        aria-current={ai ? 'page' : undefined}
        className={cn(
          tabClass,
          'hit-area focus-visible:outline-2 focus-visible:outline-brand-primary',
          ai
            ? 'rounded-[9px] bg-(image:--gradient-ticket-new) py-2 font-bold text-text-on-brand'
            : 'rounded-[8px] py-[7px] text-text-card-title',
        )}
      >
        {ai && <Icon name="sparkle" className="size-3.5" />}
        AI คาดการณ์
      </Link>
    </nav>
  )
}
