import StatusBadge from '../../../components/member/StatusBadge'
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import BackHeader from '../../../components/common/BackHeader'
import LeaveGuard from '../../../components/common/LeaveGuard'
import { EmptyState, ErrorState, LoadingState } from '../../../components/common/States'
import Badge, { type BadgeTone } from '../../../components/ui/Badge'
import Button from '../../../components/ui/Button'
import { cardClass } from '../../../components/ui/card'
import Icon from '../../../components/ui/Icon'
import { useOnlineStatus } from '../../../hooks/useOnlineStatus'
import { MOCK_NOW } from '../../../services/mockToday'
import {
  APPROVAL_WINDOW_ENDED,
  AUTO_RELEASE_TEXT,
  pickupWindowEnded,
} from '../../../services/pickupRule'
import { useApproveRequest, useBorrowRequest, useRejectRequest } from '../api'
import { approvalTotals, initialApprovals, maxApprovable } from '../approval'
import { REQUEST_LIST } from '../requestFilters'
import { getReviewVariant } from '../reviewVariant'
import { specialApprovalEnabled } from '../special-approval'
import type { BorrowRequest, BorrowRequestStatus } from '../types'
import ApprovalSummaryCard from './ApprovalSummaryCard'
import RejectRequestSheet from './RejectRequestSheet'
import { BorrowerCard, PolicyCard } from './RequestInfoCards'
import ReviewItemCard from './ReviewItemCard'

const statusBadge: Record<BorrowRequestStatus, { label: string; tone: BadgeTone }> = {
  pending: { label: 'รออนุมัติ', tone: 'brand' },
  approved: { label: 'อนุมัติแล้ว', tone: 'success' },
  rejected: { label: 'ปฏิเสธแล้ว', tone: 'danger' },
  cancelled: { label: 'ยกเลิกแล้ว', tone: 'neutral' },
}

/** A no-show cancelled by staff reads ไม่มารับ (U-3), with the no-show page's danger tone (`1:3679`). */
const NO_SHOW_BADGE: { label: string; tone: BadgeTone } = { label: 'ไม่มารับ', tone: 'danger' }

const decidedText: Record<Exclude<BorrowRequestStatus, 'pending'>, string> = {
  approved: 'คำขอนี้อนุมัติแล้ว',
  rejected: 'คำขอนี้ถูกปฏิเสธแล้ว',
  cancelled: 'คำขอนี้ถูกยกเลิกแล้ว',
}

/**
 * Review request: "Check & Approve" (`1:2327`) or "All Available" (`1:2813`), chosen with
 * getReviewVariant(); reject sheet `1:2495`.
 */
export default function ReviewRequestView({ id }: { id: string }) {
  const navigate = useNavigate()
  const query = useBorrowRequest(id)
  const request = query.data

  return (
    <>
      <BackHeader
        title="ตรวจคำขอ"
        fallback={REQUEST_LIST}
        subtitle={request && `#${request.code} · ยื่นเมื่อ ${request.submittedLabel}`}
      />
      <main className="page-box flex flex-col gap-3.5 pt-4 pb-6">
        {query.isPending ? (
          <LoadingState count={3} itemClassName="h-[160px] w-full" className="gap-3.5" />
        ) : query.isError ? (
          <ErrorState onRetry={() => query.refetch()} />
        ) : request ? (
          <ReviewContent request={request} />
        ) : (
          <EmptyState
            message="ไม่พบคำขอนี้"
            action={{ label: 'กลับไปหน้าคำขอ', onClick: () => navigate(REQUEST_LIST) }}
          />
        )}
      </main>
    </>
  )
}

function ReviewContent({ request }: { request: BorrowRequest }) {
  const navigate = useNavigate()
  const location = useLocation()
  // The request list passes its URL (tab + filters), so leaving after a reject restores it.
  const listPath = (location.state as { from?: string } | null)?.from ?? REQUEST_LIST
  const online = useOnlineStatus()
  // Kept as first shown: live stock may change the defaults while the page is open.
  const [initialQuantities] = useState(() => request.approvedQuantities ?? initialApprovals(request.items))
  const [quantities, setQuantities] = useState(initialQuantities)
  const [rejectOpen, setRejectOpen] = useState(false)
  const approve = useApproveRequest(request.id)
  const reject = useRejectRequest(request.id)

  const allAvailable = getReviewVariant(request.items) === 'all-available'
  const totals = approvalTotals(request.items, quantities)
  const pending = request.status === 'pending'
  // E2b-Q7: the service blocks the write too; rejecting stays possible.
  const windowEnded = pending && pickupWindowEnded(request.borrowDate, MOCK_NOW)
  const status =
    request.status === 'cancelled' && request.cancelReason === 'no-show'
      ? NO_SHOW_BADGE
      : statusBadge[request.status]
  const busy = approve.isPending || reject.isPending
  const [firstItem] = request.items
  const changed = request.items.some((item) => quantities[item.id] !== initialQuantities[item.id])

  return (
    <>
      <LeaveGuard when={pending && changed && !busy} />
      <ul aria-label="ประเภทคำขอ" className="flex flex-wrap gap-1.5">
        <li>
          <Badge tone={request.scope === 'cross-club' ? 'warning' : 'success'}>
            {request.scope === 'cross-club' ? 'Cross-club' : 'ในชมรม'}
          </Badge>
        </li>
        <li>
          <StatusBadge label={status.label} />
        </li>
        {request.urgent && (
          <li>
            <Badge tone="danger">ด่วน</Badge>
          </li>
        )}
      </ul>

      <BorrowerCard request={request} />

      <h2 className="text-caption font-bold text-text-label">
        {specialApprovalEnabled ? 'สิทธิ์และผู้รับรองที่เกี่ยวข้อง' : 'สิทธิ์การยืม'}
      </h2>
      <PolicyCard request={request} />

      <h2 className="text-caption font-bold text-text-label">ตรวจจำนวนว่างก่อนอนุมัติ</h2>
      {allAvailable && (
        <div className="flex w-full items-center gap-2.5 rounded-stat border border-status-success bg-status-success-tint px-3.5 py-3">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-status-success">
            <Icon name="check" className="size-[18px] text-text-on-brand" />
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <p className="text-card-title text-status-success-deep">อุปกรณ์ว่างพอทุกรายการ</p>
            <p className="text-meta font-medium text-text-card-title">
              ช่วง {request.periodLabel} · ให้ยืมครบตามที่ขอได้{' '}
              {request.items.reduce((sum, item) => sum + maxApprovable(item), 0)}/{totals.requested}{' '}
              ชิ้น
            </p>
          </div>
        </div>
      )}

      {request.items.map((item) => (
        <ReviewItemCard
          key={item.id}
          item={item}
          approved={quantities[item.id] ?? 0}
          onApprovedChange={(value) =>
            setQuantities((current) => ({ ...current, [item.id]: value }))
          }
          periodLabel={request.periodLabel}
          allAvailable={allAvailable}
          readOnly={!pending}
        />
      ))}

      <ApprovalSummaryCard totals={totals} />

      {pending ? (
        <>
          {windowEnded && (
            <p role="status" className="text-meta text-status-danger-text">
              {APPROVAL_WINDOW_ENDED}
            </p>
          )}
          {approve.isError && !windowEnded && (
            <p role="alert" className="text-meta text-status-danger-text">
              {approve.error.message}
            </p>
          )}
          {!online && (
            <p className="text-meta text-status-danger-text">
              ออฟไลน์อยู่ — ต้องเชื่อมต่ออินเทอร์เน็ตเพื่ออนุมัติหรือปฏิเสธ
            </p>
          )}
          <div className="flex w-full gap-2.5">
            <Button
              variant={allAvailable ? 'danger-outline' : 'danger'}
              className="flex-1"
              aria-haspopup="dialog"
              disabled={!online || busy}
              onClick={() => setRejectOpen(true)}
              icon={<Icon name="x" className="size-3.5" />}
            >
              ปฏิเสธ
            </Button>
            <Button
              variant="success"
              className="flex-1"
              disabled={!online || windowEnded || totals.approved === 0 || reject.isPending}
              loading={approve.isPending}
              onClick={() =>
                approve.mutate(
                  { quantities },
                  // Replace: back from Approved returns to the list, not to a decided review page.
                  {
                    onSuccess: () =>
                      navigate(`/staff/requests/${request.id}/approved`, {
                        replace: true,
                        state: { from: listPath },
                      }),
                  },
                )
              }
              icon={<Icon name="check" className="size-3.5" />}
            >
              {totals.full ? 'อนุมัติทั้งหมด' : 'อนุมัติบางส่วน'}
            </Button>
          </div>
        </>
      ) : (
        <p
          role="status"
          className={cardClass('glass', 'px-5 py-4 text-center text-body text-text-muted')}
        >
          {request.autoReleased
            ? AUTO_RELEASE_TEXT
            : request.status !== 'pending' && decidedText[request.status]}
        </p>
      )}

      <RejectRequestSheet
        open={rejectOpen}
        onClose={() => {
          setRejectOpen(false)
          reject.reset()
        }}
        summary={`#${request.code} · ${request.borrower.name}${firstItem ? ` · ${firstItem.name} ×${firstItem.requestedQuantity}` : ''}`}
        submitting={reject.isPending}
        error={reject.isError ? reject.error.message : null}
        disabled={!online}
        onSubmit={(payload) => reject.mutate(payload, { onSuccess: () => navigate(listPath) })}
      />
    </>
  )
}
