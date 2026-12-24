import { CalendarDays, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { RequestCardView } from '../../features/borrowing/home-summary'
import { cn } from '../../utils/cn'
import StatusBadge from './StatusBadge'

/** Request row with the borrow-date tile (R3Main `คำขอยืมของฉัน`). */
export default function RequestCard({ request }: { request: RequestCardView }) {
  const { title, meta, day, period, status, note, to } = request
  return (
    <Link
      to={to}
      className="tap flex items-center gap-3 rounded-card bg-white py-3 pr-3.5 pl-3 text-ink"
    >
      <span className="flex h-20 w-[58px] shrink-0 flex-col items-center justify-center rounded-tile bg-sunken leading-none">
        <span className="mb-1 text-[11px] font-semibold text-ink-muted">วันยืม</span>
        <span className="text-2xl font-bold tracking-[-0.02em]">{day ?? '–'}</span>
        <span className="text-xs text-ink-muted">พ.ย.</span>
      </span>
      <span className="flex min-w-0 flex-1 flex-col items-start gap-1">
        <StatusBadge {...status} />
        <span className="text-[15px] leading-[21px] font-semibold">{title}</span>
        <span className="text-xs leading-[17px] text-ink-muted">{meta}</span>
        {period && (
          <span className="flex items-center gap-[5px] text-xs text-ink-muted">
            <CalendarDays aria-hidden className="size-[13px]" />
            {period}
          </span>
        )}
        {note && (
          <span
            className={cn(
              'mt-0.5 text-xs leading-[17px]',
              note.tone === 'danger' ? 'text-tone-danger' : 'text-ink-muted',
            )}
          >
            {note.text}
          </span>
        )}
      </span>
      <ChevronRight aria-hidden className="size-5 shrink-0 text-ink-muted" />
    </Link>
  )
}
