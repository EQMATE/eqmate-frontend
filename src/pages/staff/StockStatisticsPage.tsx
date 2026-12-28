import { useSearchParams } from 'react-router-dom'
import PageTitle from '../../components/common/PageTitle'
import InsightsView from '../../features/inventory/components/InsightsView'
import StatisticsView from '../../features/inventory/components/StatisticsView'
import StatsTabs from '../../features/inventory/components/StatsTabs'
import { parsePeriod, parseTab, PERIOD_OPTIONS } from '../../features/inventory/statistics'

/**
 * Statistics overview (`1:5921`) or, with `?tab=ai`, the AI คาดการณ์ placeholder (`116:1036`, plan §2.15).
 * The title and tabs stay mounted across the switch; only the content below them changes.
 */
export default function StockStatisticsPage() {
  const [params] = useSearchParams()
  const tab = parseTab(params.get('tab'))
  const period = parsePeriod(params.get('period'))
  const subtitle =
    tab === 'ai'
      ? 'ชมรมถ่ายภาพ'
      : `ชมรมถ่ายภาพ · ${PERIOD_OPTIONS.find((option) => option.value === period)!.subtitle}`

  return (
    <>
      <PageTitle title="สถิติคลังอุปกรณ์" subtitle={subtitle} />
      <main className="page-box flex flex-col gap-3.5 pt-4 pb-6">
        <StatsTabs active={tab} />
        <div
          key={tab}
          className="flex animate-[fade-in_200ms_ease-out] flex-col gap-3.5 motion-reduce:animate-none"
        >
          {tab === 'ai' ? <InsightsView /> : <StatisticsView />}
        </div>
      </main>
    </>
  )
}
