import type { ReactNode } from 'react'
import AdminDialog from './AdminDialog'
import { dangerButtonClass, outlineButtonClass, primaryButtonClass } from './styles'

type ConfirmDialogProps = {
  open: boolean
  title: string
  confirmLabel: string
  danger?: boolean
  /** Something required is still missing, such as the reason. */
  incomplete?: boolean
  /** The change is being saved. */
  pending?: boolean
  error?: string
  onClose: () => void
  onConfirm: () => void
  children?: ReactNode
}

/** Desktop confirmation box (screen 17). The shared `Dialog` is fixed to the 330 px phone card. */
export default function ConfirmDialog({
  open,
  title,
  confirmLabel,
  danger = false,
  incomplete = false,
  pending = false,
  error,
  onClose,
  onConfirm,
  children,
}: ConfirmDialogProps) {
  if (!open) return null
  return (
    <AdminDialog title={title} onClose={onClose}>
      {children}
      {error && (
        <p role="alert" className="text-[14px] font-medium text-sa-red">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-2.5">
        <button type="button" onClick={onClose} className={outlineButtonClass}>
          ยกเลิก
        </button>
        <button
          type="button"
          disabled={incomplete || pending}
          onClick={onConfirm}
          className={danger ? dangerButtonClass : primaryButtonClass}
        >
          {confirmLabel}
        </button>
      </div>
    </AdminDialog>
  )
}
