import StatusBadge from '../../../components/member/StatusBadge'
import { statusPresentation } from '../status-labels'
import { cn } from '../../../utils/cn'
import type { HandoverHistoryStatus } from '../handoverHistory'
import type { HistoryStatus } from '../requestList'

/** Pill badge on the cards (`1:627`, `1:631`, `1:661`): 18 px, 11/600. */
export const cardPill = 'inline-flex h-[18px] items-center rounded-pill px-2.5 text-meta whitespace-nowrap'

const historyBadge: Record<HistoryStatus | HandoverHistoryStatus, { label: string; className: string }> = {
  'returned-late': { label: 'เกินกำหนด', className: 'border-status-warning bg-ring-warning text-status-warning' },
  rejected: { label: 'ปฏิเสธ', className: 'border-chip-danger-fg bg-chip-danger-bg text-chip-danger-fg' },
  returned: { label: 'คืนแล้ว', className: 'border-status-success-alt bg-status-success-tint text-status-success-alt' },
  // Not in Figma: neutral, in the same pill style. Cancelled by the borrower only (U-3).
  cancelled: { label: 'ยกเลิก', className: 'border-status-neutral bg-neutral-tint text-text-muted' },
  // Not in Figma: staff-cancelled no-show (U-3), the danger tokens of the no-show page's ไม่มารับ badge (`1:3679`).
  'no-show': { label: 'ไม่มารับ', className: 'border-status-danger-text bg-status-danger-tint text-status-danger-text' },
  // Not in Figma: closed with something สูญหาย / หมด (round E), the brand tokens in the same pill style.
  completed: { label: 'เสร็จสิ้น', className: 'border-brand-primary bg-brand-tint text-brand-primary' },
  // Not in Figma: a handed-over loan in the handover history (R3-O4), the loan blue of the ตรวจสอบ button.
  'on-loan': { label: 'กำลังยืม', className: 'border-brand-blue bg-badge-member-bg text-brand-blue' },
}

/** The request list's ประวัติ badge, shared with the handover history. */
export default function HistoryStatusBadge({ status }: { status: HistoryStatus | HandoverHistoryStatus }) {
  const badge = historyBadge[status]
  if (statusPresentation(badge.label)) return <StatusBadge label={badge.label} />
  return <span className={cn(cardPill, 'shrink-0 justify-center border px-3', badge.className)}>{badge.label}</span>
}
