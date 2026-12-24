import { Link } from 'react-router-dom'
import Avatar from '../../../components/ui/Avatar'
import Icon from '../../../components/ui/Icon'
import { cn } from '../../../utils/cn'
import { formatNumericDate } from '../../../utils/date'
import { REQUEST_LIST } from '../requestFilters'
import { dueLabel, type HistoryStatus, type RequestListItem } from '../requestList'
import { returnDetailPath } from '../returns'

const focusRing = 'focus-visible:outline-2 focus-visible:outline-brand-primary'
const cardBase = 'relative w-full rounded-lg shadow-neu-card'
/** Pill badge on the cards (`1:627`, `1:631`, `1:661`): 18 px, 11/600. */
const pill = 'inline-flex h-[18px] items-center rounded-pill px-2.5 text-meta whitespace-nowrap'
const approveClass = cn(
  'hit-area flex h-[27px] flex-1 items-center justify-center gap-1 rounded-sm bg-status-success text-caption font-bold text-text-on-brand',
  focusRing,
)

function Borrower({ item }: { item: RequestListItem }) {
  return (
    <span className="flex min-w-0 flex-col">
      <span className="truncate text-body text-text-card-title">{item.borrower.name}</span>
      <span className="truncate text-meta font-normal text-text-muted">
        {item.borrower.studentId} · {item.borrower.clubName}
      </span>
    </span>
  )
}

/** First item + "×N", then "+N รายการเพิ่มเติม" (`1:641`, `1:677`). */
function ItemSummary({ item, tone }: { item: RequestListItem; tone: 'brand' | 'plain' }) {
  const [first, ...rest] = item.items
  if (!first) return null
  return (
    <div className="flex flex-col gap-1">
      <p className="flex items-center justify-between gap-2 text-card-title">
        <span
          className={cn(
            'min-w-0 truncate font-medium',
            tone === 'brand' ? 'text-brand-primary' : 'text-text-card-title',
          )}
        >
          {first.name}
        </span>
        <span className="shrink-0 font-bold text-brand-primary">×{first.quantity}</span>
      </p>
      {rest.length > 0 && (
        <p className={cn('text-text-card-more', tone === 'brand' ? 'text-micro' : 'text-meta')}>
          +{rest.length} รายการเพิ่มเติม
        </p>
      )}
    </div>
  )
}

type PendingCardProps = {
  item: RequestListItem
  /** The list URL (tab + filters), handed to the review page so leaving it restores the list. */
  from: string
  onReject: (item: RequestListItem) => void
  rejectDisabled: boolean
  /**
   * Set only for an all-available request (live stock): อนุมัติ opens the one-tap confirm (D-Q2, round E).
   * Otherwise อนุมัติ opens the review page.
   */
  onApprove?: (item: RequestListItem) => void
}

/**
 * รออนุมัติ card (`1:616`): the card opens the review page; ปฏิเสธ opens the reject sheet; อนุมัติ opens the
 * one-tap confirm when every line is available, else the review page (D-Q2). The buttons sit above the card
 * link, so they never trigger it.
 */
export function PendingRequestCard({
  item,
  from,
  onReject,
  rejectDisabled,
  onApprove,
}: PendingCardProps) {
  const reviewPath = `${REQUEST_LIST}/${item.id}`
  const state = { from }
  return (
    <article
      aria-label={`${item.code} ${item.borrower.name}`}
      className={cn(cardBase, 'bg-surface-card-strong px-4 pt-[13px] pb-3.5')}
    >
      <Link
        to={reviewPath}
        state={state}
        aria-label={`ตรวจคำขอ ${item.code} ของ${item.borrower.name}`}
        className={cn('absolute inset-0 rounded-lg', focusRing)}
      />
      <Icon
        name="chevronRight"
        className="absolute top-[9.5px] right-[17px] h-[18px] w-[15px] text-status-neutral"
      />
      <div className="flex items-center gap-[7px] pr-6">
        <Avatar name={item.borrower.name} tone="brand" />
        <div className="flex min-w-0 flex-col gap-[5px]">
          <span className="flex gap-2">
            {item.crossClub ? (
              <span className={cn(pill, 'bg-ring-warning text-status-warning')}>cross-club</span>
            ) : (
              <span className={cn(pill, 'bg-badge-member-bg text-badge-member')}>สมาชิก</span>
            )}
            {item.urgent && (
              <span className={cn(pill, 'bg-chip-danger-bg text-chip-danger-fg')}>ด่วน</span>
            )}
          </span>
          <Borrower item={item} />
          <span className="flex gap-3 text-micro font-normal whitespace-nowrap text-text-date-soft">
            <span>ยืม: {formatNumericDate(item.borrowDate)}</span>
            <span>คืน: {formatNumericDate(item.returnDate)}</span>
          </span>
        </div>
      </div>
      <div className="mt-2.5">
        <ItemSummary item={item} tone="brand" />
      </div>
      <span
        aria-hidden="true"
        className="mt-2.5 block h-[1.5px] w-full rounded-full bg-border-chip"
      />
      {/* Above the card link (`relative`), so a tap here never opens the card. */}
      <div className="relative mt-2.5 flex gap-[5px]">
        <button
          type="button"
          onClick={() => onReject(item)}
          disabled={rejectDisabled}
          aria-haspopup="dialog"
          aria-label={`ปฏิเสธ ${item.code}`}
          className={cn(
            'hit-area flex h-[27px] flex-1 items-center justify-center gap-1 rounded-sm bg-status-danger-text text-caption font-bold text-text-on-brand disabled:opacity-40',
            focusRing,
          )}
        >
          <Icon name="x" className="size-[15px]" />
          ปฏิเสธ
        </button>
        {onApprove ? (
          <button
            type="button"
            onClick={() => onApprove(item)}
            disabled={rejectDisabled}
            aria-haspopup="dialog"
            aria-label={`อนุมัติ ${item.code}`}
            className={cn(approveClass, 'disabled:opacity-40')}
          >
            <Icon name="check" className="size-[15px]" />
            อนุมัติ
          </button>
        ) : (
          <Link
            to={reviewPath}
            state={state}
            aria-label={`อนุมัติ ${item.code}`}
            className={approveClass}
          >
            <Icon name="check" className="size-[15px]" />
            อนุมัติ
          </Link>
        )}
      </div>
    </article>
  )
}

/**
 * กำลังยืม card (`1:755`, overdue `1:831`). "ตรวจสอบ →" opens the return detail (D-Q6, round E3). After a
 * partial return the items show what is still out, plus "ค้างคืน n/m ชิ้น". The card itself is not a link.
 */
export function LoanCard({ item, today }: { item: RequestListItem; today: string }) {
  const due = dueLabel(item, today)
  return (
    <article
      aria-label={`${item.code} ${item.borrower.name}`}
      className={cn(
        cardBase,
        'border-2 px-4 pt-3 pb-3',
        due.overdue
          ? 'border-overdue-card-border bg-overdue-card'
          : 'border-border-loan-card bg-surface-card-strong',
      )}
    >
      <div className="flex items-center gap-2.5">
        <Avatar name={item.borrower.name} tone="brand" />
        <Borrower item={item} />
      </div>
      <div className="mt-3.5">
        <ItemSummary item={item} tone="plain" />
        {item.borrowedTotal !== undefined && (
          // PROPOSAL (new UI text): the remainder after a partial return.
          <p className="mt-1 text-micro font-semibold text-brand-primary">
            ค้างคืน {item.totalQuantity}/{item.borrowedTotal} ชิ้น
          </p>
        )}
      </div>
      <div className="mt-1.5 flex items-center gap-3">
        <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-0.5">
          <span
            className={cn(
              'text-micro whitespace-nowrap',
              due.overdue ? 'text-chip-danger-fg' : 'text-text-date-soft',
            )}
          >
            ครบกำหนด {formatNumericDate(item.returnDate)}
          </span>
          <span
            className={cn(
              'flex items-center gap-1 text-micro whitespace-nowrap',
              due.overdue ? 'text-chip-danger-fg' : 'text-text-date-soft',
            )}
          >
            {due.overdue && <Icon name="errorFilled" className="h-4 w-[15px]" />}
            {due.text}
          </span>
        </span>
        <Link
          to={returnDetailPath(item.id)}
          aria-label={`ตรวจสอบ ${item.code} ของ${item.borrower.name}`}
          className={cn(
            'hit-area flex h-7 w-[88px] shrink-0 items-center justify-center rounded-pill text-body text-text-on-brand',
            due.overdue ? 'bg-chip-danger-fg' : 'bg-brand-blue',
            focusRing,
          )}
        >
          ตรวจสอบ →
        </Link>
      </div>
    </article>
  )
}

const historyBadge: Record<HistoryStatus, { label: string; className: string }> = {
  'returned-late': {
    label: 'เกินกำหนด',
    className: 'border-status-warning bg-ring-warning text-status-warning',
  },
  rejected: {
    label: 'ปฏิเสธ',
    className: 'border-chip-danger-fg bg-chip-danger-bg text-chip-danger-fg',
  },
  returned: {
    label: 'คืนแล้ว',
    className: 'border-status-success-alt bg-status-success-tint text-status-success-alt',
  },
  // Not in Figma: neutral, in the same pill style. Cancelled by the borrower only (U-3).
  cancelled: { label: 'ยกเลิก', className: 'border-status-neutral bg-neutral-tint text-text-muted' },
  // Not in Figma: staff-cancelled no-show (U-3), the danger tokens of the no-show page's ไม่มารับ badge (`1:3679`).
  'no-show': {
    label: 'ไม่มารับ',
    className: 'border-status-danger-text bg-status-danger-tint text-status-danger-text',
  },
  // Not in Figma: closed with something สูญหาย / หมด (round E), the brand tokens in the same pill style.
  completed: {
    label: 'เสร็จสิ้น',
    className: 'border-brand-primary bg-brand-tint text-brand-primary',
  },
}

function Fact({ label, value, className }: { label: string; value: string; className?: string }) {
  return (
    <span className={cn('flex min-w-0 flex-col gap-1.5 text-micro', className)}>
      <span className="font-normal text-text-muted">{label}</span>
      <span className="font-medium break-words text-text-card-title">{value}</span>
    </span>
  )
}

/** ประวัติ card (`1:897`): not tappable (D non-blocking decision). */
export function HistoryCard({ item }: { item: RequestListItem }) {
  const badge = historyBadge[item.historyStatus ?? 'returned']
  return (
    <article
      aria-label={`${item.code} ${item.borrower.name}`}
      className={cn(cardBase, 'bg-surface-card-strong px-[18px] pt-[22px] pb-4')}
    >
      <div className="flex items-start gap-2.5">
        <Avatar name={item.borrower.name} tone="brand" />
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="truncate text-body text-text-card-title">{item.borrower.name}</span>
          <span className="text-micro font-medium text-text-card-title">
            รหัสรายการ: {item.code}
          </span>
        </span>
        <span className={cn(pill, 'shrink-0 justify-center border px-3', badge.className)}>
          {badge.label}
        </span>
      </div>
      <span aria-hidden="true" className="mt-3 block h-px w-full bg-border-chip" />
      <div className="mt-3 grid grid-cols-[80px_1fr] gap-x-6 px-1">
        <Fact label="วันที่ยืม" value={formatNumericDate(item.borrowDate)} />
        {item.historyStatus === 'rejected' ? (
          <Fact label="เหตุผล" value={item.reason ?? '-'} />
        ) : (
          // The borrower's expected return date, as in the handover history (U-1). The actual return
          // date belongs to the Return workflow (round E).
          <Fact label="วันที่คืน" value={formatNumericDate(item.returnDate)} />
        )}
      </div>
    </article>
  )
}
