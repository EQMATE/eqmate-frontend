import { Link } from 'react-router-dom'
import Avatar from '../../../components/ui/Avatar'
import { cardClass } from '../../../components/ui/card'
import Icon from '../../../components/ui/Icon'
import { MOCK_NOW } from '../../../services/mockToday'
import { isNoShow } from '../../../services/pickupRule'
import { cn } from '../../../utils/cn'
import { HANDOVER_LIST } from '../handover'
import type { Handover } from '../handoverTypes'
import { isLateReturn } from '../returns'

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

/**
 * The marker under the code (not in Figma `1:1095`): the same status words as the request ประวัติ badge
 * (AC-0.2). Cancelled: ไม่มารับ (staff-cancelled no-show) or ยกเลิก (U-3). Closed loan (round E3): เสร็จสิ้น
 * when anything was สูญหาย / หมด (wins over lateness, E1-Q2), else เกินกำหนด when late, else คืนแล้ว.
 * An active loan has no marker.
 */
function historyMarker(handover: Handover): { label: string; className: string } | null {
  if (handover.status === 'cancelled') {
    return {
      label: handover.cancelReason === 'no-show' ? 'ไม่มารับ' : 'ยกเลิก',
      className: 'text-status-danger',
    }
  }
  if (handover.status !== 'returned') return null
  if (handover.returned?.outcome === 'completed')
    return { label: 'เสร็จสิ้น', className: 'text-brand-primary' }
  return isLateReturn(handover)
    ? { label: 'เกินกำหนด', className: 'text-status-warning' }
    : { label: 'คืนแล้ว', className: 'text-status-success-alt' }
}

/** "ประวัติ" tab: one white card with a row per handed-over, returned or cancelled handover (`1:1095`). */
export function HandoverHistoryList({ handovers }: { handovers: Handover[] }) {
  return (
    <ul
      aria-label="ประวัติการส่งมอบ"
      className="w-full divide-y-2 divide-border-chip rounded-sm bg-white px-[18px] max-[359px]:px-3"
    >
      {handovers.map((handover) => {
        const marker = historyMarker(handover)
        return (
          <li key={handover.id}>
            <Link
              to={`${HANDOVER_LIST}/${handover.id}`}
              className={cn(
                'flex h-[61px] items-center justify-between gap-2 rounded-sm',
                focusRing,
              )}
            >
              {handover.status === 'cancelled' ? (
                <Icon name="xBold" className="size-5 text-status-danger" />
              ) : (
                <Icon name="circleCheck" className="size-5 text-status-success" />
              )}
              {/* Stacked under the code so the row gets no wider on small phones. */}
              <span className="flex flex-col whitespace-nowrap">
                <span className="text-title-user font-bold text-brand-indigo">{handover.code}</span>
                {marker && (
                  <span className={cn('text-micro font-bold', marker.className)}>
                    {marker.label}
                  </span>
                )}
              </span>
              <DateColumn label="วันที่ยืม" value={handover.borrowDateLabel} />
              <DateColumn label="วันที่คืน" value={handover.returnDateLabel} />
              <span className="text-caption whitespace-nowrap text-brand-primary">
                <span className="max-[359px]:sr-only">รายละเอียด </span>→
              </span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
