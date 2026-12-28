import { Check } from 'lucide-react'
import type { RequestStatus } from '../../../types/clubRequest'

interface StatusStepperProps {
  status: RequestStatus
}

const steps = ['ยื่นคำขอแล้ว', 'รอ SA ตรวจสอบ', 'เปิดสิทธิ์ Group Admin']

export default function StatusStepper({ status }: StatusStepperProps) {
  const completed = status === 'approved' ? 2 : 1
  const active = status === 'approved' ? 2 : 1

  return (
    <ol className="flex items-start" aria-label="ความคืบหน้าคำขอ">
      {steps.map((label, index) => {
        const isComplete = index < completed
        const isActive = index === active
        return (
          <li key={label} className="flex min-w-0 flex-1 items-start last:flex-none">
            <div className="flex w-[76px] flex-col items-center text-center">
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold ${
                  isComplete
                    ? 'bg-gradient-to-br from-emerald-400 to-teal-500 text-white shadow-[0_4px_12px_rgba(16,185,129,.2)]'
                    : isActive
                      ? 'bg-gradient-to-br from-[#5B6AF0] to-[#7C6EF7] text-white shadow-[0_4px_12px_rgba(91,106,240,.2)]'
                      : 'bg-slate-100 text-slate-400'
                }`}
              >
                {isComplete ? <Check className="h-4 w-4" aria-hidden="true" /> : index + 1}
              </span>
              <span
                className={`mt-2 text-[10px] leading-4 ${isComplete || isActive ? 'font-semibold text-slate-700' : 'text-slate-400'}`}
              >
                {label}
              </span>
            </div>
            {index < steps.length - 1 && (
              <span
                className={`mt-[17px] h-0.5 flex-1 ${index < completed ? 'bg-emerald-300' : 'bg-slate-200'}`}
              />
            )}
          </li>
        )
      })}
    </ol>
  )
}
