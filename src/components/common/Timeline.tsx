import { cn } from '../../utils/cn'

export type TimelineEntry = {
  title: string
  detail: string
  /** done: green; current: brand; next: hollow; danger: red (title too). */
  tone: 'done' | 'current' | 'next' | 'danger'
}

const dotClass: Record<TimelineEntry['tone'], string> = {
  done: 'bg-status-success border-status-success',
  current: 'bg-brand-primary border-brand-primary',
  next: 'bg-white border-timeline-pending',
  danger: 'bg-status-danger-text border-status-danger-text',
}

/** Vertical event list: 14 px dots joined by 2 px lines, 44 px rows (`1:3634`, `1:3716`). */
export default function Timeline({ entries, label }: { entries: TimelineEntry[]; label: string }) {
  return (
    <ol aria-label={label} className="flex w-full flex-col">
      {entries.map((entry, index) => {
        const last = index === entries.length - 1
        return (
          <li key={entry.title} className={cn('flex gap-3', !last && 'min-h-11')}>
            <span aria-hidden="true" className="flex w-3.5 shrink-0 flex-col items-center">
              <span
                className={cn('size-3.5 shrink-0 rounded-full border-2', dotClass[entry.tone])}
              />
              {!last && (
                <span
                  className={cn(
                    'w-0.5 flex-1',
                    entry.tone === 'done' ? 'bg-status-success' : 'bg-border-chip',
                  )}
                />
              )}
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <p
                className={cn(
                  'text-caption',
                  entry.tone === 'danger' ? 'text-status-danger-text' : 'text-text-card-title',
                )}
              >
                {entry.title}
              </p>
              <p className="text-micro font-normal text-text-muted">{entry.detail}</p>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
