import { useParams, useSearchParams } from 'react-router-dom'
import ReliabilityOverview from '../../features/reliability-score/ReliabilityOverview'
import ScoreEventDetail from '../../features/reliability-score/components/ScoreEventDetail'
import { ScorePage } from '../../features/reliability-score/components/ScoreParts'
import ScoreRules from '../../features/reliability-score/components/ScoreRules'
import { getScoreCase, scoreCaseQuery } from '../../features/reliability-score/score-data'

const scorePath = '/member/reliability-score'

export default function ReliabilityScorePage({ rules = false }: { rules?: boolean }) {
  const [params] = useSearchParams()
  const { eventId } = useParams()
  const scenario = params.get('case')
  const model = getScoreCase(scenario)
  const query = scoreCaseQuery(scenario)

  if (!rules && !eventId)
    return <ReliabilityOverview model={model} scenario={scenario} scorePath={scorePath} />

  const event = model.events.find((entry) => entry.id === eventId)
  return (
    <ScorePage
      title={rules ? 'กติกาการคิดคะแนน' : 'รายละเอียดคะแนน'}
      backTo={scorePath + query}
      backLabel="กลับหน้าคะแนน"
    >
      {rules ? (
        <ScoreRules />
      ) : event ? (
        <ScoreEventDetail event={event} model={model} scenario={scenario} query={query} />
      ) : (
        <p className="member-catalog-empty">ไม่พบรายละเอียดคะแนน</p>
      )}
    </ScorePage>
  )
}
