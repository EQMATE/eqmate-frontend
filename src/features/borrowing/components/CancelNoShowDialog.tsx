import { useId } from 'react'
import Button from '../../../components/ui/Button'
import Dialog from '../../../components/ui/Dialog'
import Icon from '../../../components/ui/Icon'

type CancelNoShowDialogProps = {
  open: boolean
  /** e.g. "#TX004 · ต้นข้าว · ไฟสตูดิโอ LED ×2" */
  summary: string
  onClose: () => void
  onConfirm: () => void
  submitting: boolean
  error: string | null
  disabled: boolean
}

/** Confirmation before cancelling a no-show request, in the style of the delete dialog (`1:5669`). */
export default function CancelNoShowDialog({
  open,
  summary,
  onClose,
  onConfirm,
  submitting,
  error,
  disabled,
}: CancelNoShowDialogProps) {
  const titleId = useId()
  const descriptionId = useId()
  return (
    <Dialog open={open} onClose={onClose} labelledBy={titleId} describedBy={descriptionId}>
      <span className="flex size-14 shrink-0 items-center justify-center rounded-[28px] bg-status-danger-tint">
        <Icon name="x" className="size-[26px] text-status-danger-text" />
      </span>
      <h2 id={titleId} className="text-sheet-title text-text-primary">
        ยกเลิกคำขอนี้?
      </h2>
      <p className="w-full text-center text-caption font-medium text-text-muted">{summary}</p>
      <p
        id={descriptionId}
        className="w-full rounded-[8px] bg-status-warning-tint px-2.5 py-2 text-meta font-medium text-status-warning-deep"
      >
        เมื่อยกเลิก ระบบจะคืนยอดจองเข้าคลัง และบันทึก “ไม่มารับ” ในประวัติผู้ยืม
      </p>
      {error && (
        <p role="alert" className="text-meta text-status-danger-text">
          {error}
        </p>
      )}
      {disabled && (
        <p className="text-meta text-status-danger-text">ออฟไลน์อยู่ — ต้องเชื่อมต่ออินเทอร์เน็ตเพื่อยกเลิก</p>
      )}
      <div className="flex w-full gap-2.5">
        <Button variant="outline" className="flex-1" onClick={onClose}>
          ปิด
        </Button>
        <Button
          variant="danger"
          className="flex-1"
          onClick={onConfirm}
          loading={submitting}
          disabled={disabled}
        >
          ยืนยันยกเลิก
        </Button>
      </div>
    </Dialog>
  )
}
