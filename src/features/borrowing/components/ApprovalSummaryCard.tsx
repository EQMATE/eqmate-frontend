import Badge from '../../../components/ui/Badge'
import { cn } from '../../../utils/cn'
import type { ApprovalTotals } from '../approval'

/** "สรุปการอนุมัติ": partial (`1:2468`) or full (`1:2965`), derived from the chosen quantities. */
export default function ApprovalSummaryCard({ totals }: { totals: ApprovalTotals }) {
  return (
    <section
      aria-label="สรุปการอนุมัติ"
      className={cn(
        'flex w-full flex-col gap-1.5 rounded-lg p-3.5 shadow-neu-card',
        totals.full ? 'bg-status-success-surface' : 'bg-surface-summary',
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-card-title text-text-primary">สรุปการอนุมัติ</h2>
        {totals.full ? (
          <Badge tone="success-strong">อนุมัติทั้งหมด</Badge>
        ) : (
          <Badge tone="warning">อนุมัติบางส่วน</Badge>
        )}
      </div>
      <p aria-live="polite" className="text-meta font-normal text-text-muted">
        อนุมัติ {totals.approved} จาก {totals.requested} ชิ้น ·{' '}
        {totals.full ? 'ระบบจะสำรองยอดให้ผู้ยืมทันทีหลังกดอนุมัติ' : 'ระบบจะสำรองยอด (reserved) ทันทีหลังกดอนุมัติ'}
      </p>
    </section>
  )
}
