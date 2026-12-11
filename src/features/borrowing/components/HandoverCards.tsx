import { Link } from 'react-router-dom'
import Avatar from '../../../components/ui/Avatar'
import { cardClass } from '../../../components/ui/card'
import Icon from '../../../components/ui/Icon'
import { cn } from '../../../utils/cn'
import { HANDOVER_LIST } from '../handover'
import type { Handover } from '../handoverTypes'

const focusRing = 'focus-visible:outline-2 focus-visible:outline-brand-primary'

function DateColumn({ label, value }: { label: string; value: string }) {
  return (
    <span className="flex flex-col gap-0.5 text-micro whitespace-nowrap">
      <span className="font-normal text-text-muted">{label}</span>
      <span className="font-medium text-text-card-title">{value}</span>
    </span>
  )
}

/**
 * Queue card (`1:956`, waiting: opens the receipt, "ส่งมอบ →" confirms) and
 * no-show card (`1:1245`, both targets open the no-show page).
 */
export function HandoverCard({ handover }: { handover: Handover }) {
  const noShow = handover.status === 'no-show'
  const base = `${HANDOVER_LIST}/${handover.id}`
  const { borrower } = handover

  return (
    <article
      aria-label={`${handover.code} ${borrower.name}`}
      className={cn(
        'relative flex h-[115px] w-full flex-col px-4 pt-3.5',
        noShow ? 'rounded-lg bg-surface-card' : cardClass('frosted'),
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
        className={cn('hit-area flex h-[38px] max-w-full items-center gap-2.5 self-start rounded-sm', focusRing)}
      >
        <Avatar name={borrower.name} tone="brand" />
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="truncate text-[15px] leading-[19px] font-semibold text-text-card-title">{borrower.name}</span>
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
        {/* The wrapper positions the pill above the card link; `hit-area` itself sets `position: relative`. */}
        <span className="relative ml-auto flex shrink-0">
          <Link
            to={noShow ? `${base}/no-show` : `${base}/confirm`}
            className={cn(
              'hit-area flex h-7 w-[75px] items-center justify-center rounded-pill bg-brand-primary text-caption text-text-on-brand',
              focusRing,
            )}
          >
            {noShow ? 'ยกเลิก' : 'ส่งมอบ →'}
          </Link>
        </span>
      </div>
    </article>
  )
}

/** "ประวัติ" tab: one white card with a row per completed or cancelled handover (`1:1095`; cancelled is not in Figma). */
export function HandoverHistoryList({ handovers }: { handovers: Handover[] }) {
  return (
    <ul aria-label="ประวัติการส่งมอบ" className="w-full divide-y-2 divide-border-chip rounded-sm bg-white px-[18px]">
      {handovers.map((handover) => (
        <li key={handover.id}>
          <Link
            to={`${HANDOVER_LIST}/${handover.id}`}
            className={cn('flex h-[61px] items-center justify-between gap-2 rounded-sm', focusRing)}
          >
            {handover.status === 'cancelled' ? (
              <Icon name="xBold" className="size-5 text-status-danger" />
            ) : (
              <Icon name="circleCheck" className="size-5 text-status-success" />
            )}
            {/* Stacked under the code so the row gets no wider on small phones. */}
            <span className="flex flex-col whitespace-nowrap">
              <span className="text-title-user font-bold text-brand-indigo">{handover.code}</span>
              {handover.status === 'cancelled' && <span className="text-micro font-bold text-status-danger">ยกเลิก</span>}
            </span>
            <DateColumn label="วันที่ยืม" value={handover.borrowDateLabel} />
            <DateColumn label="วันที่คืน" value={handover.returnDateLabel} />
            <span className="text-caption whitespace-nowrap text-brand-primary">รายละเอียด →</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
