import { Link } from 'react-router-dom'
import Avatar from '../../../components/ui/Avatar'
import Badge, { type BadgeTone } from '../../../components/ui/Badge'
import { cardClass } from '../../../components/ui/card'
import type { Handover } from '../handoverTypes'

type BorrowerSummaryCardProps = {
  borrower: Handover['borrower']
  /** Optional: the return screens (`1:1611`) have none. */
  badge?: { label: string; tone: BadgeTone }
  rows: Array<[string, string]>
}

/** Borrower + status badge + label/value rows (`1:3463`, `1:3697`; return screens `1:1611` without a badge). */
export default function BorrowerSummaryCard({ borrower, badge, rows }: BorrowerSummaryCardProps) {
  return (
    <section
      aria-label="ข้อมูลผู้ยืม"
      className={cardClass('frosted', 'flex w-full flex-col gap-2.5 p-3.5')}
    >
      <div className="flex items-center justify-between gap-2">
        <Link
          to={`/staff/borrowers/${borrower.id}`}
          className="hit-area flex min-w-0 items-center gap-2.5 rounded-sm focus-visible:outline-2 focus-visible:outline-brand-primary"
        >
          <Avatar name={borrower.name} tone="brand" />
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="truncate text-body text-text-card-title">{borrower.name}</span>
            <span className="truncate text-meta font-normal text-text-muted">
              {borrower.studentId} · {borrower.clubName}
            </span>
          </span>
        </Link>
        {badge && <Badge tone={badge.tone}>{badge.label}</Badge>}
      </div>
      <span aria-hidden="true" className="h-px w-full shrink-0 bg-border-chip" />
      <dl className="flex flex-col gap-2.5 text-meta leading-[14px]">
        {rows.map(([label, value]) => (
          <div key={label} className="flex items-center justify-between gap-3">
            <dt className="shrink-0 font-normal text-text-muted">{label}</dt>
            <dd className="min-w-0 truncate text-text-card-title">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
