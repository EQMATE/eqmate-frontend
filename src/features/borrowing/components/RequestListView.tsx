import { useRef, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { EmptyState, ErrorState, LoadingState } from '../../../components/common/States'
import Icon from '../../../components/ui/Icon'
import SegmentedTabs from '../../../components/ui/SegmentedTabs'
import { useOnlineStatus } from '../../../hooks/useOnlineStatus'
import { MOCK_NOW, MOCK_TODAY } from '../../../services/mockToday'
import { pickupWindowEnded } from '../../../services/pickupRule'
import { cn } from '../../../utils/cn'
import { useApproveRequest, useRejectRequest, useRequestList } from '../api'
import {
  REQUEST_LIST,
  activeQuickChip,
  applyQuickChip,
  applyRequestFilters,
  clubOptions,
  DEFAULT_REQUEST_FILTERS,
  hasActiveFilters,
  parseRequestFilters,
  parseRequestTab,
  QUICK_CHIPS,
  REQUEST_TABS,
  requestListPath,
  toRequestSearchParams,
  type RequestFilters,
} from '../requestFilters'
import type { RequestListItem } from '../requestList'
import { getReviewVariant } from '../reviewVariant'
import ApproveRequestDialog from './ApproveRequestDialog'
import RejectRequestSheet from './RejectRequestSheet'
import { HistoryCard, LoanCard, PendingRequestCard } from './RequestCards'
import RequestFilterSheet from './RequestFilterSheet'

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary'

/**
 * Request list: รออนุมัติ `1:582`, กำลังยืม `1:740`, ประวัติ `1:868`, search & filter sheet `1:2618`.
 * Tab and filters live in the URL, so back from the review page restores them.
 */
export default function RequestListView() {
  const [params, setParams] = useSearchParams()
  const location = useLocation()
  const online = useOnlineStatus()
  const tab = parseRequestTab(params.get('tab'))
  const filters = parseRequestFilters(params, tab)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [rejecting, setRejecting] = useState<RequestListItem | null>(null)
  const [approving, setApproving] = useState<RequestListItem | null>(null)
  const [announcement, setAnnouncement] = useState('')
  const query = useRequestList()

  const setFilters = (next: RequestFilters) => setParams(toRequestSearchParams(tab, next), { replace: true })
  const tabItems = query.data?.filter((item) => item.bucket === tab) ?? []
  const visible = query.data ? applyRequestFilters(query.data, tab, filters, MOCK_TODAY) : []
  const chips = QUICK_CHIPS[tab]
  const activeChip = activeQuickChip(tab, filters, MOCK_TODAY)
  const from = `${location.pathname}${location.search}`
  const filtered = hasActiveFilters(filters)

  return (
    <div className="mx-auto w-full max-w-[390px]">
      <header className="flex items-center justify-between px-[25px] pt-[calc(env(safe-area-inset-top)+38px)]">
        <h1 className="text-page-title text-text-primary">คำขอยืม</h1>
        <button
          type="button"
          onClick={() => setSheetOpen(true)}
          aria-label="ค้นหาและตัวกรอง"
          aria-haspopup="dialog"
          className={cn(
            'flex size-11 items-center justify-center rounded-full border-2 border-white bg-surface-glass backdrop-blur-glass',
            focusRing,
          )}
        >
          <Icon name="search" className="size-5 text-text-primary opacity-60" />
        </button>
      </header>

      <main className="flex w-full flex-col px-6 pt-[29px] pb-6">
        <SegmentedTabs
          label="สถานะคำขอ"
          value={tab}
          tabs={REQUEST_TABS.map(({ value, label }) => ({ value, label, to: requestListPath(value) }))}
        />

        {chips.length > 0 && (
          <div role="group" aria-label="ตัวกรองด่วน" className="mt-3 flex flex-wrap gap-x-4 gap-y-2 px-2.5">
            {chips.map((chip) => {
              const selected = activeChip === chip.value
              return (
                <button
                  key={chip.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setFilters(applyQuickChip(tab, filters, chip.value, MOCK_TODAY))}
                  className={cn(
                    'hit-area h-[23px] rounded-sm px-3 text-body whitespace-nowrap',
                    selected
                      ? 'border-2 border-quick-chip-selected bg-quick-chip-selected-bg text-quick-chip-selected'
                      : chip.tone === 'danger'
                        ? 'border-2 border-quick-chip-danger-border bg-quick-chip-idle font-medium text-quick-chip-danger-border'
                        : 'bg-quick-chip-idle font-medium text-text-secondary',
                    focusRing,
                  )}
                >
                  {chip.label}
                </button>
              )
            })}
          </div>
        )}

        <p role="status" className="sr-only">
          {announcement}
        </p>

        <div className={cn('flex flex-col gap-[21px] px-[7px]', chips.length > 0 ? 'mt-[37px]' : 'mt-[75px]')}>
          {query.isPending ? (
            <LoadingState count={3} itemClassName="h-[160px] w-full" className="gap-[21px]" />
          ) : query.isError ? (
            <ErrorState onRetry={() => query.refetch()} />
          ) : visible.length === 0 ? (
            filtered ? (
              <EmptyState
                message="ไม่พบรายการที่ตรงกับตัวกรอง"
                action={{ label: 'ล้างตัวกรอง', onClick: () => setFilters(DEFAULT_REQUEST_FILTERS) }}
              />
            ) : (
              <EmptyState message={REQUEST_TABS.find((entry) => entry.value === tab)!.empty} />
            )
          ) : (
            visible.map((item) =>
              tab === 'pending' ? (
                <PendingRequestCard
                  key={item.id}
                  item={item}
                  from={from}
                  onReject={setRejecting}
                  rejectDisabled={!online}
                  onApprove={canApproveInline(item) ? setApproving : undefined}
                />
              ) : tab === 'loans' ? (
                <LoanCard key={item.id} item={item} today={MOCK_TODAY} />
              ) : (
                <HistoryCard key={item.id} item={item} />
              ),
            )
          )}
        </div>
      </main>

      <RequestFilterSheet
        open={sheetOpen}
        tab={tab}
        value={filters}
        clubs={clubOptions(tabItems)}
        onClose={() => setSheetOpen(false)}
        onApply={(next) => {
          setFilters(next)
          setSheetOpen(false)
        }}
      />
      {approving?.request && (
        <InlineApprove key={approving.id} item={approving} from={from} online={online} onClose={() => setApproving(null)} />
      )}
      {rejecting?.request && (
        <InlineReject
          key={rejecting.id}
          item={rejecting}
          online={online}
          onClose={() => setRejecting(null)}
          onRejected={() => {
            setAnnouncement(`ปฏิเสธคำขอ ${rejecting.code} แล้ว`)
            setRejecting(null)
          }}
        />
      )}
    </div>
  )
}

type InlineRejectProps = {
  item: RequestListItem
  online: boolean
  onClose: () => void
  onRejected: () => void
}

/** The review page's reject sheet, opened from a card (D-Q2). Keyed by request, so its mutation is per request. */
function InlineReject({ item, online, onClose, onRejected }: InlineRejectProps) {
  const reject = useRejectRequest(item.id)
  const [first] = item.items
  return (
    <>
      <RejectRequestSheet
        open
        onClose={onClose}
        summary={`#${item.code} · ${item.borrower.name}${first ? ` · ${first.name} ×${first.quantity}` : ''}`}
        submitting={reject.isPending}
        error={
          !online
            ? 'ออฟไลน์อยู่ — ต้องเชื่อมต่ออินเทอร์เน็ตเพื่ออนุมัติหรือปฏิเสธ'
            : reject.isError
              ? reject.error.message
              : null
        }
        disabled={!online}
        onSubmit={(payload) => reject.mutate(payload, { onSuccess: onRejected })}
      />
    </>
  )
}

/**
 * One-tap approve only when every line is fully available in live stock (D-Q2, round E) and the pickup
 * window has not ended (E2b-Q7); otherwise อนุมัติ opens the review page, which says why.
 */
function canApproveInline(item: RequestListItem): boolean {
  const { request } = item
  return (
    request?.status === 'pending' &&
    !pickupWindowEnded(request.borrowDate, MOCK_NOW) &&
    getReviewVariant(request.items) === 'all-available'
  )
}

type InlineApproveProps = {
  item: RequestListItem
  /** The list URL (tab + filters), handed on so "กลับคิวคำขอ" restores it. */
  from: string
  online: boolean
  onClose: () => void
}

/**
 * Confirm, then approve every requested quantity through the workflow service (E1); success opens the
 * Approved screen. A blocked approval (stock changed meanwhile) shows the service message and writes
 * nothing. Keyed by request, so its mutation is per request; a second tap while it runs is ignored.
 */
function InlineApprove({ item, from, online, onClose }: InlineApproveProps) {
  const navigate = useNavigate()
  const approve = useApproveRequest(item.id)
  const sent = useRef(false)
  const request = item.request!
  const confirm = () => {
    if (sent.current || !online) return
    sent.current = true
    const quantities = Object.fromEntries(request.items.map((line) => [line.id, line.requestedQuantity]))
    approve.mutate(
      { quantities },
      {
        onSuccess: () => navigate(`${REQUEST_LIST}/${item.id}/approved`, { state: { from } }),
        onSettled: () => {
          sent.current = false
        },
      },
    )
  }
  return (
    <ApproveRequestDialog
      open
      summary={`#${item.code} · ${item.borrower.name}`}
      items={request.items.map((line) => ({ name: line.name, quantity: line.requestedQuantity }))}
      onClose={() => {
        if (!approve.isPending) onClose()
      }}
      onConfirm={confirm}
      submitting={approve.isPending}
      error={
        !online
          ? 'ออฟไลน์อยู่ — ต้องเชื่อมต่ออินเทอร์เน็ตเพื่ออนุมัติหรือปฏิเสธ'
          : approve.isError
            ? approve.error.message
            : null
      }
      disabled={!online || approve.isPending}
    />
  )
}
