import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import PageTitle from '../../../components/common/PageTitle'
import { EmptyState, ErrorState, LoadingState } from '../../../components/common/States'
import DateStrip from '../../../components/ui/DateStrip'
import Icon from '../../../components/ui/Icon'
import {
  DAY_END_MINUTES,
  DAY_START_MINUTES,
  eventsForItem,
  eventsOnDay,
  HOUR_PX,
  layoutDay,
  minutesOf,
  nowLineTop,
  type CalendarEvent,
} from '../../../services/calendarEvents'
import { MOCK_NOW_TIME, MOCK_TODAY } from '../../../services/mockToday'
import { cn } from '../../../utils/cn'
import { formatThaiDate } from '../../../utils/date'
import { addMonths, daysFrom, formatThaiMonthYear, isIsoDate } from '../../../utils/thaiDate'
import EventCard from './EventCard'

export type CalendarItem = { id: string; name: string }

type CalendarViewProps = {
  loading: boolean
  failed: boolean
  onRetry: () => void
  events: CalendarEvent[]
  /** Inventory items, used to name and validate `?item=`. */
  items: CalendarItem[]
}

const HOURS = Array.from(
  { length: (DAY_END_MINUTES - DAY_START_MINUTES) / 60 + 1 },
  (_, index) => 8 + index,
)
const LEGEND = [
  { label: 'รับของ', swatch: 'bg-brand-primary' },
  { label: 'คืนของ', swatch: 'bg-status-success' },
  { label: 'เลยกำหนด', swatch: 'bg-status-danger-text' },
  { label: 'ไม่มารับ', swatch: 'bg-status-warning-label' },
  { label: 'ติดภารกิจ', swatch: 'bg-timeline-pending' },
] as const

/** R3-7 / R3-AC10: from the earliest event (or today) to 12 months after today. */
function calendarRange(events: CalendarEvent[]): { first: string; last: string } {
  const earliest = events.reduce((min, event) => (event.date < min ? event.date : min), MOCK_TODAY)
  return { first: earliest, last: addMonths(MOCK_TODAY, 12) }
}

/** `?date=` is honoured for any day in the range; anything else is mock today. */
function parseDay(value: string | null, range: { first: string; last: string }): string {
  return isIsoDate(value) && value >= range.first && value <= range.last ? value : MOCK_TODAY
}

/**
 * Staff calendar (`1:5800`): a scrollable day strip (earliest data → 12 months ahead), one hour grid.
 * The subtitle follows the month of the first fully visible day in the strip (R3-AC11).
 * `?date=` is the selected day, `?item=<inventory id>` limits it to one item (chip under the subtitle).
 * MOCK: events come from the handover mock data (services/calendarEvents.ts).
 */
export default function CalendarView({
  loading,
  failed,
  onRetry,
  events,
  items,
}: CalendarViewProps) {
  const [params, setParams] = useSearchParams()
  // The range comes from every event, so the ?item= filter does not move the strip.
  const range = useMemo(() => calendarRange(events), [events])
  const days = useMemo(() => daysFrom(range.first, range.last), [range])
  const date = parseDay(params.get('date'), range)
  const [visibleDay, setVisibleDay] = useState<string | null>(null)
  const itemId = params.get('item')
  const item = itemId ? items.find((entry) => entry.id === itemId) : undefined

  const update = (change: (next: URLSearchParams) => void) => {
    const next = new URLSearchParams(params)
    change(next)
    setParams(next, { replace: true })
  }
  const selectDay = (day: string) => update((next) => next.set('date', day))
  const clearItem = () => update((next) => next.delete('item'))

  let body
  if (loading) body = <LoadingState count={1} itemClassName="h-[530px] w-full" />
  else if (failed) body = <ErrorState onRetry={onRetry} />
  else if (itemId && !item) {
    body = (
      <EmptyState
        message="ไม่พบอุปกรณ์นี้ อาจถูกลบไปแล้ว"
        action={{ label: 'ดูทุกอุปกรณ์', onClick: clearItem }}
      />
    )
  } else {
    const scoped = itemId ? eventsForItem(events, itemId) : events
    body = <HourGrid date={date} events={eventsOnDay(scoped, date)} filtered={Boolean(item)} />
  }

  const showDays = !(itemId && !item && !loading && !failed)

  return (
    <>
      <PageTitle title="ปฏิทิน Staff" subtitle={formatThaiMonthYear(visibleDay ?? date)}>
        {item && (
          <button
            type="button"
            onClick={clearItem}
            aria-label={`ล้างตัวกรอง ${item.name}`}
            className="hit-area mt-2 inline-flex h-[29px] max-w-full items-center gap-1.5 rounded-pill bg-brand-primary pr-[11px] pl-[13px] text-meta text-text-on-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
          >
            <span className="truncate">{item.name}</span>
            <Icon name="xBold" className="size-2.5" />
          </button>
        )}
      </PageTitle>
      <main className="page-box flex flex-col gap-3.5 pt-4 pb-6">
        {showDays && (
          <DateStrip
            // A new range (data loaded) remounts it, so the selected day is scrolled into view again.
            key={range.first}
            days={days}
            selected={date}
            onSelect={(day) => day && selectDay(day)}
            onVisibleStartChange={setVisibleDay}
          />
        )}
        {showDays && (
          <ul className="flex flex-wrap items-center gap-x-3 gap-y-1" aria-label="สีของรายการ">
            {LEGEND.map((entry) => (
              <li
                key={entry.label}
                className="flex items-center gap-1 text-micro leading-[normal] font-medium text-text-muted"
              >
                <span aria-hidden="true" className={cn('size-2.5 rounded-[3px]', entry.swatch)} />
                {entry.label}
              </li>
            ))}
          </ul>
        )}
        {body}
      </main>
    </>
  )
}

type HourGridProps = { date: string; events: CalendarEvent[]; filtered: boolean }

function HourGrid({ date, events, filtered }: HourGridProps) {
  const positioned = layoutDay(events)
  const nowTop = nowLineTop(date, minutesOf(MOCK_NOW_TIME))

  return (
    <section
      aria-label={`ตารางวันที่ ${formatThaiDate(date)}`}
      className="rounded-lg bg-surface-card-strong p-3 shadow-neu-card"
    >
      <div className="relative h-[506px] w-full">
        {HOURS.map((hour, index) => (
          <div key={hour}>
            <p
              className="absolute left-0 text-micro leading-[normal] font-medium text-text-muted"
              style={{ top: index * HOUR_PX - 6 }}
            >
              {String(hour).padStart(2, '0')}:00
            </p>
            <div
              className="absolute right-0 left-[50px] h-px bg-border-chip"
              style={{ top: index * HOUR_PX }}
            />
          </div>
        ))}
        <div className="absolute inset-y-0 right-[2px] left-[52px]">
          {positioned.map((entry) => (
            <EventCard key={entry.event.id} positioned={entry} />
          ))}
        </div>
        {nowTop !== null && (
          <div role="img" aria-label={`ตอนนี้ ${MOCK_NOW_TIME}`} data-testid="now-line">
            <div
              className="absolute right-0 left-[46px] h-0.5 bg-status-danger-text"
              style={{ top: nowTop }}
            />
            <div
              className="absolute left-[44px] size-2 rounded-full bg-status-danger-text"
              style={{ top: nowTop - 3 }}
            />
          </div>
        )}
        {events.length === 0 && (
          <p
            role="status"
            className="absolute inset-x-[52px] top-[140px] text-center text-body text-text-muted"
          >
            {filtered ? 'ไม่มีรายการของอุปกรณ์นี้' : 'ไม่มีรายการ'}ในวันที่ {formatThaiDate(date)}
          </p>
        )}
      </div>
    </section>
  )
}
