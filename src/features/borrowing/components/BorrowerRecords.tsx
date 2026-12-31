import { Link } from 'react-router-dom'
import { cardClass } from '../../../components/ui/card'
import Icon from '../../../components/ui/Icon'
import { cn } from '../../../utils/cn'
import type { BorrowerRecord, RecordBadgeTone } from '../borrowerProfile'
import HistoryStatusBadge, { cardPill } from './HistoryStatusBadge'

const badgeTone: Record<RecordBadgeTone, string> = {
  brand: 'bg-brand-tint text-brand-primary',
  neutral: 'bg-neutral-tint text-text-muted',
  overdue: 'bg-chip-danger-fg text-text-on-brand',
  warning: 'border border-status-warning bg-ring-warning text-status-warning',
  danger: 'border border-chip-danger-fg bg-chip-danger-bg text-chip-danger-fg',
}

/** One record: item, ×N and badge; code · date · "+N รายการ"; remark. The whole row is the link. */
function BorrowerRecordRow({ record }: { record: BorrowerRecord }) {
  const { badge } = record
  return (
    <Link
      to={record.to}
      className={cn(
        'flex min-h-14 items-center gap-2 px-3.5 py-2.5 active:bg-brand-tint',
        // Inset: the list clips its rounded corners.
        'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-primary',
        record.overdue && 'bg-overdue-surface',
      )}
    >
      <span className="flex min-w-0 flex-1 flex-col gap-[3px]">
        <span className="flex items-start gap-2">
          <span className="flex min-w-0 flex-1 gap-[5px] text-body">
            <span className="line-clamp-2 min-w-0 wrap-anywhere text-text-card-title">{record.name}</span>
            <span className="shrink-0 text-brand-primary">×{record.quantity}</span>
          </span>
          {'status' in badge ? (
            <HistoryStatusBadge status={badge.status} />
          ) : (
            <span className={cn(cardPill, 'shrink-0', badgeTone[badge.tone])}>{badge.label}</span>
          )}
        </span>
        <span className="text-meta font-normal text-text-muted">
          <span className="font-medium text-brand-indigo">{record.code}</span> ·{' '}
          <span className={cn(record.dateDanger && 'text-status-danger-text')}>{record.dateText}</span>
          {record.more > 0 && (
            <>
              {' '}
              · <span className="whitespace-nowrap">+{record.more} รายการ</span>
            </>
          )}
        </span>
        {record.remark && <span className="text-meta font-normal wrap-anywhere text-text-muted">{record.remark}</span>}
      </span>
      <Icon name="chevronRight" className="h-[18px] w-[15px] text-status-neutral" />
    </Link>
  )
}

type RecordSectionProps = {
  title: string
  records: BorrowerRecord[]
  /** Shown in a card when there are no records; without it an empty section is one "ไม่มี" line. */
  empty?: string
}

/** A titled list of records in one card (plan §2.16). */
export function RecordSection({ title, records, empty }: RecordSectionProps) {
  const none = records.length === 0
  return (
    <section aria-label={title} className="flex flex-col gap-2">
      <h2 className="flex items-center justify-between gap-2 text-caption font-bold text-text-label">
        {title}
        {!none && <span className="font-medium">{records.length} รายการ</span>}
        {none && !empty && (
          <span className="flex items-center gap-1 font-semibold text-status-success-deep">
            <Icon name="checkBold" className="size-3" />
            ไม่มี
          </span>
        )}
      </h2>
      {none
        ? empty && (
            <p className={cardClass('frosted', 'px-3.5 py-4 text-center text-caption font-medium text-text-muted')}>{empty}</p>
          )
        : (
            <ul aria-label={title} className={cardClass('frosted', 'divide-y divide-border-chip overflow-hidden')}>
              {records.map((record) => (
                <li key={record.key}>
                  <BorrowerRecordRow record={record} />
                </li>
              ))}
            </ul>
          )}
    </section>
  )
}
