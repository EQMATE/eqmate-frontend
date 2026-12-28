import { Link } from 'react-router-dom'
import Avatar from '../../../components/ui/Avatar'
import { cardClass } from '../../../components/ui/card'
import { MOCK_NOW } from '../../../services/mockToday'
import { isNoShow } from '../../../services/pickupRule'
import { cn } from '../../../utils/cn'
import { HANDOVER_LIST, totalQuantity } from '../handover'
import { handoverHistoryStatus, historyDateText, type HistoryGroup } from '../handoverHistory'
import type { Handover } from '../handoverTypes'
import HistoryStatusBadge from './HistoryStatusBadge'

const focusRing = 'focus-visible:outline-2 focus-visible:outline-brand-primary'

function DateColumn({ label, value }: { label: string; value: string }) {
  return (
    <span className="flex flex-col gap-0.5 text-micro whitespace-nowrap">
      <span className="font-normal text-text-muted">{label}</span>
      <span className="font-medium text-text-card-title">{value}</span>
    </span>
  )
}

/** Pill action. The wrapper lifts it above the card link; `hit-area` itself sets `position: relative`. */
function CardAction({ to, label, className }: { to: string; label: string; className?: string }) {
  return (
    <span className={cn('relative flex shrink-0', className)}>
      <Link
        to={to}
        className={cn(
          'hit-area flex h-7 w-[75px] items-center justify-center rounded-pill bg-brand-primary text-caption text-text-on-brand',
          focusRing,
        )}
      >
        {label}
      </Link>
    </span>
  )
}

/**
 * Queue card (`1:956`, waiting: opens the receipt, "ส่งมอบ →" confirms) and
 * no-show card (`1:1245`: the card and ยกเลิก open the no-show page, ส่งมอบ → the handover screen).
 */
export function HandoverCard({ handover }: { handover: Handover }) {
  const noShow = isNoShow(handover, MOCK_NOW)
  const base = `${HANDOVER_LIST}/${handover.id}`
  const { borrower } = handover

  return (
    <article
      aria-label={`${handover.code} ${borrower.name}`}
      className={cn(
        'relative flex w-full flex-col px-4 pt-3.5',
        // A no-show card grows by one row for its two actions (not in Figma `1:1245`).
        noShow
          ? 'min-h-[115px] rounded-lg bg-surface-card pb-3'
          : cn('h-[115px]', cardClass('frosted')),
      )}
    >
      <Link
        to={noShow ? `${base}/no-show` : base}
        aria-label={`ดูรายการ ${handover.code} ของ${borrower.name}`}
        className={cn('absolute inset-0 rounded-lg', focusRing)}
      />
      <Link
        to={`/staff/borrowers/${borrower.id}`}
        aria-label={`ดูข้อมูลผู้ยืม ${borrower.name}`}
        className={cn(
          'hit-area flex h-[38px] max-w-full items-center gap-2.5 self-start rounded-sm',
          focusRing,
        )}
      >
        <Avatar name={borrower.name} tone="brand" />
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="truncate text-[15px] leading-[19px] font-semibold text-text-card-title">
            {borrower.name}
          </span>
          <span className="truncate text-meta font-normal text-text-muted">
            {borrower.studentId} · {borrower.clubName}
          </span>
        </span>
      </Link>
      <span aria-hidden="true" className="mt-1.5 h-px w-full shrink-0 bg-border-chip" />
      <div className="mt-[7px] flex items-center gap-3 pr-[11px]">
        <DateColumn label="รหัสรายการ" value={handover.code} />
        <DateColumn label="วันที่ยืม" value={handover.borrowDateLabel} />
        <DateColumn label="วันที่คืน" value={handover.returnDateLabel} />
        {!noShow && <CardAction to={`${base}/confirm`} label="ส่งมอบ →" className="ml-auto" />}
      </div>
      {noShow && (
        <div className="mt-2.5 flex justify-end gap-3">
          <CardAction to={`${base}/no-show`} label="ยกเลิก" />
          {/* Grace period: still collectible (E2b-Q5). */}
          <CardAction to={`${base}/confirm`} label="ส่งมอบ →" />
        </div>
      )}
    </article>
  )
}

/** "ประวัติ" tab (R3-3): rows grouped by date, newest first; a row opens the handover detail. */
export function HandoverHistoryList({ groups }: { groups: HistoryGroup[] }) {
  return (
    <section aria-label="ประวัติการส่งมอบ" className="flex flex-col gap-4">
      {groups.map((group) => (
        <div key={group.key} className="flex flex-col gap-2">
          <h2 className="flex items-center justify-between text-caption font-bold text-text-label">
            {group.label}
            <span className="font-medium">{group.handovers.length} รายการ</span>
          </h2>
          <ul
            aria-label={group.label}
            className="w-full divide-y-2 divide-border-chip rounded-sm bg-white px-[18px] max-[359px]:px-3"
          >
            {group.handovers.map((handover) => (
              <li key={handover.id}>
                <HistoryRow handover={handover} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  )
}

function HistoryRow({ handover }: { handover: Handover }) {
  const [first] = handover.items
  const more = handover.items.length - 1
  return (
    <Link
      to={`${HANDOVER_LIST}/${handover.id}`}
      aria-label={`ดูรายการ ${handover.code} ของ${handover.borrower.name}`}
      className={cn('flex min-h-[61px] items-center gap-2.5 rounded-sm py-3', focusRing)}
    >
      <Avatar name={handover.borrower.name} tone="brand" />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex items-center gap-2">
          <span className="min-w-0 flex-1 truncate text-body text-text-card-title">
            {handover.borrower.name}
          </span>
          <HistoryStatusBadge status={handoverHistoryStatus(handover)} />
        </span>
        <span className="flex items-center gap-1.5 text-meta font-normal text-text-muted">
          <span className="shrink-0 font-medium text-brand-indigo">{handover.code}</span>
          <span className="min-w-0 truncate">{first?.name ?? '-'}</span>
          {more > 0 && <span className="shrink-0">+{more} รายการ</span>}
          <span className="ml-auto shrink-0 font-medium text-text-card-title">
            ×{totalQuantity(handover.items)}
          </span>
        </span>
        <span className="text-micro font-medium text-text-muted">{historyDateText(handover)}</span>
      </span>
      <span aria-hidden="true" className="shrink-0 text-caption text-brand-primary">
        →
      </span>
    </Link>
  )
}
