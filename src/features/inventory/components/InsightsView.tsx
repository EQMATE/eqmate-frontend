import type { CSSProperties, ReactNode } from 'react'
import Icon from '../../../components/ui/Icon'
import type { IconName } from '../../../assets/staff-icons'
import { cn } from '../../../utils/cn'
import {
  AI_DISCLAIMER,
  AI_SUMMARY,
  LATE_RETURNS,
  LATE_THRESHOLD,
  LOSS_STATS,
  OTHER_ACTIONS,
  REPLACEMENT_NOTE,
  REPLACEMENTS,
  SHORTAGES,
  TOP_ACTION,
  type Tone,
} from '../insightsMocks'

/** Glass card of `116:1036`: translucent white, white hairline, blur and a soft violet shadow. */
const glass = 'border border-white/95 shadow-ai-card backdrop-blur-[12px]'
const chip =
  'inline-flex shrink-0 items-center rounded-pill px-[9px] py-[3px] text-micro leading-[1.5] font-semibold whitespace-nowrap'
const chipTone: Record<Tone, string> = {
  danger: 'bg-status-danger-tint text-status-danger-text',
  warning: 'bg-status-warning-tint text-status-warning-deep',
  brand: 'bg-ai-chip text-brand-primary',
}
/**
 * AI-2: the buttons keep their Figma look but are disabled (no action, no toast, no success state).
 * The colours are set explicitly, so they are not greyed out.
 */
const buttonBase =
  'flex min-w-0 items-center justify-center rounded-[22px] px-4 text-caption leading-[1.5] font-bold whitespace-nowrap'
const buttonPrimary = cn(buttonBase, 'bg-brand-primary text-text-on-brand shadow-ai-button')
const buttonSoft = cn(buttonBase, 'border bg-white/80 text-brand-primary')

/**
 * AI คาดการณ์ (`116:1036`, implementation-plan §2.15): DESIGN-ONLY placeholder. All content is fixed mock
 * data (insightsMocks.ts). Nothing navigates (AI-1): the › rows, รายละเอียด ›, the summary strip and the
 * button-shaped links are plain elements or disabled buttons.
 */
export default function InsightsView() {
  return (
    <>
      <SummaryCard />
      <p className="-mt-0.5 text-center text-micro leading-[1.5] font-medium text-text-muted">
        {AI_DISCLAIMER}
      </p>

      <SectionHeading title="ควรทำก่อน" first />
      <TopActionCard />
      {OTHER_ACTIONS.map((action) => (
        <article
          key={action.title}
          className={cn(
            glass,
            'flex items-center gap-3 rounded-lg bg-surface-ai-glass-soft px-3.5 py-3',
          )}
        >
          <IconOrb icon={action.icon} size="sm" />
          <div className="flex min-w-0 flex-1 flex-col gap-px leading-[1.5]">
            <h3 className="text-caption leading-[1.5] font-bold text-text-card-title">
              {action.title}
            </h3>
            <p className="text-micro leading-[1.5] font-medium text-text-queue-meta">
              {action.detail}
            </p>
          </div>
          <Chevron />
        </article>
      ))}

      <SectionHeading title="อุปกรณ์ที่อาจไม่พอ" subtitle="คาดการณ์ 14 วันข้างหน้า" />
      {SHORTAGES.map((item) => (
        <ShortageCard key={item.name} {...item} />
      ))}

      <SectionHeading title="ควรเตือนคืนล่วงหน้า" subtitle={LATE_THRESHOLD} />
      <section
        aria-label="ควรเตือนคืนล่วงหน้า"
        className={cn(glass, 'flex flex-col gap-3.5 rounded-lg bg-surface-ai-glass-soft p-4')}
      >
        {LATE_RETURNS.map((row, index) => (
          <div key={row.title} className="contents">
            {index > 0 && <hr className="h-px border-0 bg-border-chip" />}
            <article className="flex flex-col gap-2.5">
              <div className="flex items-center gap-3">
                <ChanceRing value={row.chance} tone={row.tone} />
                <div className="flex min-w-0 flex-1 flex-col gap-px leading-[1.5]">
                  <h3 className="text-card-title leading-[1.5] text-text-card-title">
                    {row.title}
                  </h3>
                  <p className="text-meta leading-[1.5] font-medium text-text-card-title">
                    {row.detail}
                  </p>
                  <p className="text-micro leading-[1.5] font-medium text-text-queue-meta">
                    {row.note}
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled
                className={cn(buttonSoft, 'h-11 w-full border-brand-primary/28')}
              >
                ส่งแจ้งเตือน
              </button>
            </article>
          </div>
        ))}
      </section>

      <SectionHeading title="ของที่ควรทดแทนเทอมหน้า" subtitle={REPLACEMENT_NOTE} />
      <ReplacementCard />
    </>
  )
}

function SectionHeading({
  title,
  subtitle,
  first,
}: {
  title: string
  subtitle?: string
  first?: boolean
}) {
  return (
    <div className={cn('flex flex-col leading-[1.5]', !first && 'pt-2')}>
      <h2 className="text-card-title leading-[1.5] text-text-primary">{title}</h2>
      {subtitle && (
        <p className="text-micro leading-[1.5] font-medium text-text-queue-meta">{subtitle}</p>
      )}
    </div>
  )
}

/** The decorative AI/Sparkles 4-point star (`110:566`), drawn in CSS; points of its concave Bézier sides. */
const STAR =
  'polygon(50% 0, 54.7% 21.6%, 63.7% 36.2%, 78.4% 45.3%, 100% 50%, 78.4% 54.7%, 63.7% 63.8%, 54.7% 78.4%, 50% 100%, 45.3% 78.4%, 36.3% 63.8%, 21.6% 54.7%, 0 50%, 21.6% 45.3%, 36.3% 36.2%, 45.3% 21.6%)'

function Glow({ className, style }: { className: string; style: CSSProperties }) {
  // The blur sits on the wrapper so it softens the clipped star instead of being clipped by it.
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -z-1 opacity-95 blur-[4.5px]"
      style={style}
    >
      <div className={cn('size-full', className)} style={{ clipPath: STAR }} />
    </div>
  )
}

function SummaryCard() {
  return (
    <div className="relative">
      {/* Positions are the Figma offsets of `116:1037` / `116:1080` from the card; they sit behind the glass. */}
      <Glow
        className="bg-(image:--gradient-ai-glow-pink)"
        style={{ right: -14, top: -26, width: 248, height: 229 }}
      />
      <Glow
        className="bg-(image:--gradient-ai-glow-violet)"
        style={{ left: -25, top: -71, width: 206, height: 202 }}
      />
      <section
        aria-label={AI_SUMMARY.label}
        className={cn(
          glass,
          'relative flex flex-col overflow-hidden rounded-lg bg-surface-ai-glass',
        )}
      >
        <Icon
          name="sparkle"
          className="absolute top-[13px] right-3.5 size-[33px] text-brand-pink"
        />
        <p className="px-4 pt-4 text-caption leading-[1.5] font-normal text-ai-label">
          {AI_SUMMARY.label}
        </p>
        <div className="mt-3 flex h-[62px] items-center gap-2.5 px-4 text-ai-headline">
          <p className="text-[56px] leading-[1.1] font-semibold">{AI_SUMMARY.count}</p>
          <div className="flex min-w-0 flex-1 flex-col leading-[1.5]">
            <h2 className="text-banner-title leading-[1.5]">{AI_SUMMARY.title}</h2>
            <p className="text-meta leading-[1.5] font-medium">{AI_SUMMARY.updated}</p>
          </div>
        </div>
        {/* AI-1: the strip is plain text, not a link. */}
        <ul className="mt-3 grid h-[81px] grid-cols-3 items-center bg-(image:--gradient-ticket-new) text-center">
          {AI_SUMMARY.strip.map((stat) => (
            <li key={stat.label} className="flex flex-col items-center">
              <p className="text-[30px] leading-[1.1] font-bold text-text-on-brand">{stat.value}</p>
              <p className="text-meta leading-[1.5] font-normal text-text-on-brand/70">
                {stat.label}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

function IconOrb({ icon, size }: { icon: IconName; size: 'md' | 'sm' }) {
  return (
    <span
      className={cn(
        'flex shrink-0 items-center justify-center bg-(image:--gradient-ai-orb) text-text-on-brand',
        size === 'md' ? 'size-11 rounded-[22px]' : 'size-10 rounded-[20px]',
      )}
    >
      <Icon name={icon} className={size === 'md' ? 'size-[22px]' : 'size-5'} />
    </span>
  )
}

/** The › of a row: decorative only, the row does not navigate (AI-1). */
function Chevron() {
  return (
    <span aria-hidden="true" className="shrink-0 text-banner-title leading-none text-brand-primary">
      ›
    </span>
  )
}

const evidenceTone = {
  default: 'text-text-card-title',
  success: 'text-status-success-deep',
  danger: 'text-status-danger-text',
}

function TopActionCard() {
  return (
    <article className={cn(glass, 'flex flex-col gap-3 rounded-lg bg-surface-ai-glass p-4')}>
      <div className="flex items-start gap-3">
        <IconOrb icon="clock" size="md" />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5 leading-[1.5]">
          <h3 className="text-card-title leading-[1.5] text-text-card-title">{TOP_ACTION.title}</h3>
          <p className="text-meta leading-[1.5] font-medium text-text-queue-meta">
            {TOP_ACTION.detail}
          </p>
        </div>
      </div>
      <ul className="flex gap-1.5">
        {TOP_ACTION.evidence.map((stat) => (
          <li
            key={stat.label}
            className="flex min-w-0 flex-1 flex-col items-center rounded-stat bg-surface-toggle py-2"
          >
            <p className={cn('text-banner-title leading-[1.25]', evidenceTone[stat.tone])}>
              {stat.value}
            </p>
            <p className="text-micro leading-[1.5] font-medium whitespace-nowrap text-text-queue-meta">
              {stat.label}
            </p>
          </li>
        ))}
      </ul>
      <div className="flex gap-2">
        <button type="button" disabled className={cn(buttonPrimary, 'h-[31px] flex-1')}>
          {TOP_ACTION.primary}
        </button>
        <button
          type="button"
          disabled
          className={cn(buttonSoft, 'h-[31px] flex-1 border-brand-primary')}
        >
          {TOP_ACTION.secondary}
        </button>
      </div>
    </article>
  )
}

const missingTone = {
  danger: {
    text: 'text-status-danger-text',
    slot: 'border-status-danger-text/90 bg-status-danger-text/16',
  },
  warning: {
    text: 'text-status-warning-deep',
    slot: 'border-status-warning-deep/90 bg-status-warning-deep/16',
  },
}

type ShortageProps = (typeof SHORTAGES)[number]

function ShortageCard({ name, window, level, tone, needed, usable, advice }: ShortageProps) {
  const missing = needed - usable
  // 7 wide slots (gap 5, radius 5) or many thin ones (gap 3, radius 3), as in `116:1165` / `116:1189`.
  const thin = needed > 10
  return (
    <article className={cn(glass, 'flex flex-col gap-2.5 rounded-lg bg-surface-ai-glass-soft p-4')}>
      <div className="flex items-start gap-2">
        <div className="flex min-w-0 flex-1 flex-col leading-[1.5]">
          <h3 className="text-card-title leading-[1.5] text-text-card-title">{name}</h3>
          <p className="text-meta leading-[1.5] font-medium text-text-queue-meta">{window}</p>
        </div>
        <span className={cn(chip, chipTone[tone])}>{level}</span>
      </div>
      <div className="flex items-end gap-2 whitespace-nowrap">
        <p className={cn('flex flex-1 items-baseline gap-1.5', missingTone[tone].text)}>
          <span className="text-caption leading-[1.5] font-bold">ขาด</span>
          <span className="text-[30px] leading-[1.1] font-semibold">{missing}</span>
          <span className="text-caption leading-[1.5] font-bold">ตัว</span>
        </p>
        <p className="text-meta leading-[1.5] text-text-card-title">
          ต้องการ {needed} · ใช้ได้ {usable}
        </p>
      </div>
      <div
        role="img"
        aria-label={`ใช้ได้ ${usable} จาก ${needed} ขาด ${missing}`}
        className={cn('flex w-full', thin ? 'gap-[3px]' : 'gap-[5px]')}
        data-testid="capacity-bar"
      >
        {Array.from({ length: needed }, (_, index) => (
          <span
            key={index}
            className={cn(
              'h-[26px] min-w-0 flex-1',
              thin ? 'rounded-[3px]' : 'rounded-[5px]',
              index < usable
                ? 'bg-brand-primary/85'
                : cn('border border-dashed', missingTone[tone].slot),
            )}
          />
        ))}
      </div>
      <p className="text-meta leading-[1.5] font-medium text-text-card-title">{advice}</p>
      {/* AI-1: not a link. */}
      <p className="flex h-7 items-center justify-end text-meta leading-[1.5] text-brand-primary">
        รายละเอียด ›
      </p>
    </article>
  )
}

const ringTone = {
  danger: { arc: 'text-status-danger-text', label: 'text-ai-ring-danger' },
  warning: { arc: 'text-status-warning-deep', label: 'text-status-warning-deep' },
}

/** 54 px progress ring with a 5.4 px band from 12 o'clock (`116:1233`, `116:1245`). */
function ChanceRing({ value, tone }: { value: number; tone: 'danger' | 'warning' }) {
  const radius = 24.3
  const length = 2 * Math.PI * radius
  return (
    <div
      role="img"
      aria-label={`โอกาสคืนช้า ${value}%`}
      className={cn('relative size-[54px] shrink-0', ringTone[tone].arc)}
    >
      <svg viewBox="0 0 54 54" className="size-full -rotate-90" aria-hidden="true">
        <circle
          cx="27"
          cy="27"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeOpacity={0.16}
          strokeWidth={5.4}
        />
        <circle
          cx="27"
          cy="27"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={5.4}
          strokeDasharray={`${(length * value) / 100} ${length}`}
        />
      </svg>
      <span
        aria-hidden="true"
        className={cn(
          'absolute inset-0 flex items-center justify-center text-caption leading-[1.5] font-bold',
          ringTone[tone].label,
        )}
      >
        {value}%
      </span>
    </div>
  )
}

function ReplacementCard() {
  return (
    <section
      aria-label="ของที่ควรทดแทนเทอมหน้า"
      className={cn(glass, 'flex flex-col gap-3.5 rounded-card bg-surface-ai-glass-soft p-4')}
    >
      <ul className="flex whitespace-nowrap">
        {LOSS_STATS.map((stat) => (
          <li key={stat.label} className="flex min-w-0 flex-1 flex-col items-center">
            <p className="text-headline leading-[1.2] text-brand-primary">{stat.value}</p>
            <p className="text-micro leading-[1.5] font-medium text-text-queue-meta">
              {stat.label}
            </p>
          </li>
        ))}
      </ul>
      {REPLACEMENTS.map((row) => (
        <ReplacementRow
          key={row.title}
          tag={<span className={cn(chip, chipTone[row.tone])}>{row.tag}</span>}
          title={row.title}
          detail={row.detail}
        />
      ))}
      <button type="button" disabled className={cn(buttonPrimary, 'h-11 w-full')}>
        ดูทั้งหมด
      </button>
    </section>
  )
}

function ReplacementRow({ tag, title, detail }: { tag: ReactNode; title: string; detail: string }) {
  return (
    <article className="flex items-center gap-2 rounded-xl bg-surface-toggle px-3 py-2.5">
      <div className="flex min-w-0 flex-1 flex-col items-start gap-[3px] leading-[1.5]">
        {tag}
        <h3 className="text-caption leading-[1.5] font-bold text-text-card-title">{title}</h3>
        <p className="text-micro leading-[1.5] font-medium text-text-queue-meta">{detail}</p>
      </div>
      <Chevron />
    </article>
  )
}
