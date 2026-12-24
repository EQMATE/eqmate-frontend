import { useSearchParams } from 'react-router-dom'
import PageTitle from '../../../components/common/PageTitle'
import { EmptyState, ErrorState, LoadingState } from '../../../components/common/States'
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
import { MOCK_NOW_TIME } from '../../../services/mockToday'
import { cn } from '../../../utils/cn'
import { dayLetter, dayNumber, parseDay, WEEK_DAYS } from '../week'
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
  { label: 'เกิน/ไม่มารับ', swatch: 'bg-status-danger-text' },
  { label: 'ติดภารกิจ', swatch: 'bg-timeline-pending' },
] as const

/**
 * Staff calendar (`1:5800`): the mock-today week, date chips switch the day, one hour grid.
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
  const date = parseDay(params.get('date'))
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
      <PageTitle title="ปฏิทิน Staff" subtitle="มีนาคม 2569 · มุมมองรายชั่วโมง">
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
          <div role="group" aria-label="เลือกวัน" className="flex gap-1.5">
            {WEEK_DAYS.map((day) => {
              const selected = day === date
              return (
                <button
                  key={day}
                  type="button"
                  aria-pressed={selected}
                  aria-label={`${dayLetter(day)} ${dayNumber(day)} มี.ค.`}
                  onClick={() => selectDay(day)}
                  className={cn(
                    'flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-md py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary',
                    selected
                      ? 'bg-brand-primary text-text-on-brand'
                      : 'bg-surface-card-strong text-text-card-title',
                  )}
                >
                  <span
                    className={cn(
                      'text-micro leading-[normal] font-medium',
                      !selected && 'text-text-muted',
                    )}
                  >
                    {dayLetter(day)}
                  </span>
                  <span className="text-[15px] leading-[normal] font-bold">{dayNumber(day)}</span>
                </button>
              )
            })}
          </div>
        )}
        {showDays && (
          <ul className="flex items-center gap-3" aria-label="สีของรายการ">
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
      aria-label={`ตารางวันที่ ${dayNumber(date)} มี.ค.`}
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
            {filtered ? 'ไม่มีรายการของอุปกรณ์นี้' : 'ไม่มีรายการ'}ในวันที่ {dayNumber(date)} มี.ค.
          </p>
        )}
      </div>
    </section>
  )
}
