import { useId, useRef, type InputHTMLAttributes } from 'react'
import Icon from '../../../components/ui/Icon'
import { cn } from '../../../utils/cn'
import { formatNumericDate } from '../../../utils/date'

export function FieldLabel({
  htmlFor,
  children,
  required,
}: {
  htmlFor: string
  children: string
  required?: boolean
}) {
  return (
    <div className="flex items-center gap-1">
      <label htmlFor={htmlFor} className="text-meta text-text-card-title">
        {children}
      </label>
      {required && (
        <span aria-hidden="true" className="text-micro text-status-danger-text">
          *
        </span>
      )}
    </div>
  )
}

export function FieldError({ id, message }: { id?: string; message?: string }) {
  if (!message) return null
  return (
    <p id={id} role="alert" className="text-meta text-status-danger-text">
      {message}
    </p>
  )
}

const boxClass = (error?: string) =>
  cn(
    'relative h-[39px] overflow-hidden rounded-sm border bg-white focus-within:outline-2 focus-within:outline-brand-primary',
    error ? 'border-status-danger-text' : 'border-border-chip',
  )

type FieldProps = {
  label: string
  name?: string
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  required?: boolean
  error?: string
  className?: string
}

type TextFieldProps = FieldProps &
  Pick<InputHTMLAttributes<HTMLInputElement>, 'inputMode' | 'placeholder'>

/** Labelled 12 px text field of the edit screens (`1:5717`). */
export function TextField(props: TextFieldProps) {
  const {
    label,
    name,
    value,
    onChange,
    onBlur,
    required,
    error,
    className,
    inputMode,
    placeholder,
  } = props
  const id = useId()
  const errorId = `${id}-error`
  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      <FieldLabel htmlFor={id} required={required}>
        {label}
      </FieldLabel>
      <div className={boxClass(error)}>
        <input
          id={id}
          name={name}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
          required={required}
          inputMode={inputMode}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          autoComplete="off"
          enterKeyHint="done"
          className="absolute top-0 left-0 bg-transparent px-4 font-medium text-text-card-title outline-none input-scale-75 placeholder:font-normal placeholder:text-status-neutral"
        />
      </div>
      <FieldError id={errorId} message={error} />
    </div>
  )
}

type SelectFieldProps = FieldProps & {
  options: Array<{ value: string; label: string }>
  /** Shown while nothing is chosen (value ""). */
  placeholder?: string
}

/** Labelled native select with the Figma chevron (`1:4701`). */
export function SelectField(props: SelectFieldProps) {
  const { label, name, value, onChange, onBlur, required, error, className, options, placeholder } =
    props
  const id = useId()
  const errorId = `${id}-error`
  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      <FieldLabel htmlFor={id} required={required}>
        {label}
      </FieldLabel>
      <div className={boxClass(error)}>
        <select
          id={id}
          name={name}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className="absolute top-0 left-0 appearance-none truncate bg-transparent pr-10 pl-4 font-medium text-text-card-title outline-none input-scale-75"
        >
          {placeholder !== undefined && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <Icon
          name="chevronDown"
          className="pointer-events-none absolute top-[11px] right-3 size-4 text-text-muted"
        />
      </div>
      <FieldError id={errorId} message={error} />
    </div>
  )
}

/** Date box showing the Buddhist-year date, with the native picker laid over it (`1:4589`). */
export function DateField(props: FieldProps & { max: string }) {
  const { label, name, value, onChange, onBlur, required, error, className, max } = props
  const id = useId()
  const errorId = `${id}-error`
  const input = useRef<HTMLInputElement>(null)
  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      <FieldLabel htmlFor={id} required={required}>
        {label}
      </FieldLabel>
      <div className={boxClass(error)}>
        <span
          aria-hidden="true"
          className="flex h-full items-center gap-2 px-3 text-[12px] font-medium text-text-card-title"
        >
          <span className="min-w-0 flex-1 truncate">{value ? formatNumericDate(value) : '-'}</span>
          <Icon name="calendarField" className="size-4 text-text-muted" />
        </span>
        <input
          ref={input}
          id={id}
          name={name}
          type="date"
          value={value}
          max={max}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
          onClick={() => {
            // Desktop browsers open the picker only from their own icon, which is invisible here.
            try {
              input.current?.showPicker?.()
            } catch {
              // Not allowed in this context: the field stays typeable.
            }
          }}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className="absolute inset-0 size-full appearance-none text-[16px] opacity-0"
        />
      </div>
      <FieldError id={errorId} message={error} />
    </div>
  )
}
