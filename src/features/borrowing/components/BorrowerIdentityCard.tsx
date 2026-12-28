import Avatar from '../../../components/ui/Avatar'
import { cardClass } from '../../../components/ui/card'
import { cn } from '../../../utils/cn'
import type { BorrowerProfile } from '../borrowerProfile'
import type { BorrowRequest } from '../types'
import { ScoreBadge } from './BorrowerScore'
import { cardPill } from './HistoryStatusBadge'

type BorrowerIdentityCardProps = {
  borrower: BorrowRequest['borrower']
  counters: BorrowerProfile['counters']
  /** Club of the signed-in staff: the scope of every count and record on the page (BP-3). */
  clubName: string
}

/** Who the borrower is, the four counters and their scope; the same on every tab (plan §2.16). */
export default function BorrowerIdentityCard({ borrower, counters, clubName }: BorrowerIdentityCardProps) {
  const crossClub = borrower.clubName !== clubName
  const tiles = [
    { label: 'ยืมทั้งหมด', value: counters.total },
    { label: 'กำลังยืม', value: counters.open },
    { label: 'คืนช้า', value: counters.late, warn: counters.late > 0 },
    { label: 'ไม่มารับ', value: counters.noShow, warn: counters.noShow > 0 },
  ]
  return (
    <section aria-label="ข้อมูลผู้ยืม" className={cardClass('frosted', 'flex w-full flex-col gap-3 p-3.5')}>
      <div className="flex items-center gap-2.5">
        <Avatar name={borrower.name} tone="brand" />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <p className="text-body wrap-anywhere text-text-card-title">{borrower.name}</p>
          {/* Inline blocks, so a narrow card breaks between the ID and the club first. */}
          <p className="text-meta font-normal wrap-anywhere text-text-muted">
            <span className="inline-block">{borrower.studentId} ·</span>{' '}
            <span className="inline-block">{borrower.clubName}</span>
          </p>
          {crossClub ? (
            <span className={cn(cardPill, 'self-start bg-ring-warning text-status-warning')}>cross-club</span>
          ) : (
            <span className={cn(cardPill, 'self-start bg-badge-member-bg text-badge-member')}>สมาชิก</span>
          )}
        </div>
        <ScoreBadge score={borrower.score} />
      </div>

      <dl className="flex gap-1.5">
        {tiles.map(({ label, value, warn }) => (
          <div
            key={label}
            className={cn(
              'flex min-w-0 flex-1 flex-col-reverse items-center gap-px rounded-sm px-0.5 py-1.5',
              warn ? 'bg-status-danger-tint' : 'bg-surface-stat-alt',
            )}
          >
            <dt className="text-micro font-medium whitespace-nowrap text-text-muted">{label}</dt>
            <dd className={cn('text-stat-sm', warn ? 'text-status-danger-text' : 'text-text-card-title')}>{value}</dd>
          </div>
        ))}
      </dl>
      <p className="-mt-0.5 text-center text-meta font-normal text-text-muted">นับเฉพาะรายการยืมของ{clubName}</p>
    </section>
  )
}
