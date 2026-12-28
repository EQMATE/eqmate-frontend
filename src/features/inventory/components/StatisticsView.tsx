import { useSearchParams } from 'react-router-dom'
import { EmptyState, ErrorState, LoadingState } from '../../../components/common/States'
import { cardClass } from '../../../components/ui/card'
import SegmentedTabs from '../../../components/ui/SegmentedTabs'
import { MOCK_TODAY } from '../../../services/mockToday'
import { cn } from '../../../utils/cn'
import { useRequestList } from '../../borrowing/api'
import { useInventorySummary } from '../api'
import {
  approvalEvents,
  barHeight,
  borrowingBars,
  deriveKpis,
  parsePeriod,
  PERIOD_OPTIONS,
  PERIOD_STATS,
  type PeriodStats,
  type StatsPeriod,
  type StockKpis,
} from '../statistics'
import CategoryUsageList from './CategoryUsageList'

const surface = 'bg-surface-card-strong shadow-neu-card rounded-lg'

/** "สถิติคลังอุปกรณ์" overview (`1:5921`); `?period=` is 30 | term (default 30, R3-AC13). */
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
      <WeeklyChart period={period} title={stats.chartTitle} />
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
      value: kpis.borrowed,
      label: 'ถูกยืม',
      note: kpis.reservedNote,
      color: 'text-status-warning-deep',
    },
    {
      value: kpis.damaged,
      label: 'ชำรุด',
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

// PROPOSAL (new UI text, needs user approval): the caption and the empty-chart message.
const CHART_CAPTION = 'นับคำขอยืมที่อนุมัติแล้ว 1 คำขอ = 1 ครั้ง ตามวันที่อนุมัติ'
const CHART_EMPTY = 'ยังไม่มีคำขอที่อนุมัติในช่วงนี้'

/** R3-AC14: bars computed from the approved requests of the request list (one request = 1). */
function WeeklyChart({ period, title }: { period: StatsPeriod; title: string }) {
  const list = useRequestList()

  let body
  if (list.isPending) {
    body = <LoadingState count={1} itemClassName="h-[150px] w-full" label="กำลังโหลดกราฟ" />
  } else if (list.isError) {
    body = <ErrorState onRetry={() => list.refetch()} />
  } else {
    const bars = borrowingBars(approvalEvents(list.data), period, MOCK_TODAY)
    const max = Math.max(...bars.map((bar) => bar.value))
    body =
      max === 0 ? (
        <EmptyState message={CHART_EMPTY} />
      ) : (
        <ul className={cn(surface, 'flex items-end gap-1 p-3.5')} aria-label={title}>
          {bars.map((bar) => {
            const peak = bar.value === max
            return (
              <li
                key={bar.from}
                aria-label={`${bar.rangeLabel} ${bar.value} ครั้ง`}
                className="flex min-w-0 flex-1 flex-col items-center gap-1 text-center leading-[normal]"
              >
                <span
                  aria-hidden="true"
                  className={cn('text-micro', peak ? 'text-brand-primary' : 'text-text-muted')}
                >
                  {bar.value}
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    'w-[34px] max-w-full rounded-t-[6px]',
                    peak ? 'bg-brand-primary' : 'bg-brand-primary-light/45',
                  )}
                  style={{ height: barHeight(bar.value, max) }}
                />
                <span
                  aria-hidden="true"
                  className="flex flex-col text-micro font-medium whitespace-nowrap text-text-muted"
                >
                  {bar.lines.map((line) => (
                    <span key={line}>{line}</span>
                  ))}
                </span>
              </li>
            )
          })}
        </ul>
      )
  }

  return (
    <>
      <div className="flex flex-col gap-0.5">
        <h2 className={sectionTitle}>{title}</h2>
        <p className="text-micro font-normal text-text-muted">{CHART_CAPTION}</p>
      </div>
      {body}
    </>
  )
}

function CategoryBars({ stats }: { stats: PeriodStats }) {
  return (
    <>
      <h2 className={sectionTitle}>อัตราการใช้งานตามหมวดหมู่</h2>
      <CategoryUsageList rows={stats.categories} className={surface} />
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
