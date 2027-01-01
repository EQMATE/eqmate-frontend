import type { ReactNode } from 'react'
import { X } from 'lucide-react'

interface ModalProps {
  open: boolean
  title: string
  onClose: () => void
  children: ReactNode
}

export default function Modal({ open, title, onClose, children }: ModalProps) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/25 backdrop-blur-sm" role="dialog" aria-modal="true">
      <button type="button" className="absolute inset-0" onClick={onClose} aria-label="ปิดหน้าต่าง" />
      <section
        className="relative max-h-[85vh] w-full overflow-y-auto rounded-t-[32px] border border-white/80 bg-white/95 p-5 shadow-[0_12px_40px_rgba(15,23,42,.16)] backdrop-blur-md"
        style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 1.25rem)' }}
      >
        <div aria-hidden="true" className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-300" />
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold">{title}</h2>
          <button type="button" onClick={onClose} aria-label="ปิดหน้าต่าง" className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100"><X className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" /></button>
        </div>
        {children}
      </section>
    </div>
  )
}
