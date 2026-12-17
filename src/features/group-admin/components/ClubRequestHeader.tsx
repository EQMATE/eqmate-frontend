import { ArrowLeft, Bell } from 'lucide-react'

interface ClubRequestHeaderProps {
  title: string
  step?: number
  totalSteps?: number
  onBack: () => void
}

export default function ClubRequestHeader({ title, step, totalSteps = 3, onBack }: ClubRequestHeaderProps) {
  return (
    <header className="mb-4">
      <div className="mb-4 flex items-center gap-3">
        <button type="button" onClick={onBack} aria-label="ย้อนกลับ" className="flex min-h-11 min-w-11 items-center justify-center rounded-full bg-white shadow-sm"><ArrowLeft className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" /></button>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-indigo-600">EQmate · ระบบผู้ดูแลชมรม</p>
          <h1 className="truncate text-lg font-bold text-slate-900">{title}</h1>
        </div>
        <button type="button" aria-label="การแจ้งเตือน" className="flex min-h-11 min-w-11 items-center justify-center rounded-full bg-white shadow-sm"><Bell className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" /></button>
      </div>
      {step !== undefined && (
        <div aria-label={`ขั้นตอนที่ ${step} จาก ${totalSteps}`}>
          <div className="mb-2 flex items-center justify-between text-xs text-slate-500">
            <span>ขั้นตอนที่ {step} จาก {totalSteps}</span>
            <span>{Math.round((step / totalSteps) * 100)}%</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-indigo-100">
            <div className="h-full rounded-full bg-[#4F46E5] transition-all" style={{ width: `${(step / totalSteps) * 100}%` }} />
          </div>
        </div>
      )}
    </header>
  )
}
