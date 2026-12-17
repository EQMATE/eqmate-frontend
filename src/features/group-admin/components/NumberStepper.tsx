import { Minus, Plus } from 'lucide-react'

interface NumberStepperProps {
  label: string
  value: number
  unit: string
  min: number
  max: number
  onChange: (value: number) => void
}

export default function NumberStepper({ label, value, unit, min, max, onChange }: NumberStepperProps) {
  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm">
      <p className="text-sm font-medium text-slate-700">{label}</p>
      <div className="mt-3 flex items-center justify-between gap-2">
        <button type="button" aria-label={`ลด${label}`} disabled={value <= min} onClick={() => onChange(Math.max(min, value - 1))} className="flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-slate-200 disabled:opacity-40"><Minus className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" /></button>
        <p className="text-center text-lg font-bold text-slate-900">{value} <span className="text-sm font-medium text-slate-500">{unit}</span></p>
        <button type="button" aria-label={`เพิ่ม${label}`} disabled={value >= max} onClick={() => onChange(Math.min(max, value + 1))} className="flex min-h-11 min-w-11 items-center justify-center rounded-xl bg-indigo-50 text-[#4F46E5] disabled:opacity-40"><Plus className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" /></button>
      </div>
    </div>
  )
}
