import type { ReactNode } from 'react'
import Icon from '../../../components/ui/Icon'
import type { IconName } from '../../../assets/staff-icons'
import { cn } from '../../../utils/cn'
import {
  ACTUAL_BARS,
  AI_DISCLAIMER,
  AI_UPDATED_LABEL,
  AXIS,
  FORECAST_BARS,
  FORECAST_CHIPS,
  FORECAST_WARNING,
  HABIT_STATS,
  HEATMAP_DAYS,
  HEATMAP_HOURS,
  HEATMAP_LEVELS,
  HEATMAP_TIP,
  LATE_RETURNS,
  MAINTENANCE,
  OVER_STOCK_FROM,
  OVER_STOCK_TO,
  RISK_CARDS,
  TOP_CROSS_CLUB,
} from '../insightsMocks'

const card = 'rounded-lg bg-surface-card-soft shadow-neu-card'
const heading = 'text-caption font-bold text-text-secondary'
const pill =
  'inline-flex shrink-0 items-center rounded-pill px-2 py-[3px] text-micro leading-[normal] whitespace-nowrap'
const levelPill = {
  danger: 'bg-status-danger-tint text-status-danger-text',
  warning: 'bg-status-warning-tint text-status-warning-deep',
}

/** Slots of the 21-bar plot: 10 px bars every 15.1 px of the 312 px chart (`1:6515`). */
const BAR_STEP = 15.1

/**
 * AI คาดการณ์ (`1:6476`): DESIGN-ONLY placeholder. Everything is fixed mock data (insightsMocks.ts)
 * and nothing is interactive; the user will integrate a real AI later.
 */
export default function InsightsView() {
  return (
    <>
      <section
        aria-label="หมายเหตุ AI"
        className="flex flex-col gap-1.5 rounded-lg bg-surface-ai p-3 shadow-neu-card"
      >
        <p className="flex items-center gap-1.5 text-meta leading-[normal] text-text-card-title">
          <Icon name="sparkle" className="size-4 text-brand-pink" />
          {AI_UPDATED_LABEL}
        </p>
        <p className="text-micro leading-[normal] font-normal text-text-muted">{AI_DISCLAIMER}</p>
      </section>

      <h2 className={heading}>คาดการณ์ความต้องการ (Stock Movement)</h2>
      <ForecastCard />

      <h2 className={heading}>อุปกรณ์ที่อาจไม่พอ</h2>
      {RISK_CARDS.map((risk) => (
        <article key={risk.title} className={cn(card, 'flex flex-col gap-2 p-3')}>
          <div className="flex items-center justify-between">
            <div className="flex flex-col gap-0.5 leading-[normal] text-text-card-title">
              <h3 className="text-card-title">{risk.title}</h3>
              <p className="text-micro font-medium">{risk.window}</p>
            </div>
            <span className={cn(pill, 'font-semibold', levelPill[risk.tone])}>{risk.level}</span>
          </div>
          <p className="text-micro leading-[normal] font-normal text-text-muted">{risk.reason}</p>
          <div className="flex gap-1.5">
            {risk.actions.map((action, index) => (
              <ActionPill
                key={action}
                icon={risk.tone === 'warning' ? 'cart' : index === 0 ? 'swap' : 'clock'}
              >
                {action}
              </ActionPill>
            ))}
          </div>
        </article>
      ))}
      <article className={cn(card, 'flex items-center justify-between p-3')}>
        <div className="flex items-center gap-2">
          <Icon name="wrenchLight" className="size-4 text-status-warning-deep" />
          <div className="flex flex-col gap-px leading-[normal]">
            <h3 className="text-caption font-bold text-text-card-title">{MAINTENANCE.title}</h3>
            <p className="text-micro font-normal text-text-muted">{MAINTENANCE.subtitle}</p>
          </div>
        </div>
        <span className={cn(pill, 'font-semibold', levelPill.warning)}>{MAINTENANCE.level}</span>
      </article>

      <h2 className={heading}>พฤติกรรมผู้ยืม</h2>
      <HabitCard />

      <div className="flex items-center justify-between">
        <h2 className={heading}>รายการที่อาจคืนช้า</h2>
        <span className="text-meta font-bold text-brand-primary">ดูทั้งหมด &gt;</span>
      </div>
      <ul className={cn(card, 'flex flex-col gap-2 p-3')}>
        {LATE_RETURNS.map((row) => (
          <li
            key={row.name}
            className="flex items-center gap-2.5 not-first:border-t not-first:border-border-chip not-first:pt-2"
          >
            <span className="flex size-8 shrink-0 items-center justify-center rounded-[16px] bg-(image:--gradient-avatar-brand) text-card-title text-text-on-brand">
              {row.initial}
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-px leading-[normal]">
              <p className="truncate text-caption font-bold text-text-card-title">{row.name}</p>
              <p className="truncate text-micro font-normal text-text-muted">{row.detail}</p>
            </div>
            <div className="flex shrink-0 flex-col items-end leading-[normal]">
              <p
                className={cn(
                  'text-banner-title',
                  row.tone === 'danger' && 'text-status-danger-text',
                  row.tone === 'warning' && 'text-status-warning-deep',
                  row.tone === 'success' && 'text-status-success-deep',
                )}
              >
                {row.chance}
              </p>
              <p className="text-[8px] font-medium text-text-muted">โอกาสคืนช้า</p>
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}

function ActionPill({ icon, children }: { icon: IconName; children: ReactNode }) {
  // Plain element: the actions are not wired (U-C5).
  return (
    <span className="flex items-center gap-1 rounded-[8px] bg-brand-tint px-[9px] py-1.5 text-micro leading-[normal] text-brand-primary">
      <Icon name={icon} className="size-3" />
      {children}
    </span>
  )
}

function ForecastCard() {
  const days = [
    ...ACTUAL_BARS.map((height) => ({ height, kind: 'actual' as const })),
    ...FORECAST_BARS.map((height, index) => ({
      height,
      kind:
        index >= OVER_STOCK_FROM && index <= OVER_STOCK_TO
          ? ('over' as const)
          : ('forecast' as const),
    })),
  ]
  const barClass = {
    actual: 'bg-brand-primary-light/55',
    forecast: 'border-[1.2px] border-dashed border-brand-primary bg-brand-primary/18',
    over: 'border-[1.2px] border-dashed border-status-danger-text bg-status-danger-text/35',
  }

  return (
    <section className={cn(card, 'flex flex-col gap-2.5 p-3.5')}>
      <div className="flex gap-1.5">
        {FORECAST_CHIPS.map((label, index) => (
          <span
            key={label}
            className={cn(
              'rounded-pill px-3 py-1.5 text-meta leading-[normal]',
              index === 0
                ? 'bg-(image:--gradient-ticket-new) text-text-on-brand'
                : 'border border-border-chip bg-white text-brand-primary',
            )}
          >
            {label}
          </span>
        ))}
      </div>
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 flex-col gap-px leading-[normal]">
          <h3 className="text-meta font-bold text-text-card-title">
            ความต้องการต่อวัน · กล้อง DSLR Canon EOS
          </h3>
          <p className="text-micro-xs font-normal text-text-muted">7 วันที่ผ่านมา + คาดการณ์ 14 วัน</p>
        </div>
        <span className={cn(pill, 'bg-brand-tint font-semibold text-brand-primary')}>มี 5 ชิ้น</span>
      </div>

      <div
        role="img"
        aria-label="กราฟความต้องการต่อวัน"
        className="relative h-[150px] w-full"
        data-testid="forecast-chart"
      >
        <div
          className="absolute top-0 h-[120px] rounded-[6px] bg-brand-pink/8"
          style={{ left: '33.06%', right: 0 }}
        />
        {days.map((day, index) => (
          <div
            key={index}
            className={cn('absolute w-2.5 rounded-t-[3px]', barClass[day.kind])}
            style={{
              left: `${(index * BAR_STEP * 100) / 312}%`,
              top: 120 - day.height,
              height: day.height,
            }}
          />
        ))}
        <div className="absolute top-[45px] right-0 left-0 border-t-[1.5px] border-dashed border-text-primary/60" />
        <p className="absolute top-[31px] left-0.5 text-micro-xs leading-[normal] font-bold text-text-primary">
          จำนวนที่มี (5)
        </p>
        <p className="absolute top-[130px] left-0 text-micro-xs leading-[normal] font-medium text-text-muted">
          {AXIS.start}
        </p>
        <p className="absolute top-[130px] left-[27%] text-micro-xs leading-[normal] font-medium text-text-muted">
          {AXIS.today}
        </p>
        <p className="absolute top-[130px] left-[50.6%] text-micro-xs leading-[normal] font-bold text-status-danger-text">
          {AXIS.risk}
        </p>
        <p className="absolute top-[130px] right-0 text-micro-xs leading-[normal] font-medium text-text-muted">
          {AXIS.end}
        </p>
      </div>

      <ul className="flex items-center gap-3 text-micro-xs leading-[normal] font-medium text-text-muted">
        <li className="flex items-center gap-1">
          <span aria-hidden="true" className="size-2.5 rounded-[2px] bg-brand-primary-light/55" />
          ยืมจริง
        </li>
        <li className="flex items-center gap-1">
          <span
            aria-hidden="true"
            className="size-2.5 rounded-[2px] border border-dashed border-brand-primary bg-brand-primary/25"
          />
          คาดการณ์
        </li>
        <li className="flex items-center gap-1">
          <span
            aria-hidden="true"
            className="size-2.5 rounded-[2px] border border-dashed border-status-danger-text bg-status-danger-text/25"
          />
          เกินจำนวนที่มี
        </li>
      </ul>
      <p className="flex items-start gap-1.5 rounded-sm bg-status-danger-tint px-2.5 py-2 text-micro leading-[normal] font-medium text-status-danger-text">
        <Icon name="warningAlt" className="size-3.5 shrink-0" />
        <span className="min-w-0 flex-1">{FORECAST_WARNING}</span>
      </p>
    </section>
  )
}

const heatClass = [
  'bg-brand-primary/6',
  'bg-brand-primary/30',
  'bg-brand-primary/48',
  'bg-brand-primary/66',
  'bg-brand-pink',
]

function HabitCard() {
  return (
    <section className={cn(card, 'flex flex-col gap-2.5 p-3.5')}>
      <ul className="flex gap-1.5">
        {HABIT_STATS.map((stat) => (
          <li
            key={stat.label}
            className="flex min-w-0 flex-1 flex-col items-center gap-px rounded-sm bg-surface-ai px-1 py-2 leading-[normal]"
          >
            <p className="text-banner-title text-brand-primary whitespace-nowrap">{stat.value}</p>
            <p className="text-micro-xs font-medium text-text-muted">{stat.label}</p>
          </li>
        ))}
      </ul>
      <div className="flex items-center justify-between leading-[normal]">
        <h3 className="text-meta font-bold text-text-card-title">ช่วงเวลารับของยอดนิยม</h3>
        <p className="text-micro-xs font-normal text-text-muted">เข้ม = รับมาก</p>
      </div>
      <div
        role="img"
        aria-label="ช่วงเวลารับของยอดนิยม"
        className="grid grid-cols-[28px_repeat(5,1fr)] gap-x-1 gap-y-[3px]"
      >
        <span />
        {HEATMAP_HOURS.map((hour) => (
          <span
            key={hour}
            className="pl-2.5 text-[8px] leading-[normal] font-semibold text-text-muted"
          >
            {hour}
          </span>
        ))}
        {HEATMAP_LEVELS.map((levels, row) => (
          <HeatRow key={HEATMAP_DAYS[row]} day={HEATMAP_DAYS[row]} levels={levels} />
        ))}
      </div>
      <p className="flex items-start gap-1.5 rounded-sm bg-brand-tint px-2.5 py-2 text-micro leading-[normal] font-medium whitespace-pre-wrap text-brand-primary">
        <Icon name="sparkle" className="size-3.5 shrink-0" />
        <span className="min-w-0 flex-1">{HEATMAP_TIP}</span>
      </p>
      <hr className="border-border-chip" />
      <div className="flex items-center justify-between">
        <h3 className="text-meta font-bold text-text-card-title">ชมรมที่ยืมข้ามชมรมบ่อยสุด</h3>
        <span className={cn(pill, 'bg-brand-tint font-semibold text-brand-primary')}>
          {TOP_CROSS_CLUB}
        </span>
      </div>
    </section>
  )
}

function HeatRow({ day, levels }: { day: string; levels: number[] }) {
  return (
    <>
      <span className="self-center text-micro-xs leading-[normal] font-bold text-text-muted">
        {day}
      </span>
      {levels.map((level, column) => (
        <span key={column} className={cn('h-5 rounded-[5px]', heatClass[level])} />
      ))}
    </>
  )
}
