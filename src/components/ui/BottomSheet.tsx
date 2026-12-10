import { useId, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useModalBehavior } from '../../hooks/useModalBehavior'

type BottomSheetProps = {
  open: boolean
  onClose: () => void
  labelledBy?: string
  children: ReactNode
}

export default function BottomSheet({ open, onClose, labelledBy, children }: BottomSheetProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  const fallbackId = useId()
  useModalBehavior(open, onClose, panelRef)

  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-50">
      <div
        data-testid="sheet-backdrop"
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 bg-overlay-scrim motion-safe:animate-[fade-in_200ms_ease-out]"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy ?? fallbackId}
        tabIndex={-1}
        className="absolute inset-x-0 bottom-0 mx-auto flex max-h-[calc(100dvh-env(safe-area-inset-top)-24px)] w-full max-w-column flex-col items-center gap-3 overflow-y-auto overscroll-contain rounded-t-sheet bg-white px-6 pt-[22px] pb-[calc(20px+env(safe-area-inset-bottom))] outline-none motion-safe:animate-[sheet-in_240ms_ease-out]"
      >
        <span aria-hidden="true" className="h-1 w-10 shrink-0 rounded-[2px] bg-border-chip" />
        {children}
      </div>
    </div>,
    document.body,
  )
}
