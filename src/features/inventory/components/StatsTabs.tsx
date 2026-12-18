import { useSearchParams } from 'react-router-dom'
import SegmentedTabs from '../../../components/ui/SegmentedTabs'
import type { StatsTab } from '../statistics'

/**
 * "ภาพรวม | AI คาดการณ์" tabs (`1:5928`, `1:6483`). The tab is `?tab=ai`; links keep the other params,
 * and push an entry so Back returns to the other tab.
 */
export default function StatsTabs({ active }: { active: StatsTab }) {
  const [params] = useSearchParams()
  const hrefFor = (tab: StatsTab) => {
    const next = new URLSearchParams(params)
    if (tab === 'ai') next.set('tab', 'ai')
    else next.delete('tab')
    return { search: next.toString() }
  }

  return (
    <SegmentedTabs
      label="มุมมองสถิติ"
      variant="soft"
      replace={false}
      value={active}
      tabs={[
        { value: 'overview', label: 'ภาพรวม', to: hrefFor('overview') },
        { value: 'ai', label: 'AI คาดการณ์', icon: 'sparkle', to: hrefFor('ai') },
      ]}
    />
  )
}
