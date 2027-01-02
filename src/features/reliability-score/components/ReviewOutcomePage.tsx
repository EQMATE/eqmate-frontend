import type { ReactNode } from 'react'
import { Image, MessageSquareText, Undo2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { TrackedRequest } from '../../borrowing/tracking'
import { getScoreCase, isScoreScenario, scoreCaseQuery } from '../score-data'
import type { ReviewOutcome } from '../review-outcomes'
import {
  EventLead,
  ScoreAction,
  ScoreChip,
  ScoreFacts,
  ScoreHeadline,
  ScoreNote,
  ScorePage,
  ScorePanel,
  ScoreRowLink,
  ScoreSteps,
} from './ScoreParts'
import { ScoreChangeHero } from './ScoreEventDetail'

type Props = {
  outcome: ReviewOutcome
  outcomeKey: string
  request: TrackedRequest
  /** Score case of the page that opened this one. */
  originCase?: string
  state?: object
}

const answerButton = 'tap grid h-[52px] place-items-center rounded-full font-semibold'

export default function ReviewOutcomePage({
  outcome,
  outcomeKey,
  request,
  originCase,
  state,
}: Props) {
  const base = `/member/borrowings/${request.id}`
  const origin = originCase && isScoreScenario(originCase) ? originCase : undefined
  const returnTo = `${base}/return${scoreCaseQuery(origin ?? null)}`
  const fromReturn = outcomeKey === 'return-investigation' && !origin
  const answerBy = outcome.kind === 'lead' ? outcome.answerBy : undefined

  const card = (
    <>
      <ScoreFacts
        facts={[['เลขที่รายงาน', `${request.id} · ISS-${request.id.replace(/^TX-/, '')}`]]}
      />
      <ScoreSteps steps={outcome.steps} />
      {outcome.kind === 'lead' && outcome.evidence && (
        <div className="mt-3 mb-0.5 grid grid-cols-2 gap-2.5">
          {outcome.evidence.map((label) => (
            <figure key={label}>
              <div
                role="img"
                aria-label={label}
                className="grid h-[104px] place-items-center rounded-[18px] bg-[#f2f4fa] text-[#929db3]"
              >
                <Image size={24} strokeWidth={1.8} aria-hidden />
              </div>
              <figcaption className="mt-1.5 text-center text-xs text-[#5b6478]">{label}</figcaption>
            </figure>
          ))}
        </div>
      )}
      {outcome.note && <p className="mt-2 text-[13px] leading-5 text-[#5b6478]">{outcome.note}</p>}
      {outcome.box && (
        <ScoreNote label={outcome.box.label} tone={outcome.kind === 'scored' ? 'down' : 'neutral'}>
          {outcome.box.text}
        </ScoreNote>
      )}
      {answerBy && (
        <div className="mt-3 border-t border-[#edf0f7]">
          <ScoreRowLink icon={Undo2} to={returnTo} state={state}>
            ดูรายละเอียดการคืน
          </ScoreRowLink>
        </div>
      )}
      {outcome.kind === 'scored' &&
        outcome.blocked &&
        request.damageReport &&
        !request.clarification && (
          <ScoreRowLink icon={MessageSquareText} to={`${base}/issue/clarification`}>
            ขอทบทวน
          </ScoreRowLink>
        )}
    </>
  )

  return (
    <ScorePage
      title={outcome.heading}
      backTo={
        fromReturn ? `${base}/return` : `/member/reliability-score${scoreCaseQuery(origin ?? null)}`
      }
      backState={state}
      backLabel={fromReturn ? 'กลับรายละเอียดการคืน' : 'กลับหน้าคะแนน'}
    >
      {outcome.kind === 'lead' ? (
        <>
          <EventLead
            image={outcome.image}
            icon={outcome.icon}
            chip={
              <ScoreChip tone={outcome.chip.tone} icon={outcome.chip.icon}>
                {outcome.chip.text}
              </ScoreChip>
            }
            title={outcome.title}
            lines={outcome.lines}
            cells={[
              {
                label: 'คะแนนเท่าเดิม',
                value: getScoreCase(origin ?? 'history').score.toFixed(1),
              },
              ...outcome.cells,
            ]}
          />
          <ScorePanel title={outcome.cardTitle}>{card}</ScorePanel>
        </>
      ) : (
        <ScoredResult outcome={outcome} outcomeKey={outcomeKey} origin={origin}>
          {card}
        </ScoredResult>
      )}
      {answerBy ? (
        <section
          aria-labelledby="review-answer"
          className="rounded-[26px] bg-white px-[18px] pt-4 pb-[18px]"
        >
          <h2 id="review-answer" className="leading-6 font-semibold">
            คุณเห็นด้วยกับผลนี้ไหม
          </h2>
          <p className="mt-0.5 mb-3.5 text-[13px] leading-5 text-[#5b6478]">
            ตอบภายใน {answerBy} · ไม่ตอบถือว่ายอมรับผล
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <Link
              to={`${base}/issue/status?case=${outcomeKey}-accepted`}
              replace
              state={state}
              className={`${answerButton} bg-accent-soft text-accent-strong`}
            >
              ยอมรับผล
            </Link>
            <Link
              to={`${base}/issue/clarification?case=${outcomeKey}`}
              className={`${answerButton} bg-accent text-white`}
            >
              ขอทบทวน
            </Link>
          </div>
        </section>
      ) : (
        <ScoreAction to={returnTo} state={state}>
          ดูรายละเอียดการคืน
        </ScoreAction>
      )}
    </ScorePage>
  )
}

function ScoredResult({
  outcome,
  outcomeKey,
  origin,
  children,
}: {
  outcome: Extract<ReviewOutcome, { kind: 'scored' }>
  outcomeKey: string
  origin?: string
  children: ReactNode
}) {
  const find = (key: string) =>
    getScoreCase(key).events.find((entry) => entry.outcome === outcomeKey)
  const event = (origin && find(origin)) || find(outcome.fallbackCase)
  if (event?.before === undefined) return null
  const [title, rest] = event.headline ?? [event.title, '']
  return (
    <>
      <ScoreChangeHero
        event={event}
        before={event.before}
        permission={{
          label: 'สิทธิ์การยืม',
          value: outcome.blocked ? 'ระงับสิทธิ์' : 'ใช้งานได้',
          tone: outcome.blocked ? 'down' : 'up',
        }}
      />
      <ScoreHeadline title={title} rest={rest} detail={outcome.detail} />
      <ScorePanel>{children}</ScorePanel>
    </>
  )
}
