import { ArrowLeft, Bell } from 'lucide-react'

interface ClubRequestHeaderProps {
  title: string
  subtitle?: string
  step?: number
  totalSteps?: number
  showBack: boolean
  onBack: () => void
}

export default function ClubRequestHeader({
  title,
  subtitle,
  step,
  totalSteps = 3,
  showBack,
  onBack,
}: ClubRequestHeaderProps) {
  return (
    <header className="mb-5">
      <div className="mb-4 flex items-start gap-3">
        {showBack && (
          <button
            type="button"
            onClick={onBack}
            aria-label="ย้อนกลับ"
            className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/80 bg-white/80 text-slate-700 shadow-[0_4px_16px_rgba(91,106,240,.10)] transition hover:-translate-y-0.5 active:scale-[0.98]"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-indigo-600">EQmate · ระบบผู้ดูแลชมรม</p>
          <h1 className="mt-1 text-xl font-bold tracking-tight text-slate-900">{title}</h1>
          {subtitle && <p className="mt-1 text-sm leading-5 text-slate-500">{subtitle}</p>}
        </div>
        <button
          type="button"
          aria-label="การแจ้งเตือน"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/80 bg-white/80 text-indigo-600 shadow-[0_4px_16px_rgba(91,106,240,.10)] transition hover:-translate-y-0.5 active:scale-[0.98]"
        >
          <Bell className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      {step !== undefined && (
        <div aria-label={`ขั้นตอนที่ ${step} จาก ${totalSteps}`}>
          <div className="mb-2 flex items-center justify-between text-xs text-slate-500">
            <span>
              ขั้นตอนที่ {step} จาก {totalSteps}
            </span>
            <span>{Math.round((step / totalSteps) * 100)}%</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-indigo-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#5B6AF0] to-[#7C6EF7] transition-all duration-300"
              style={{ width: `${(step / totalSteps) * 100}%` }}
            />
          </div>
        </div>
      )}
    </header>
  )
}
