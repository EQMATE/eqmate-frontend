type QuantityStepperProps = {
  value: number
  min?: number
  max: number
  onChange: (value: number) => void
  /** Accessible name of the quantity, e.g. "จำนวนที่อนุมัติ กล้อง DSLR Canon EOS". */
  label: string
}

const stepClass =
  'hit-area flex size-[26px] items-center justify-center rounded-[13px] bg-brand-tint text-stepper text-brand-primary focus-visible:outline-2 focus-visible:outline-brand-primary disabled:opacity-40'

/** − value + control (`1:2434`): 26 px tinted circles, 15/700 value, 12 px gap. */
export default function QuantityStepper({ value, min = 0, max, onChange, label }: QuantityStepperProps) {
  return (
    <div role="group" aria-label={label} className="flex items-center gap-3">
      <button
        type="button"
        aria-label="ลดจำนวน"
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
        className={stepClass}
      >
        −
      </button>
      <output aria-live="polite" className="min-w-[9px] text-center text-stepper text-text-card-title">
        {value}
      </output>
      <button
        type="button"
        aria-label="เพิ่มจำนวน"
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
        className={stepClass}
      >
        +
      </button>
    </div>
  )
}
