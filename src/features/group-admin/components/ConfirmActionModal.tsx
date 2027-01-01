import { AlertCircle } from 'lucide-react'

interface ConfirmActionModalProps {
  open: boolean
  title: string
  summary: string
  confirmLabel?: string
  onCancel: () => void
  onConfirm: () => void
}

export default function ConfirmActionModal({
  open,
  title,
  summary,
  confirmLabel = 'ยืนยัน',
  onCancel,
  onConfirm,
}: ConfirmActionModalProps) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/30 p-5 backdrop-blur-sm" role="dialog" aria-modal="true">
      <button type="button" className="absolute inset-0" onClick={onCancel} aria-label="ยกเลิก" />
      <section className="relative w-full max-w-xs rounded-3xl bg-white/95 p-6 text-center shadow-[0_24px_60px_rgba(15,23,42,.18)] ring-1 ring-white backdrop-blur-xl">
        <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-[#5B6AF0]">
          <AlertCircle className="h-6 w-6" aria-hidden="true" />
        </span>
        <h2 className="text-lg font-bold tracking-tight text-slate-900">{title}</h2>
        <p className="mt-2 text-sm leading-6 text-slate-500">{summary}</p>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <button type="button" onClick={onCancel} className="min-h-11 rounded-xl bg-slate-100 font-semibold text-slate-600 transition-all duration-150 active:scale-[0.98]">ยกเลิก</button>
          <button type="button" onClick={onConfirm} className="min-h-11 rounded-xl bg-gradient-to-r from-[#5B6AF0] to-[#7465F7] font-semibold text-white shadow-[0_10px_24px_-6px_rgba(91,106,240,.45)] transition-all duration-150 active:scale-[0.98]">{confirmLabel}</button>
        </div>
      </section>
    </div>
  )
}
