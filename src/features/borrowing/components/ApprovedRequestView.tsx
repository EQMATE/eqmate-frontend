import { useLocation, useNavigate } from 'react-router-dom'
import BackHeader from '../../../components/common/BackHeader'
import { EmptyState, ErrorState, LoadingState } from '../../../components/common/States'
import Badge, { type BadgeTone } from '../../../components/ui/Badge'
import Button from '../../../components/ui/Button'
import { cardClass } from '../../../components/ui/card'
import Icon from '../../../components/ui/Icon'
import { AUTO_RELEASE_TEXT, PICKUP_NOTICE, PICKUP_WINDOW_LABEL } from '../../../services/pickupRule'
import { cn } from '../../../utils/cn'
import { formatNumericDate, formatNumericDateTime } from '../../../utils/date'
import { useBorrowRequest } from '../api'
import {
  approvalLineTag,
  approvedScreenState,
  isFullApproval,
  stockSegments,
  type ApprovalLineTag,
  type StockSegmentKind,
} from '../approval'
import { handoverListPath } from '../handover'
import { REQUEST_LIST } from '../requestFilters'
import type { ApprovalRecord, ApprovalSnapshotLine, BorrowRequest } from '../types'

const lineTag: Record<ApprovalLineTag, { label: string; tone: BadgeTone }> = {
  full: { label: 'ครบ', tone: 'success' },
  partial: { label: 'บางส่วน', tone: 'warning' },
  // PROPOSAL (new UI text): a line approved with 0 pieces (not in Figma).
  none: { label: 'ไม่อนุมัติ', tone: 'danger' },
}

const segmentStyle: Record<StockSegmentKind, { label: string; className: string }> = {
  this: { label: 'คำขอนี้', className: 'bg-brand-primary' },
  other: { label: 'คำขออื่นจองไว้', className: 'bg-status-warning-deep' },
  borrowed: { label: 'ถูกยืมอยู่', className: 'bg-stock-borrowed' },
  damaged: { label: 'ชำรุด', className: 'bg-status-danger-text' },
  available: { label: 'ว่าง', className: 'bg-status-success' },
}

/** Approximate bar width at 360 px; a segment narrower than its number hides it (the legend keeps the value). */
const BAR_WIDTH = 280

/**
 * Approved (`1:2992` partial / `1:3222` full): what was approved and the stock after approval, all read
 * from the snapshot stored at approval (`request.approval`, AC-E1), so a revisit never recomputes it.
 */
export default function ApprovedRequestView({ id }: { id: string }) {
  const navigate = useNavigate()
  const query = useBorrowRequest(id)
  const request = query.data
  const state = approvedScreenState(request)

  return (
    <>
      <BackHeader
        title="อนุมัติแล้ว"
        fallback={REQUEST_LIST}
        subtitle={
          request && `#${request.code} · ${request.borrower.name} · ${request.borrower.clubName}`
        }
      />
      <main className="page-box flex flex-col gap-3.5 pt-4 pb-6">
        {query.isPending ? (
          <LoadingState count={3} itemClassName="h-[160px] w-full" className="gap-3.5" />
        ) : query.isError ? (
          <ErrorState onRetry={() => query.refetch()} />
        ) : state === 'ok' ? (
          <ApprovedContent request={request!} record={request!.approval!} />
        ) : state === 'not-found' ? (
          <EmptyState
            message="ไม่พบคำขอนี้"
            action={{ label: 'กลับไปหน้าคำขอ', onClick: () => navigate(REQUEST_LIST) }}
          />
        ) : state === 'not-approved' ? (
          // PROPOSAL (new UI text): the request is pending, rejected or cancelled.
          <EmptyState
            message={
              request!.autoReleased
                ? AUTO_RELEASE_TEXT
                : request!.status === 'pending'
                  ? 'คำขอนี้ยังไม่ได้อนุมัติ'
                  : 'คำขอนี้ไม่ได้อยู่ในสถานะอนุมัติ'
            }
            action={{ label: 'ดูรายละเอียดคำขอ', onClick: () => navigate(`${REQUEST_LIST}/${id}`) }}
          />
        ) : (
          // PROPOSAL (new UI text): seeded approvals (req-1..3) were made before snapshots were stored.
          <EmptyState
            message="ไม่มีสรุปยอดคลังของการอนุมัตินี้"
            action={{ label: 'ไปหน้ารอส่งมอบ', onClick: () => navigate(handoverListPath('waiting')) }}
          />
        )}
      </main>
    </>
  )
}

function ApprovedContent({ request, record }: { request: BorrowRequest; record: ApprovalRecord }) {
  const location = useLocation()
  // The request list hands its URL (tab + filters) through the review page; otherwise the default tab รออนุมัติ.
  const listPath = (location.state as { from?: string } | null)?.from ?? REQUEST_LIST
  const reserved = record.lines.filter((line) => line.approved > 0)

  return (
    <>
      <section
        aria-labelledby="approved-title"
        className={cardClass('frosted', 'flex flex-col items-center gap-2 p-[18px]')}
      >
        <span className="flex size-16 items-center justify-center rounded-full bg-status-success">
          <Icon name="check32" className="size-8 text-text-on-brand" />
        </span>
        <h2 id="approved-title" className="text-headline text-text-primary">
          {isFullApproval(record) ? 'อนุมัติสำเร็จ' : 'อนุมัติบางส่วนสำเร็จ'}
        </h2>
        <p className="text-center text-meta font-normal text-text-muted">
          อนุมัติโดย {record.approvedByName} · {formatNumericDateTime(record.approvedAt)}
        </p>
        <p className="flex items-center gap-1.5" aria-label="สถานะ Pending เป็น Approved">
          <Badge tone="neutral">Pending</Badge>
          <Icon name="arrowRight" className="size-3.5 text-text-muted" />
          <Badge tone="success">Approved</Badge>
        </p>
      </section>

      <h2 className="text-caption font-bold text-text-label">รายการที่อนุมัติ</h2>
      <ul className={cardClass('frosted', 'flex flex-col gap-2.5 p-3.5')}>
        {record.lines.map((line, index) => {
          const tag = lineTag[approvalLineTag(line)]
          return (
            <li key={line.id} className="flex flex-col gap-2.5">
              {index > 0 && <span aria-hidden="true" className="h-px w-full bg-border-chip" />}
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 flex-col gap-0.5">
                  <p className="truncate text-card-title font-semibold text-text-card-title">
                    {line.name}
                  </p>
                  <p className="text-meta font-normal text-text-muted">
                    ขอ {line.requested} · อนุมัติ {line.approved}
                  </p>
                </div>
                <Badge tone={tag.tone}>{tag.label}</Badge>
              </div>
            </li>
          )
        })}
      </ul>

      <h2 className="text-caption font-bold text-text-label">ยอดในคลังหลังอนุมัติ</h2>
      <aside className="flex w-full items-start gap-2.5 rounded-md bg-brand-tint px-3 py-2.5">
        <Icon name="info16" className="size-4 text-brand-primary" />
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="text-caption font-bold text-brand-primary">“สำรอง” คืออะไร?</p>
          <p className="text-meta font-normal text-text-card-title">
            กันอุปกรณ์ไว้ให้คำขอนี้แล้ว แต่ยังไม่ได้ส่งมอบ คนอื่นจะยืมจำนวนนี้ไม่ได้ และจะเปลี่ยนเป็น “ถูกยืม” เมื่อส่งมอบ
          </p>
        </div>
      </aside>

      {reserved.map((line) => (
        <StockAfterCard key={line.id} line={line} periodLabel={request.periodLabel} />
      ))}

      <section className="flex w-full flex-col gap-1.5 rounded-lg bg-pickup-notice p-3 shadow-neu-card">
        <p className="flex items-center gap-2 text-caption text-text-card-title">
          <Icon name="clock16" className="size-4 text-status-warning-deep" />
          กำหนดมารับ {formatNumericDate(request.borrowDate)} · {PICKUP_WINDOW_LABEL}
        </p>
        <p className="text-meta font-normal text-text-muted">{PICKUP_NOTICE}</p>
      </section>

      <div className="flex w-full gap-2.5">
        <Button to={listPath} variant="outline" className="min-h-11 flex-1">
          กลับคิวคำขอ
        </Button>
        <Button to={handoverListPath('waiting')} variant="primary" className="min-h-11 flex-1">
          ไปหน้ารอส่งมอบ
        </Button>
      </div>
    </>
  )
}

/** One reserved line (`1:3039`): header, stacked bar + legend, before/after table, footer, sold-out warning. */
function StockAfterCard({
  line,
  periodLabel,
}: {
  line: ApprovalSnapshotLine
  periodLabel: string
}) {
  const segments = stockSegments(line)
  const barTotal = segments.reduce((sum, segment) => sum + segment.count, 0)
  const rows = [
    {
      label: 'ว่างให้ยืม',
      before: line.before.available,
      after: line.after.available,
      tone: 'available' as const,
    },
    {
      label: 'จองไว้ (รวมคำขอนี้)',
      before: line.before.reserved,
      after: line.after.reserved,
      tone: 'reserved' as const,
    },
    { label: 'ถูกยืมอยู่', before: line.borrowed, after: line.borrowed, tone: null },
    { label: 'ชำรุด', before: line.damaged, after: line.damaged, tone: null },
  ]

  return (
    <article
      aria-label={`ยอดในคลังหลังอนุมัติ ${line.name}`}
      className={cardClass('frosted', 'flex flex-col gap-2.5 p-3.5')}
    >
      <header className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h3 className="truncate text-card-title font-semibold text-text-card-title">
            {line.name}
          </h3>
          <p className="text-micro font-normal text-text-muted">ทั้งหมด {line.total} ชิ้นในคลัง</p>
        </div>
        <span className="inline-flex shrink-0 items-center rounded-pill bg-brand-primary px-[9px] py-[3px] text-micro leading-3 whitespace-nowrap text-text-on-brand">
          กันไว้ให้คำขอนี้ {line.approved}
        </span>
      </header>

      <p className="text-micro font-bold text-text-muted">สัดส่วนในคลังหลังอนุมัติ</p>
      <div aria-hidden="true" className="flex h-6 w-full gap-0.5 overflow-hidden rounded-[8px]">
        {segments
          .filter((segment) => segment.count > 0)
          .map((segment) => {
            const fits =
              (segment.count / barTotal) * BAR_WIDTH >= String(segment.count).length * 7 + 4
            return (
              <span
                key={segment.kind}
                data-segment={segment.kind}
                style={{ flexGrow: segment.count, flexBasis: 0 }}
                className={cn(
                  'flex min-w-1 items-center justify-center overflow-hidden text-meta font-bold text-text-on-brand',
                  segmentStyle[segment.kind].className,
                )}
              >
                {fits && segment.count}
              </span>
            )
          })}
      </div>
      <ul className="flex flex-wrap gap-x-3 gap-y-1.5">
        {segments.map((segment) => (
          <li key={segment.kind} className="flex items-center gap-1">
            <span
              aria-hidden="true"
              className={cn('size-2.5 rounded-[3px]', segmentStyle[segment.kind].className)}
            />
            <span
              className={cn(
                'text-micro whitespace-nowrap',
                segment.kind === 'this'
                  ? 'font-bold text-brand-primary'
                  : 'font-medium text-text-muted',
              )}
            >
              {segmentStyle[segment.kind].label} {segment.count}
            </span>
          </li>
        ))}
      </ul>

      <span aria-hidden="true" className="h-px w-full bg-border-chip" />
      <table className="w-full border-separate border-spacing-y-0.5 rounded-sm bg-white/60 px-1 py-1.5">
        <thead>
          <tr>
            <th
              scope="col"
              className="px-1.5 py-[3px] text-left text-micro font-bold text-text-muted"
            >
              สถานะ
            </th>
            <th scope="col" className="w-11 text-meta font-bold text-text-muted">
              ก่อน
            </th>
            <th scope="col" className="w-11 text-meta font-bold text-text-muted">
              หลัง
            </th>
            <th scope="col" className="w-[58px] pr-1.5 text-meta font-bold text-text-muted">
              เปลี่ยน
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const delta = row.after - row.before
            const shaded = row.tone !== null
            const cell = cn('h-7 text-center text-meta', shaded && 'bg-surface-stat')
            return (
              <tr key={row.label}>
                <th
                  scope="row"
                  className={cn(
                    cell,
                    'rounded-l-[8px] px-1.5 text-left font-medium text-text-card-title',
                  )}
                >
                  {row.label}
                </th>
                <td className={cn(cell, 'font-medium text-text-muted')}>{row.before}</td>
                <td
                  className={cn(
                    cell,
                    'font-bold',
                    row.tone === 'available'
                      ? 'text-status-success-deep'
                      : row.tone === 'reserved'
                        ? 'text-status-warning-deep'
                        : 'text-text-card-title',
                  )}
                >
                  {row.after}
                </td>
                <td className={cn(cell, 'rounded-r-[8px] pr-1.5 font-bold')}>
                  {delta === 0 ? (
                    <span className="text-text-muted">–</span>
                  ) : (
                    <span
                      className={cn(
                        'mx-auto flex h-[22px] w-[52px] items-center justify-center rounded-[6px]',
                        row.tone === 'available'
                          ? 'bg-status-success-tint text-status-success-deep'
                          : 'bg-status-warning-tint text-status-warning-deep',
                      )}
                    >
                      {delta > 0 ? `+${delta}` : `−${-delta}`}
                    </span>
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>

      <p className="text-micro font-normal text-text-muted">
        ยอดรวมยังเป็น {line.total} ชิ้นเท่าเดิม — แค่ย้าย {line.approved} ชิ้นจาก “ว่าง” ไปเป็น “จองไว้”
      </p>
      {line.after.available === 0 && (
        <p
          role="note"
          className="flex items-center gap-1.5 rounded-[8px] bg-status-warning-tint px-2.5 py-2 text-meta font-medium text-status-warning-deep"
        >
          <Icon name="alert" className="size-3.5" />
          <span className="min-w-0 flex-1">
            ว่างหมดแล้ว · คำขอใหม่ช่วง {periodLabel} จะเห็นรุ่นนี้เป็น “ไม่ว่าง”
          </span>
        </p>
      )}
    </article>
  )
}
