import { useSearchParams } from 'react-router-dom'
import { ErrorState } from '../../../components/common/States'
import { cardClass } from '../../../components/ui/card'
import SegmentedTabs from '../../../components/ui/SegmentedTabs'
import { cn } from '../../../utils/cn'
import { useInventorySummary } from '../api'
import {
  barHeight,
  categoryLabel,
  deriveKpis,
  parsePeriod,
  PERIOD_OPTIONS,
  PERIOD_STATS,
  type CategoryTone,
  type PeriodStats,
  type StatsPeriod,
  type StockKpis,
} from '../statistics'

const surface = 'bg-surface-card-strong shadow-neu-card rounded-lg'

const toneClass: Record<CategoryTone, { text: string; bar: string }> = {
  brand: { text: 'text-brand-primary', bar: 'bg-brand-primary' },
  warning: { text: 'text-status-warning-deep', bar: 'bg-status-warning-deep' },
  success: { text: 'text-status-success', bar: 'bg-status-success' },
  soft: { text: 'text-brand-primary-light', bar: 'bg-brand-primary-light' },
}

/** "สถิติคลังอุปกรณ์" overview (`1:5921`); `?period=` is 7 | 30 | term (default 30). */
export default function StatisticsView() {
  const [params, setParams] = useSearchParams()
  const period = parsePeriod(params.get('period'))
  const stats = PERIOD_STATS[period]

  const selectPeriod = (value: StatsPeriod) => {
    const next = new URLSearchParams(params)
    next.set('period', value)
    setParams(next, { replace: true })
  }

  return (
    <>
      <SegmentedTabs
        label="ช่วงเวลา"
        variant="soft"
        value={period}
        tabs={PERIOD_OPTIONS.map((option) => ({
          value: option.value,
          label: option.label,
          onSelect: () => selectPeriod(option.value),
        }))}
      />

      <KpiCards totalDelta={stats.totalDelta} />
      <WeeklyChart stats={stats} />
      <CategoryBars stats={stats} />
      <TopItems stats={stats} />
    </>
  )
}

function KpiCards({ totalDelta }: { totalDelta: string }) {
  const summary = useInventorySummary()

  if (summary.isPending) {
    return (
      <div role="status" aria-live="polite" className="grid grid-cols-2 gap-3">
        <span className="sr-only">กำลังโหลด</span>
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            aria-hidden="true"
            className={cardClass('glass', 'h-[98px] animate-pulse')}
          />
        ))}
      </div>
    )
  }
  if (summary.isError) return <ErrorState onRetry={() => summary.refetch()} />

  const kpis: StockKpis = deriveKpis(summary.data)
  const cards = [
    { value: kpis.total, label: 'อุปกรณ์ทั้งหมด', note: totalDelta, color: 'text-brand-primary' },
    {
      value: kpis.available,
      label: 'พร้อมใช้',
      note: kpis.availableRate,
      color: 'text-status-success-deep',
    },
    {
      value: kpis.reservedOrBorrowed,
      label: 'กำลังถูกยืม',
      note: kpis.reservedNote,
      color: 'text-status-warning-deep',
    },
    {
      value: kpis.damaged,
      label: 'ชำรุด/ซ่อม',
      note: `อัตราชำรุด ${kpis.damagedRate}`,
      color: 'text-status-danger-text',
    },
  ]
  return (
    <ul className="grid grid-cols-2 gap-3">
      {cards.map((card) => (
        <li
          key={card.label}
          className={cn(surface, 'flex min-w-0 flex-col gap-0.5 p-3.5 leading-[normal]')}
        >
          <p className={cn('text-[34px] font-semibold', card.color)}>{card.value}</p>
          <p className="text-meta text-text-card-title">{card.label}</p>
          <p className="text-micro font-normal text-text-muted">{card.note}</p>
        </li>
      ))}
    </ul>
  )
}

const sectionTitle = 'text-caption font-bold text-text-label'

function WeeklyChart({ stats }: { stats: PeriodStats }) {
  const max = Math.max(...stats.bars.map((bar) => bar.value))
  return (
    <>
      <h2 className={sectionTitle}>{stats.chartTitle}</h2>
      <ul
        className={cn(surface, 'flex items-end justify-between p-3.5')}
        aria-label={stats.chartTitle}
      >
        {stats.bars.map((bar) => {
          const peak = bar.value === max
          return (
            <li key={bar.label} className="flex flex-col items-center gap-1 leading-[normal]">
              <span className={cn('text-micro', peak ? 'text-brand-primary' : 'text-text-muted')}>
                {bar.value}
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  'w-[34px] rounded-t-[6px]',
                  peak ? 'bg-brand-primary' : 'bg-brand-primary-light/45',
                )}
                style={{ height: barHeight(bar.value, max) }}
              />
              <span className="text-micro font-medium text-text-muted">{bar.label}</span>
            </li>
          )
        })}
      </ul>
    </>
  )
}

function CategoryBars({ stats }: { stats: PeriodStats }) {
  return (
    <>
      <h2 className={sectionTitle}>อัตราการใช้งานตามหมวดหมู่</h2>
      <ul className={cn(surface, 'flex flex-col gap-2.5 p-3.5')}>
        {stats.categories.map((row) => (
          <li key={row.category} className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between text-meta leading-[normal]">
              <span className="font-medium text-text-card-title">
                {categoryLabel(row.category)}
              </span>
              <span className={cn('font-bold', toneClass[row.tone].text)}>{row.value}%</span>
            </div>
            <div
              role="progressbar"
              aria-label={categoryLabel(row.category)}
              aria-valuenow={row.value}
              aria-valuemin={0}
              aria-valuemax={100}
              className="flex items-center overflow-clip rounded-[5px] bg-track-soft"
            >
              <div
                className={cn('h-2 rounded-[5px]', toneClass[row.tone].bar)}
                style={{ width: `${row.value}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}

function TopItems({ stats }: { stats: PeriodStats }) {
  return (
    <>
      <h2 className={sectionTitle}>อุปกรณ์ที่ถูกยืมบ่อยที่สุด</h2>
      <ol className={cn(surface, 'flex flex-col p-3')}>
        {stats.top.map((row, index) => (
          <li
            key={row.name}
            className="flex items-center gap-2.5 leading-[normal] not-first:mt-2 not-first:border-t not-first:border-border-chip not-first:pt-2"
          >
            <span className="rounded-pill bg-brand-tint px-[9px] py-[3px] text-micro text-brand-primary">
              {index + 1}
            </span>
            <span className="min-w-0 flex-1 text-caption text-text-card-title">{row.name}</span>
            <span className="shrink-0 text-meta text-text-muted">{row.detail}</span>
          </li>
        ))}
      </ol>
    </>
  )
}
