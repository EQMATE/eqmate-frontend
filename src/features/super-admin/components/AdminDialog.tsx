import { X } from 'lucide-react'
import { useId, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useModalBehavior } from '../../../hooks/useModalBehavior'
import { cn } from '../../../utils/cn'

type AdminDialogProps = {
  title: string
  subtitle?: string
  widthClass?: string
  onClose: () => void
  children: ReactNode
}

/** Desktop box in the middle of the screen. Mount it to open it. */
export default function AdminDialog({
  title,
  subtitle,
  widthClass = 'max-w-[460px]',
  onClose,
  children,
}: AdminDialogProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  const titleId = useId()
  useModalBehavior(true, onClose, panelRef)

  return createPortal(
    <div className="sa-root fixed inset-0 z-50 flex items-center justify-center p-6">
      <div aria-hidden="true" onClick={onClose} className="absolute inset-0 bg-overlay-dialog" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={cn(
          'relative flex max-h-full w-full flex-col gap-4 overflow-y-auto rounded-[16px] bg-white p-6 shadow-sa-dialog outline-none',
          widthClass,
        )}
      >
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="text-[20px] leading-7 font-semibold">
              {title}
            </h2>
            {subtitle && <p className="text-[14px] text-sa-muted">{subtitle}</p>}
          </div>
          <button
            type="button"
            aria-label="ปิด"
            onClick={onClose}
            className="flex size-10 shrink-0 items-center justify-center rounded-[10px] border border-sa-control hover:bg-sa-hover"
          >
            <X aria-hidden="true" size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  )
}
