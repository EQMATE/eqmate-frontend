import type { ReactNode } from 'react'
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Hourglass,
  TriangleAlert,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import MemberOriginLink from '../../../components/member/MemberOriginLink'
import star from '../../../assets/member/account/score-star.svg'
import starEmpty from '../../../assets/member/account/score-star-empty.svg'
import { cn } from '../../../utils/cn'
import { useMemberBack } from '../../../utils/useMemberBack'
import { scoreTones, type ScoreTone } from '../score-tones'

const muted = 'text-[#5b6478]'
const hero = 'rounded-[26px] bg-white px-4 pb-4 text-center shadow-[0_12px_28px_#1e286414]'
const textTone: Partial<Record<ScoreTone, string>> = {
  up: 'text-[#1c6b36]',
  down: 'text-[#a8231e]',
  warning: 'text-[#8a5300]',
}
const chipIcon: Partial<Record<ScoreTone, LucideIcon>> = { up: Check, down: TriangleAlert }

export type StripCell = { label: string; value: string; tone?: ScoreTone }
type LinkTarget = { to: string; state?: object }

/** Page frame shared by the score pages: the same header as the score overview. */
export function ScorePage({
  title,
  backTo,
  backLabel,
  backState,
  children,
}: {
  title: string
  backTo: string
  backLabel: string
  backState?: unknown
  children: ReactNode
}) {
  const back = useMemberBack(backTo, backLabel, backState)
  return (
    <div className="member-score-overview mx-auto grid w-full max-w-[560px] gap-3 px-4 pt-[max(18px,env(safe-area-inset-top))] pb-8 font-thai text-ink">
      <ScoreHeader title={title} back={back} />
      {children}
    </div>
  )
}

export function ScoreHeader({
  title,
  back,
}: {
  title: string
  back: ReturnType<typeof useMemberBack>
}) {
  return (
    <header className="flex items-center gap-2.5 pb-0.5">
      <Link
        {...back}
        className="tap grid size-12 shrink-0 place-items-center rounded-full bg-white ring-1 ring-inset ring-[#d4d9ee]"
      >
        <ChevronLeft size={19} aria-hidden />
      </Link>
      <h1 className="text-member-title">{title}</h1>
    </header>
  )
}

export function ScoreChip({
  tone,
  icon,
  children,
}: {
  tone: ScoreTone
  icon?: LucideIcon
  children: ReactNode
}) {
  const Icon = icon ?? chipIcon[tone] ?? TriangleAlert
  return (
    <p
      className={cn(
        'mt-3 inline-flex min-h-[30px] items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold',
        scoreTones[tone],
      )}
    >
      <Icon size={14} aria-hidden />
      {children}
    </p>
  )
}

export function ScoreStrip({ cells }: { cells: StripCell[] }) {
  return (
    <dl className="mt-4 grid w-full grid-cols-3 divide-x divide-[#dfe3ef] rounded-[18px] bg-[#f2f4fa] px-1 py-3 text-center">
      {cells.map(({ label, value, tone }) => (
        <div key={label} className="flex flex-col-reverse justify-end gap-0.5">
          <dt className={cn('text-xs leading-[18px]', muted)}>{label}</dt>
          <dd className={cn('leading-6 font-bold whitespace-nowrap', tone && textTone[tone])}>
            {value}
          </dd>
        </div>
      ))}
    </dl>
  )
}

/** Big score, stars and a status chip: for "your score now" and "score after this event". */
export function ScoreHero({
  label,
  sectionLabel = label,
  score,
  chip,
  children,
}: {
  label: string
  sectionLabel?: string
  score: number
  chip: ReactNode
  children?: ReactNode
}) {
  return (
    <section aria-label={sectionLabel} className={cn(hero, 'flex flex-col items-center pt-[18px]')}>
      <p className={cn('text-sm', muted)}>{label}</p>
      <div className="flex items-baseline gap-1">
        <strong className="text-[56px] leading-[1.2] font-bold tracking-tight">
          {score.toFixed(1)}
        </strong>
        <span className={cn('text-lg', muted)}>/ 5.0</span>
      </div>
      <div aria-hidden="true" className="mt-2 flex gap-2">
        {Array.from({ length: 5 }, (_, index) => (
          <span key={index} className="relative block size-8">
            <img src={score >= index + 1 ? star : starEmpty} alt="" className="size-8" />
            {score > index && score < index + 1 && (
              <span
                className="absolute inset-0 overflow-hidden"
                style={{ width: `${(score - index) * 100}%` }}
              >
                <img src={star} alt="" className="size-8 max-w-none" />
              </span>
            )}
          </span>
        ))}
      </div>
      {chip}
      {children}
    </section>
  )
}

/** Opening card for results that did not change the score: what happened comes first. */
export function EventLead({
  image,
  icon: Icon,
  chip,
  title,
  lines,
  cells,
}: {
  image?: string
  icon?: LucideIcon
  chip: ReactNode
  title: string
  lines: readonly string[]
  cells: StripCell[]
}) {
  return (
    <section aria-label="สรุปเหตุการณ์" className={cn(hero, 'grid justify-items-center pt-5')}>
      <span
        className={cn(
          'grid size-20 place-items-center rounded-[22px]',
          image ? 'bg-[#f2f4fa]' : 'bg-accent-soft text-accent',
        )}
      >
        {image ? (
          <img src={image} alt="" className="size-[60px] object-contain mix-blend-multiply" />
        ) : (
          Icon && <Icon size={32} strokeWidth={1.8} aria-hidden />
        )}
      </span>
      {chip}
      <h2 className="mt-2 text-[26px] leading-9 font-bold">{title}</h2>
      <div className="mt-0.5 leading-6">
        {lines.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
      <ScoreStrip cells={cells} />
    </section>
  )
}

export function ScoreHeadline({
  title,
  rest,
  detail,
}: {
  title: string
  rest?: string
  detail: string
}) {
  return (
    <div className="mt-2.5 mb-0.5 px-1">
      <h2 className="text-[26px] leading-[34px] font-semibold">
        {title}
        {rest && <span className="font-medium text-[#7b859b]"> {rest}</span>}
      </h2>
      <p className={cn('mt-0.5 text-sm leading-5', muted)}>{detail}</p>
    </div>
  )
}

export function ScorePanel({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="rounded-[26px] bg-white px-[18px] py-3.5">
      {title && <h2 className="mb-1 leading-6 font-semibold">{title}</h2>}
      {children}
    </section>
  )
}

export type ScoreFact = readonly [label: string, value: string]

export function ScoreFacts({ facts }: { facts: readonly ScoreFact[] }) {
  return (
    <dl className="divide-y divide-[#edf0f7]">
      {facts.map(([label, value]) => (
        <div key={label} className="flex min-h-10 items-center justify-between gap-3 py-1">
          <dt className={cn('shrink-0 text-[13px] leading-5', muted)}>{label}</dt>
          <dd className="min-w-0 text-right text-[15px] leading-[22px] font-bold">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

const stepStyles = {
  done: { tone: 'up', Icon: Check },
  waiting: { tone: 'warning', Icon: Hourglass },
  blocked: { tone: 'down', Icon: TriangleAlert },
} as const

export type ScoreStep = { state: keyof typeof stepStyles; text: string }

export function ScoreSteps({ steps }: { steps: readonly ScoreStep[] }) {
  return (
    <ul className="grid gap-2.5 border-t border-[#edf0f7] pt-2.5 pb-1">
      {steps.map(({ state, text }) => {
        const { tone, Icon } = stepStyles[state]
        return (
          <li key={text} className="flex items-start gap-2.5 text-sm leading-[22px]">
            <span
              className={cn(
                'grid size-[22px] shrink-0 place-items-center rounded-full',
                scoreTones[tone],
              )}
            >
              <Icon size={12} strokeWidth={2.4} aria-hidden />
            </span>
            <span className={cn(state !== 'done' && 'font-semibold')}>{text}</span>
          </li>
        )
      })}
    </ul>
  )
}

export function ScoreNote({
  label,
  tone = 'neutral',
  children,
}: {
  label: string
  tone?: 'neutral' | 'down'
  children: ReactNode
}) {
  return (
    <div
      className={cn(
        '-mx-1 mt-2.5 mb-0.5 rounded-[18px] px-3.5 py-3',
        tone === 'down' ? 'bg-[#fff1f0]' : 'bg-[#f2f4fa]',
      )}
    >
      <p
        className={cn(
          'text-xs leading-4 font-semibold',
          tone === 'down' ? 'text-[#a8231e]' : muted,
        )}
      >
        {label}
      </p>
      <div className="mt-1 text-sm leading-5 [overflow-wrap:anywhere]">{children}</div>
    </div>
  )
}

export function ScoreRowLink({
  icon: Icon,
  to,
  state,
  children,
}: LinkTarget & { icon: LucideIcon; children: ReactNode }) {
  return (
    <MemberOriginLink
      to={to}
      state={state}
      className="tap flex min-h-12 items-center gap-3 text-[15px] font-semibold"
    >
      <Icon size={18} className="shrink-0 text-accent" aria-hidden />
      <span className="flex-1">{children}</span>
      <ChevronRight size={17} className="shrink-0 text-[#5b6478]" aria-hidden />
    </MemberOriginLink>
  )
}

export function ScoreAction({ to, state, children }: LinkTarget & { children: ReactNode }) {
  return (
    <MemberOriginLink
      to={to}
      state={state}
      className="tap flex h-[60px] items-center rounded-full bg-accent px-1.5 font-semibold text-white shadow-[0_10px_22px_#4f46e54d]"
    >
      <span className="flex-1 pl-12 text-center">{children}</span>
      <span className="grid size-12 shrink-0 place-items-center rounded-full bg-white text-accent">
        <ArrowRight size={18} aria-hidden />
      </span>
    </MemberOriginLink>
  )
}

/** One rule row: a coloured value and what it is for. */
export function ScoreRuleRow({
  value,
  tone,
  title,
  detail,
  wide,
  className = 'min-h-14 py-2',
}: {
  value: ReactNode
  tone: ScoreTone
  title: string
  detail?: string
  wide?: boolean
  className?: string
}) {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <strong
        className={cn(
          'grid h-8 shrink-0 place-items-center rounded-[10px] text-sm',
          wide ? 'w-[72px]' : 'w-14',
          scoreTones[tone],
        )}
      >
        {value}
      </strong>
      <div>
        <h3 className="text-sm leading-5 font-semibold">{title}</h3>
        {detail && <p className={cn('text-[13px] leading-[19px]', muted)}>{detail}</p>}
      </div>
    </div>
  )
}
