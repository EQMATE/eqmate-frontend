import { useId } from 'react'
import Button from '../../../components/ui/Button'
import Dialog from '../../../components/ui/Dialog'
import Icon from '../../../components/ui/Icon'

type ApproveRequestDialogProps = {
  open: boolean
  /** e.g. "#REQ-0145 · ลำไย" */
  summary: string
  items: Array<{ name: string; quantity: number }>
  onClose: () => void
  onConfirm: () => void
  submitting: boolean
  error: string | null
  disabled: boolean
}

/**
 * Confirm step of the inline one-tap approve (D-Q2, round E), in the style of the no-show cancel dialog.
 * PROPOSAL (new UI text, needs user approval): title, note and button labels.
 */
export default function ApproveRequestDialog({
  open,
  summary,
  items,
  onClose,
  onConfirm,
  submitting,
  error,
  disabled,
}: ApproveRequestDialogProps) {
  const titleId = useId()
  const descriptionId = useId()
  return (
    <Dialog open={open} onClose={onClose} labelledBy={titleId} describedBy={descriptionId}>
      <span className="flex size-14 shrink-0 items-center justify-center rounded-[28px] bg-status-success-tint">
        <Icon name="check" className="size-[26px] text-status-success-deep" />
      </span>
      <h2 id={titleId} className="text-sheet-title text-text-primary">
        อนุมัติคำขอนี้?
      </h2>
      <p className="w-full text-center text-caption font-medium text-text-muted">{summary}</p>
      <ul aria-label="รายการที่จะอนุมัติ" className="flex w-full flex-col gap-1">
        {items.map((item) => (
          <li
            key={item.name}
            className="flex items-center justify-between gap-2 text-meta text-text-card-title"
          >
            <span className="min-w-0 truncate">{item.name}</span>
            <span className="shrink-0 font-bold text-brand-primary">×{item.quantity}</span>
          </li>
        ))}
      </ul>
      <p
        id={descriptionId}
        className="w-full rounded-[8px] bg-status-success-tint px-2.5 py-2 text-meta font-medium text-status-success-deep"
      >
        อุปกรณ์ว่างพอทุกรายการ ระบบจะอนุมัติครบตามที่ขอ และจองอุปกรณ์ไว้ให้จนกว่าจะส่งมอบ
      </p>
      {error && (
        <p role="alert" className="text-meta text-status-danger-text">
          {error}
        </p>
      )}
      <div className="flex w-full gap-2.5">
        <Button variant="outline" className="flex-1" onClick={onClose} disabled={submitting}>
          ปิด
        </Button>
        <Button
          variant="success"
          className="flex-1"
          onClick={onConfirm}
          loading={submitting}
          disabled={disabled}
        >
          ยืนยันอนุมัติ
        </Button>
      </div>
    </Dialog>
  )
}
