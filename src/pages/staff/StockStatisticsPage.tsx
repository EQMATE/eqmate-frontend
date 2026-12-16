import { useSearchParams } from 'react-router-dom'
import InsightsView from '../../features/inventory/components/InsightsView'
import StatisticsView from '../../features/inventory/components/StatisticsView'
import { parseTab } from '../../features/inventory/statistics'

/** Statistics overview (`1:5921`) or, with `?tab=ai`, the AI คาดการณ์ placeholder (`1:6476`). */
export default function StockStatisticsPage() {
  const [params] = useSearchParams()
  return parseTab(params.get('tab')) === 'ai' ? <InsightsView /> : <StatisticsView />
}
