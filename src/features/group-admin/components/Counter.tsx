import { Minus, Plus } from 'lucide-react'

interface CounterProps {
  label: string
  value: number
  suffix: string
  min: number
  max: number
  onChange: (value: number) => void
}

export default function Counter({ label, value, suffix, min, max, onChange }: CounterProps) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
      <p className="mb-3 text-sm font-medium text-slate-700">{label}</p>
      <div className="flex items-center justify-between">
        <button
          type="button"
          aria-label={`ลด${label}`}
          disabled={value <= min}
          onClick={() => onChange(Math.max(min, value - 1))}
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white disabled:opacity-40"
        >
          <Minus className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
        </button>
        <span className="font-bold text-slate-900">
          {value} <span className="text-sm font-normal text-slate-500">{suffix}</span>
        </span>
        <button
          type="button"
          aria-label={`เพิ่ม${label}`}
          disabled={value >= max}
          onClick={() => onChange(Math.min(max, value + 1))}
          className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#4F46E5] text-white disabled:opacity-40"
        >
          <Plus className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
