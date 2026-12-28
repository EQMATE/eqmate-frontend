import { Minus, Plus } from 'lucide-react'

interface NumberStepperProps {
  label: string
  value: number
  unit: string
  min: number
  max: number
  onChange: (value: number) => void
}

export default function NumberStepper({
  label,
  value,
  unit,
  min,
  max,
  onChange,
}: NumberStepperProps) {
  return (
    <div className="flex items-center justify-between gap-2 border-b border-slate-100 py-3 last:border-0">
      <p className="text-sm font-medium leading-5 text-slate-700">{label}</p>
      <div className="flex shrink-0 items-center gap-2 rounded-xl bg-slate-50 p-1">
        <button
          type="button"
          aria-label={`ลด${label}`}
          disabled={value <= min}
          onClick={() => onChange(Math.max(min, value - 1))}
          className="flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-slate-200 bg-white transition hover:bg-indigo-50 disabled:opacity-40"
        >
          <Minus className="h-4 w-4" aria-hidden="true" />
        </button>
        <p className="min-w-14 text-center text-sm font-bold tabular-nums text-slate-900">
          {value} <span className="text-xs font-medium text-slate-500">{unit}</span>
        </p>
        <button
          type="button"
          aria-label={`เพิ่ม${label}`}
          disabled={value >= max}
          onClick={() => onChange(Math.min(max, value + 1))}
          className="flex min-h-11 min-w-11 items-center justify-center rounded-lg bg-indigo-50 text-[#5B6AF0] transition hover:bg-indigo-100 disabled:opacity-40"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
