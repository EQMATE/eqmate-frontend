import { Check } from 'lucide-react'
import type { RequestStatus } from '../../../types/clubRequest'

interface StatusStepperProps {
  status: RequestStatus
}

const steps = ['ส่งคำขอ', 'กำลังพิจารณา', 'อนุมัติ']

export default function StatusStepper({ status }: StatusStepperProps) {
  const activeStep = status === 'approved' ? 2 : status === 'reviewing' ? 1 : 0

  return (
    <ol className="flex items-start" aria-label="ความคืบหน้าคำขอ">
      {steps.map((label, index) => (
        <li key={label} className="flex min-w-0 flex-1 items-start last:flex-none">
          <div className="flex w-16 flex-col items-center text-center">
            <span className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold ${index <= activeStep ? 'bg-[#4F46E5] text-white' : 'bg-slate-100 text-slate-400'}`}>
              {index < activeStep ? <Check className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" /> : index + 1}
            </span>
            <span className={`mt-2 text-[11px] leading-4 ${index <= activeStep ? 'font-semibold text-slate-700' : 'text-slate-400'}`}>{label}</span>
          </div>
          {index < steps.length - 1 && <span className={`mt-[17px] h-0.5 flex-1 ${index < activeStep ? 'bg-[#4F46E5]' : 'bg-slate-200'}`} />}
        </li>
      ))}
    </ol>
  )
}
