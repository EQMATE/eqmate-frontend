import { icons } from '../../../assets/staff-icons'
import { cardPill } from './HistoryStatusBadge'
import { cn } from '../../../utils/cn'
import type { BorrowRequest } from '../types'

type Score = BorrowRequest['borrower']['score']

const MAX_SCORE = 5
/** Below this the borrower may only look (`1:4022`). Drawn on the meter only; no rule is applied here. */
const VIEW_ONLY_BELOW = 2

const scoreText = (score: Score) => `คะแนน ${score.value.toFixed(1)} จาก ${MAX_SCORE}`

/** Score text sits slightly off the centre of its star, as in Figma. */
const inStar = 'absolute top-[51.7%] left-[49.2%] -translate-x-1/2 -translate-y-1/2 leading-none font-bold whitespace-nowrap'

/** Outlined 60 px star with the score inside (`1:7500`), on the identity card. */
export function ScoreBadge({ score }: { score: Score }) {
  return (
    <div className="relative size-[60px] shrink-0">
      <img src={icons.scoreStarOutline} alt="" className="absolute top-[7.75%] left-[5.45%] w-[89.09%]" />
      <span aria-hidden="true" className={cn(inStar, 'text-stepper text-score-value')}>
        {score.value.toFixed(1)}
      </span>
      <span className="sr-only">{scoreText(score)}</span>
    </div>
  )
}

/** Three stars (`1:4005`, 290 × 145), the score in the middle one. Everything scales with the width. */
function ScoreStars({ score }: { score: Score }) {
  return (
    <div className="@container relative mx-auto aspect-[2/1] w-full max-w-[290px]">
      {['left-0', 'right-0'].map((side) => (
        <div key={side} className={cn('absolute bottom-0 aspect-square w-[27.586%]', side)}>
          <img src={icons.scoreStarSm} alt="" className="absolute top-[7.55%] left-[5.25%] w-[89.5%]" />
        </div>
      ))}
      <div className="absolute top-0 left-[27.586%] aspect-square w-[44.828%]">
        <img src={icons.scoreStarLg} alt="" className="absolute top-[8.27%] left-[5.97%] w-[88.06%]" />
        <span aria-hidden="true" className={cn(inStar, 'text-[length:min(30px,10.345cqw)] text-text-on-brand')}>
          {score.value.toFixed(1)}
        </span>
      </div>
      <span className="sr-only">{scoreText(score)}</span>
    </div>
  )
}

const percent = (value: number) => `${(Math.min(Math.max(value, 0), MAX_SCORE) / MAX_SCORE) * 100}%`

/** 0★–5★ meter filled to the score, with the 2★ marker (`1:4010`). */
function ScoreMeter({ score }: { score: Score }) {
  return (
    <div className="relative mx-auto h-[51px] w-full max-w-[312px] text-micro-xs text-text-muted">
      <p className="leading-[11px] text-status-danger-text">ต่ำกว่า {VIEW_ONLY_BELOW}★ = ดูได้อย่างเดียว</p>
      <div aria-hidden="true">
        <div className="absolute inset-x-0 top-3.5 h-2.5 overflow-hidden rounded-[5px] bg-score-track">
          <span className="absolute inset-y-0 left-0 bg-status-danger-text/12" style={{ width: percent(VIEW_ONLY_BELOW) }} />
          <span
            data-testid="score-meter-fill"
            className="absolute inset-y-0 left-0 rounded-[5px] bg-score-meter"
            style={{ width: percent(score.value) }}
          />
        </div>
        <span
          className="absolute top-[9px] h-5 w-0.5 -translate-x-1/2 bg-status-danger-text"
          style={{ left: percent(VIEW_ONLY_BELOW) }}
        />
        {Array.from({ length: MAX_SCORE + 1 }, (_, star) => (
          <span
            key={star}
            className={cn(
              'absolute top-[30px]',
              star === MAX_SCORE ? '-translate-x-full' : star > 0 && '-translate-x-1/2',
              star === VIEW_ONLY_BELOW && 'text-status-danger-text',
            )}
            style={{ left: percent(star) }}
          >
            {star}★
          </span>
        ))}
      </div>
    </div>
  )
}

/** คะแนน tab (`1:3987`, BP-1 / BP-10): stars, meter and label. No reasons, rules or evaluation. MOCK value. */
export function ScoreTab({ score }: { score: Score }) {
  return (
    <section aria-label="คะแนนความน่าเชื่อถือ" className="flex w-full flex-col gap-3.5">
      <ScoreStars score={score} />
      <ScoreMeter score={score} />
      <span className={cn(cardPill, 'self-center bg-brand-tint text-brand-primary')}>{score.label}</span>
      <p className="w-full rounded-[8px] bg-surface-summary px-2.5 py-2 text-center text-meta font-normal text-text-muted">
        คะแนนมาจากระบบ · ยังไม่มีรายละเอียดการคิดคะแนน
      </p>
    </section>
  )
}
