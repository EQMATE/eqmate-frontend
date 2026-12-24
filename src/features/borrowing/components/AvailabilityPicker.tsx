import { useId, useRef } from 'react'
import pickerCaret from '../../../assets/member/detail/booking-picker-caret.svg'
import pickerDate from '../../../assets/member/detail/booking-picker-date.svg'

export default function AvailabilityPicker<T extends string | number>({
  label,
  title,
  value,
  options,
  onSelect,
  date = false,
  hint,
}: {
  label: string
  title: string
  value: T
  options: readonly T[]
  onSelect: (value: T) => void
  date?: boolean
  hint?: string
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const labelId = useId()
  const valueId = useId()
  const titleId = useId()

  return (
    <div className="member-availability-picker">
      <span id={labelId}>{label}</span>
      <button
        type="button"
        className="member-availability-picker-trigger"
        aria-haspopup="dialog"
        aria-labelledby={`${labelId} ${valueId}`}
        onClick={() => dialog.current?.showModal()}
      >
        {date && <img src={pickerDate} alt="" />}
        <span id={valueId}>{date ? `${value}/11/26` : value}</span>
        {!date && <img src={pickerCaret} alt="" />}
      </button>
      <dialog
        ref={dialog}
        className="member-request-dialog member-availability-picker-dialog"
        aria-labelledby={titleId}
      >
        <h2 id={titleId}>{title}</h2>
        {hint && <p>{hint}</p>}
        {options.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={option === value}
            onClick={() => {
              dialog.current?.close()
              onSelect(option)
            }}
          >
            {date ? `${option} พฤศจิกายน 2569` : option}
          </button>
        ))}
        <button
          type="button"
          className="member-availability-picker-close"
          onClick={() => dialog.current?.close()}
        >
          ปิด
        </button>
      </dialog>
    </div>
  )
}
