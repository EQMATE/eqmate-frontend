import { Check } from 'lucide-react'

interface StepperProps {
  steps: string[]
  current: number
}

export default function Stepper({ steps, current }: StepperProps) {
  return (
    <ol className="flex items-start">
      {steps.map((step, index) => (
        <li key={step} className="flex flex-1 items-start">
          <div className="flex flex-col items-center">
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${index <= current ? 'bg-[#4F46E5] text-white' : 'bg-slate-200 text-slate-500'}`}
            >
              {index < current ? (
                <Check className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              ) : (
                index + 1
              )}
            </span>
            <span className="mt-2 max-w-20 text-center text-xs text-slate-600">{step}</span>
          </div>
          {index < steps.length - 1 && (
            <span
              className={`mt-4 h-0.5 flex-1 ${index < current ? 'bg-[#4F46E5]' : 'bg-slate-200'}`}
            />
          )}
        </li>
      ))}
    </ol>
  )
}
