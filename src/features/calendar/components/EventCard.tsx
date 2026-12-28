import { Link } from 'react-router-dom'
import type { CalendarEventKind, PositionedEvent } from '../../../services/calendarEvents'
import { cn } from '../../../utils/cn'

const GAP = 6
const MIN_TARGET = 44

const kindClass: Record<CalendarEventKind, { box: string; title: string }> = {
  pickup: { box: 'border-brand-primary bg-brand-primary/16', title: 'text-brand-primary' },
  return: { box: 'border-status-success bg-status-success/16', title: 'text-status-success' },
  overdue: {
    box: 'border-status-danger-text bg-status-danger-text/16',
    title: 'text-status-danger-text',
  },
  // The yellow (#f4cc1a) is the border and tint only: as text it is about 1.6:1, so the title uses tone-warning.
  'no-show': {
    box: 'border-status-warning-label bg-status-warning-label/16',
    title: 'text-tone-warning',
  },
  busy: { box: 'border-timeline-pending bg-timeline-pending/16', title: 'text-text-muted' },
}

/** One event card of the hour grid (`1:5866`…`1:5881`); overlapping events split the width equally. */
export default function EventCard({ positioned }: { positioned: PositionedEvent }) {
  const { event, top, height, column, columns } = positioned
  const style = kindClass[event.kind]
  const short = height < 30
  const hitPad = height < MIN_TARGET ? (MIN_TARGET - height) / 2 : 0

  const body = (
    <div
      className={cn(
        'flex h-full flex-col gap-px overflow-clip rounded-[8px] border-l-3 px-2 py-[5px]',
        style.box,
      )}
    >
      <p className={cn('truncate text-micro leading-[normal] font-bold', style.title)}>
        {event.title}
      </p>
      {event.detail && !short && (
        <p className="truncate text-micro-xs leading-[normal] font-normal text-text-card-title">
          {event.detail}
        </p>
      )}
    </div>
  )

  const position = {
    top,
    height,
    left: `calc(${column} * (100% - ${(columns - 1) * GAP}px) / ${columns} + ${column * GAP}px)`,
    width: `calc((100% - ${(columns - 1) * GAP}px) / ${columns})`,
  }

  if (!event.to) {
    return (
      <div className="absolute" style={position} data-kind={event.kind}>
        {body}
      </div>
    )
  }
  return (
    <Link
      to={event.to}
      aria-label={[event.title, event.detail].filter(Boolean).join(' ')}
      className="absolute block focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary"
      style={position}
      data-kind={event.kind}
    >
      {hitPad > 0 && (
        <span
          aria-hidden="true"
          className="absolute inset-x-0"
          style={{ top: -hitPad, bottom: -hitPad }}
        />
      )}
      {body}
    </Link>
  )
}
