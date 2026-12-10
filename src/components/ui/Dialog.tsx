import { useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useModalBehavior } from '../../hooks/useModalBehavior'

type DialogProps = {
  open: boolean
  onClose: () => void
  labelledBy: string
  describedBy?: string
  children: ReactNode
}

/**
 * Centred modal card (`1:5669`): white, radius 24, 22 × 24 padding, 12 px gap, dim backdrop
 * `#2B2A4A80`. Same focus trap / Esc / backdrop / scroll-lock behaviour as BottomSheet.
 * Content (confirm text, inputs, actions) is composed by the caller.
 */
export default function Dialog({ open, onClose, labelledBy, describedBy, children }: DialogProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  useModalBehavior(open, onClose, panelRef)

  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center px-[30px] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      <div
        data-testid="dialog-backdrop"
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 bg-overlay-dialog motion-safe:animate-[fade-in_200ms_ease-out]"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        tabIndex={-1}
        className="relative flex max-h-[calc(100dvh-48px)] w-full max-w-[330px] flex-col items-center gap-3 overflow-y-auto overscroll-contain rounded-dialog bg-white px-[22px] py-6 shadow-dialog outline-none motion-safe:animate-[fade-in_200ms_ease-out]"
      >
        {children}
      </div>
    </div>,
    document.body,
  )
}
