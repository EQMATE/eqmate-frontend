import { useState } from 'react'

type QuantityStepperProps = {
  value: number
  min?: number
  max: number
  onChange: (value: number) => void
  /** Accessible name of the quantity, e.g. "จำนวนที่อนุมัติ กล้อง DSLR Canon EOS". */
  label: string
  /** The value can also be typed (large ranges). */
  editable?: boolean
  /** Form field name, so a failed submit can focus the typed field. */
  name?: string
  /**
   * Editable only. The typed field is empty (or not a number): it stays empty instead of falling back
   * to the last value, and the caller shows the error and blocks saving.
   */
  blank?: boolean
  onBlankChange?: (blank: boolean) => void
  /** Id of the element that shows the error for this field. */
  errorId?: string
  /**
   * Editable only. Unit word of the limit message ("สูงสุด 50 ชิ้น"), shown while the value is at
   * the maximum or a typed value was raised to the minimum. Without it no message is shown.
   */
  limitUnit?: string
}

const stepClass =
  'hit-area flex size-[26px] items-center justify-center rounded-[13px] bg-brand-tint text-stepper text-brand-primary focus-visible:outline-2 focus-visible:outline-brand-primary disabled:opacity-40'

/** − value + control (`1:2434`): 26 px tinted circles, 15/700 value, 12 px gap. */
export default function QuantityStepper(props: QuantityStepperProps) {
  const {
    value,
    min = 0,
    max,
    onChange,
    label,
    editable,
    name,
    blank,
    onBlankChange,
    errorId,
    limitUnit,
  } = props
  // Text while the field is being typed; null → show the value.
  const [typed, setTyped] = useState<string | null>(null)
  // A typed value below the minimum was raised to it (checked on blur so multi-digit typing works).
  const [raised, setRaised] = useState(false)
  const type = (text: string) => {
    setRaised(false)
    const digits = text.replace(/\D/g, '').slice(0, String(max).length)
    const next = Number(digits)
    // A value above the maximum is not accepted: it is limited to the maximum.
    const limited = digits && next > max ? String(max) : digits
    setTyped(limited)
    if (limited && Number(limited) >= min) onChange(Number(limited))
    if (digits) {
      if (blank) onBlankChange?.(false)
    } else if (!blank) onBlankChange?.(true)
  }
  const step = (next: number) => {
    setTyped(null)
    setRaised(false)
    if (blank) onBlankChange?.(false)
    onChange(next)
  }
  const atMax = editable && !blank && value >= max
  const limitText = !limitUnit
    ? null
    : atMax
      ? `สูงสุด ${max.toLocaleString('th-TH')} ${limitUnit}`
      : editable && raised && !blank
        ? `ต่ำสุด ${min.toLocaleString('th-TH')} ${limitUnit}`
        : null
  const stepper = (
    <div role="group" aria-label={label} className="flex items-center gap-3">
      <button
        type="button"
        aria-label="ลดจำนวน"
        disabled={value <= min}
        onClick={() => step(Math.max(min, value - 1))}
        className={stepClass}
      >
        −
      </button>
      {editable ? (
        // 16 px text scaled to 15 px so iOS does not zoom on focus.
        <input
          name={name}
          aria-label={label}
          aria-invalid={blank || undefined}
          aria-describedby={blank ? errorId : undefined}
          inputMode="numeric"
          enterKeyHint="done"
          value={blank ? '' : (typed ?? String(value))}
          onFocus={(event) => event.target.select()}
          onChange={(event) => type(event.target.value)}
          onBlur={() => {
            if (typed) {
              const next = Math.min(max, Math.max(min, Number(typed)))
              setRaised(Number(typed) < min)
              onChange(next)
              setTyped(null)
            } else if (!blank) setTyped(null)
          }}
          onKeyDown={(event) => {
            if (event.key !== 'Enter') return
            event.preventDefault()
            event.currentTarget.blur()
          }}
          style={{ width: `${Math.max(2, blank ? 2 : String(value).length + 1)}ch` }}
          className="-mx-1 scale-[0.9375] bg-transparent text-center text-[16px] font-bold text-text-card-title focus-visible:outline-2 focus-visible:outline-brand-primary"
        />
      ) : (
        <output
          aria-live="polite"
          className="min-w-[9px] text-center text-stepper text-text-card-title"
        >
          {value}
        </output>
      )}
      <button
        type="button"
        aria-label="เพิ่มจำนวน"
        disabled={value >= max}
        onClick={() => step(Math.min(max, value + 1))}
        className={stepClass}
      >
        +
      </button>
    </div>
  )
  // One tree whether or not the message shows, so the typed field keeps focus.
  return (
    <div className="flex flex-col items-end gap-1">
      {stepper}
      {limitText && (
        <p role="status" className="text-micro font-normal text-text-muted">
          {limitText}
        </p>
      )}
    </div>
  )
}
