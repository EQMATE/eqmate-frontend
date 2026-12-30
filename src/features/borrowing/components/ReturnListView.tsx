import StatusBadge from '../../../components/member/StatusBadge'
import { statusPresentation } from '../status-labels'
import { Link, useSearchParams } from 'react-router-dom'
import { EmptyState, ErrorState, LoadingState } from '../../../components/common/States'
import PageTitle from '../../../components/common/PageTitle'
import Avatar from '../../../components/ui/Avatar'
import Badge, { type BadgeTone } from '../../../components/ui/Badge'
import QuickChips from '../../../components/ui/QuickChips'
import SearchBar from '../../../components/ui/SearchBar'
import SegmentedTabs from '../../../components/ui/SegmentedTabs'
import { useDebouncedSync } from '../../../hooks/useDebouncedSync'
import { MOCK_TODAY } from '../../../services/mockToday'
import { cn } from '../../../utils/cn'
import { formatNumericDate } from '../../../utils/date'
import { useRequestList } from '../api'
import { applyRequestFilters, DEFAULT_REQUEST_FILTERS } from '../requestFilters'
import { daysPastDue, dueLabel, type RequestListItem } from '../requestList'
import {
  parseReturnStatus,
  RETURN_CHIPS,
  returnDetailPath,
  returnDonePath,
  RETURNS_LIST,
} from '../returns'

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary'
/** Status pill (`1:2019`, `1:2041`): 18 px, 11/600, 1 px border. */
const pill =
  'inline-flex h-[18px] shrink-0 items-center rounded-pill border px-3 text-meta whitespace-nowrap'

type ReturnTab = 'open' | 'history'

const TABS: Array<{
  value: ReturnTab
  label: string
  to: string
  subtitle: string
  empty: string
}> = [
  // PROPOSAL (new UI text): the empty message of ค้างคืน.
  {
    value: 'open',
    label: 'ค้างคืน',
    to: RETURNS_LIST,
    subtitle: 'รายการอุปกรณ์ที่รอส่งคืน',
    empty: 'ไม่มีรายการรอคืน',
  },
  {
    value: 'history',
    label: 'ประวัติคืน',
    to: `${RETURNS_LIST}?tab=history`,
    subtitle: 'รายการอุปกรณ์ที่คืนแล้ว',
    empty: 'ยังไม่มีประวัติการคืน',
  },
]

/** Actual return date (and last visit time), for newest-first order. */
function returnedAt({ handover }: RequestListItem): string {
  return `${handover?.returned?.date ?? ''}T${handover?.returns?.at(-1)?.time ?? ''}`
}

/**
 * Return list (`1:1973`), two tabs (E3-Q2). ค้างคืน: every active loan (handed over, not fully returned,
 * incl. partial and overdue), nearest due date first. ประวัติคืน: fully returned loans only, newest return
 * first. Both read the same records as the request list, so they always agree (AC-E4). Tab, search and
 * the ค้างคืน chips live in the URL (`?tab=history`, `?q=`, `?status=`, R3-AC7). The search matches name,
 * student ID, codes and item names (R3-AC8). The return point is edited from the Dashboard only (R3-O1).
 * The search box's filter icon has no designed sheet, so it is not shown.
 */
export default function ReturnListView() {
  const [params, setParams] = useSearchParams()
  const tab = TABS.find((entry) => entry.value === params.get('tab')) ?? TABS[0]
  // Functional updates, so a pending debounced search is never overwritten.
  const setParam = (key: string, value: string | null) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        if (value) next.set(key, value)
        else next.delete(key)
        return next
      },
      { replace: true },
    )
  const [search, setSearch] = useDebouncedSync(params.get('q') ?? '', (value) =>
    setParam('q', value),
  )
  const status = tab.value === 'open' ? parseReturnStatus(params.get('status')) : null
  const query = useRequestList()
  // ค้างคืน is the whole tab (R3-O2); only เลยกำหนด narrows it, with the request list's 'overdue' rule.
  const filters = {
    ...DEFAULT_REQUEST_FILTERS,
    q: search,
    status: status === 'overdue' ? 'overdue' : null,
  }
  const visible = !query.data
    ? []
    : tab.value === 'open'
      ? applyRequestFilters(query.data, 'loans', filters, MOCK_TODAY)
      : applyRequestFilters(query.data, 'history', filters, MOCK_TODAY)
          .filter((item) => item.handover?.status === 'returned')
          .sort((a, b) => returnedAt(b).localeCompare(returnedAt(a)))

  return (
    <div>
      <PageTitle title="รายการคืน" subtitle={tab.subtitle} />
      <main className="page-box flex flex-col items-center gap-4 pt-4 pb-6">
        <SegmentedTabs
          label="สถานะการคืน"
          value={tab.value}
          tabs={TABS.map(({ value, label, to }) => ({ value, label, to }))}
        />
        <SearchBar value={search} onChange={setSearch} label="ค้นหารายการคืน" />
        {tab.value === 'open' && (
          <QuickChips
            chips={RETURN_CHIPS}
            value={status ?? 'all'}
            onSelect={(next) => setParam('status', next === 'all' ? null : next)}
            label="กรองรายการค้างคืน"
            className="self-stretch"
          />
        )}
        {query.data && (
          <p className="self-start text-caption font-medium text-text-label">
            แสดงทั้งหมด <strong className="font-bold">{visible.length}</strong> รายการ
          </p>
        )}
        {query.isPending ? (
          <LoadingState count={3} itemClassName="h-[135px] w-full" className="w-full gap-4" />
        ) : query.isError ? (
          <ErrorState onRetry={() => query.refetch()} />
        ) : visible.length === 0 ? (
          search.trim() ? (
            <EmptyState
              message="ไม่พบรายการที่ค้นหา"
              action={{ label: 'ล้างการค้นหา', onClick: () => setSearch('') }}
            />
          ) : status === 'overdue' ? (
            // PROPOSAL (new UI text): the empty message of the เลยกำหนด chip.
            <EmptyState message="ไม่มีรายการเลยกำหนด" />
          ) : (
            <EmptyState message={tab.empty} />
          )
        ) : (
          <ul
            aria-label={tab.value === 'open' ? 'รายการรอคืน' : 'ประวัติคืน'}
            className="flex w-full flex-col gap-4"
          >
            {visible.map((item) => (
              <li key={item.id}>
                {tab.value === 'open' ? <ReturnCard item={item} /> : <ReturnedCard item={item} />}
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  )
}

/** Same words as the done screen and the request ประวัติ badge. */
function returnedBadge(status: RequestListItem['historyStatus']): {
  label: string
  tone: BadgeTone
} {
  if (status === 'completed') return { label: 'เสร็จสิ้น', tone: 'brand' }
  return status === 'returned-late'
    ? { label: 'เกินกำหนด', tone: 'warning' }
    : { label: 'คืนแล้ว', tone: 'success' }
}

/** PROPOSAL (no Figma frame): closed loan in the loan card's layout; opens the done screen. */
function ReturnedCard({ item }: { item: RequestListItem }) {
  const badge = returnedBadge(item.historyStatus)
  const returned = item.handover?.returned
  const [first, ...rest] = item.items
  return (
    <Link
      to={returnDonePath(item.id)}
      aria-label={`ดูรายละเอียด ${item.code} ของ${item.borrower.name}`}
      className={cn(
        'flex w-full flex-col rounded-lg border-2 border-border-loan-card bg-surface-card-strong px-4 pt-[9px] pb-[11px] shadow-neu-card',
        focusRing,
      )}
    >
      <span className="flex items-start gap-2.5">
        <Avatar name={item.borrower.name} tone="brand" />
        <span className="mt-[3px] flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="truncate text-body text-text-card-title">{item.borrower.name}</span>
          <span className="text-meta font-normal break-words text-text-muted">
            {item.borrower.studentId} · {item.borrower.clubName}
          </span>
        </span>
        {statusPresentation(badge.label) ? <StatusBadge label={badge.label} /> : <Badge tone={badge.tone}>{badge.label}</Badge>}
      </span>
      {first && (
        <span className="mt-[11px] flex items-center justify-between gap-2 text-card-title">
          <span className="min-w-0 truncate font-medium text-text-card-title">{first.name}</span>
          <span className="shrink-0 font-bold text-brand-primary">×{first.quantity}</span>
        </span>
      )}
      {rest.length > 0 && (
        <span className="mt-1 text-meta text-text-card-more">+{rest.length} รายการเพิ่มเติม</span>
      )}
      <span className="mt-2 flex items-end justify-between gap-2">
        <span className="min-w-0 text-micro text-text-date-soft">
          #{item.code}
          {returned && ` · คืนเมื่อ ${formatNumericDate(returned.date)}`}
        </span>
        <span aria-hidden="true" className="shrink-0 text-caption text-brand-primary">
          รายละเอียด →
        </span>
      </span>
    </Link>
  )
}

/**
 * Loan card (`1:2000` overdue, `1:2022` waiting): the whole card opens the return detail. The pill reads
 * เลยกำหนด when overdue (D-Q5, label only, E-Q4), else รอคืน; the due line says ครบกำหนดวันนี้ / เหลือ N วัน
 * / เลยกำหนด N วัน. After a
 * partial return the items show what is still out and "ค้างคืน n/m ชิ้น".
 */
function ReturnCard({ item }: { item: RequestListItem }) {
  const overdue = daysPastDue(item, MOCK_TODAY) > 0
  const due = dueLabel(item, MOCK_TODAY)
  const [first, ...rest] = item.items
  return (
    <Link
      to={returnDetailPath(item.id)}
      aria-label={`ตรวจสอบ ${item.code} ของ${item.borrower.name}`}
      className={cn(
        'flex w-full flex-col rounded-lg border-2 px-4 pt-[9px] pb-[11px] shadow-neu-card',
        overdue
          ? 'border-overdue-card-border bg-overdue-card'
          : 'border-border-loan-card bg-surface-card-strong',
        focusRing,
      )}
    >
      <span className="flex items-start gap-2.5">
        <Avatar name={item.borrower.name} tone="brand" />
        <span className="mt-[3px] flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="truncate text-body text-text-card-title">{item.borrower.name}</span>
          <span className="text-meta font-normal break-words text-text-muted">
            {item.borrower.studentId} · {item.borrower.clubName}
          </span>
        </span>
        <span
          className={cn(
            pill,
            'mt-px',
            overdue
              ? 'border-chip-danger-fg bg-chip-danger-bg text-chip-danger-fg'
              : 'border-status-warning bg-ring-warning text-status-warning',
          )}
        >
          {overdue ? 'เลยกำหนด' : 'รอคืน'}
        </span>
      </span>
      {first && (
        <span className="mt-[11px] flex items-center justify-between gap-2 text-card-title">
          <span className="min-w-0 truncate font-medium text-text-card-title">{first.name}</span>
          <span className="shrink-0 font-bold text-brand-primary">×{first.quantity}</span>
        </span>
      )}
      {rest.length > 0 && (
        <span className="mt-1 text-meta text-text-card-more">+{rest.length} รายการเพิ่มเติม</span>
      )}
      {item.borrowedTotal !== undefined && (
        // PROPOSAL (new UI text): the remainder after a partial return.
        <span className="mt-1 text-micro font-semibold text-brand-primary">
          ค้างคืน {item.totalQuantity}/{item.borrowedTotal} ชิ้น
        </span>
      )}
      <span className="mt-2 flex items-end justify-between gap-2">
        {/* PROPOSAL: the due date line (not in `1:1973`), the request-list wording. */}
        <span
          className={cn(
            'min-w-0 text-micro',
            overdue ? 'text-chip-danger-fg' : 'text-text-date-soft',
          )}
        >
          ครบกำหนด {formatNumericDate(item.returnDate)} · {due.text}
        </span>
        <span
          aria-hidden="true"
          className={cn(
            'flex h-7 w-[88px] shrink-0 items-center justify-center rounded-pill text-body text-text-on-brand',
            overdue ? 'bg-chip-danger-fg' : 'bg-brand-blue',
          )}
        >
          ตรวจสอบ →
        </span>
      </span>
    </Link>
  )
}
