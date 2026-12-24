import { useId } from 'react'
import Badge from '../../../components/ui/Badge'
import Button from '../../../components/ui/Button'
import Icon from '../../../components/ui/Icon'
import QuantityStepper from '../../../components/ui/QuantityStepper'
import { cn } from '../../../utils/cn'
import { categoryLabel, type CreateDraft } from '../intake'
import type { TrackingType } from '../types'
import { FieldError } from './FormFields'

const STEPS = ['1. ข้อมูลทั่วไป', '2. ID / Lot', '3. ตรวจสอบ']

/** Progress bar of the wizard (`1:4651`). */
export function StepIndicator({ step }: { step: number }) {
  return (
    <ol className="flex w-full gap-1.5">
      {STEPS.map((label, index) => {
        const reached = index < step
        const current = index + 1 === step
        return (
          <li
            key={label}
            aria-current={current ? 'step' : undefined}
            className="flex flex-1 flex-col gap-[5px]"
          >
            <span
              aria-hidden="true"
              className={cn(
                'h-[5px] rounded-[3px]',
                reached ? 'bg-brand-primary' : 'bg-step-track',
              )}
            />
            <span
              className={cn(
                'text-micro',
                reached ? 'text-brand-primary' : 'text-text-muted',
                current ? 'font-bold' : 'font-medium',
              )}
            >
              {label}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

export function SectionTitle({ children }: { children: string }) {
  return <h2 className="text-caption font-bold text-text-label">{children}</h2>
}

type StepperRowProps = {
  label: string
  hint?: string
  value: number
  min: number
  max: number
  onChange: (value: number) => void
  required?: boolean
  /** Field name (focus target) and the empty/non-numeric state with its error. */
  name?: string
  blank?: boolean
  onBlankChange?: (blank: boolean) => void
  /** Unit word of the "สูงสุด …" message. */
  limitUnit?: string
  error?: string
}

/** Label (+ hint) on the left, typeable − value + on the right (`1:4718`). */
export function StepperRow({ label, hint, required, error, ...stepper }: StepperRowProps) {
  const errorId = useId()
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between gap-2">
        <div className="flex flex-col gap-0.5">
          <span className="text-caption text-text-card-title">
            {label}
            {required && (
              <span aria-hidden="true" className="text-status-danger-text">
                {' *'}
              </span>
            )}
          </span>
          {hint && <span className="text-micro font-normal text-text-muted">{hint}</span>}
        </div>
        <QuantityStepper editable label={label} errorId={errorId} {...stepper} />
      </div>
      <FieldError id={errorId} message={error} />
    </div>
  )
}

/** Name, category and source of the item being created (`1:4768`, `1:4916`). */
export function DraftSummary({ draft, type }: { draft: CreateDraft; type: TrackingType }) {
  return (
    <div className="flex w-full items-start gap-5 rounded-md bg-surface-card p-2">
      <ItemImage src={draft.imageUrl} className={type === 'pool' ? 'h-[67px] w-24' : 'size-24'} />
      <div className="flex min-w-0 flex-1 flex-col items-start gap-2.5 py-[5px]">
        <div className="flex w-full flex-col gap-0.5">
          <p className="truncate text-caption font-bold text-text-card-title">
            {draft.name.trim()}
          </p>
          <p className="truncate text-micro font-normal text-text-muted">
            {categoryLabel(draft.category)} · {draft.source}
          </p>
        </div>
        <Badge tone={type === 'pool' ? 'success' : 'brand'}>
          {type === 'pool' ? 'Pool' : 'Trackable'}
        </Badge>
      </div>
    </div>
  )
}

export function ItemImage({ src, className }: { src: string | null; className: string }) {
  return (
    <span
      className={cn(
        'flex shrink-0 items-center justify-center overflow-hidden rounded-md bg-white',
        className,
      )}
    >
      {src ? (
        <img src={src} alt="" className="size-full object-contain" />
      ) : (
        <Icon name="box" className="size-10 text-status-neutral" />
      )}
    </span>
  )
}

const noteTone = {
  info: { box: 'bg-brand-tint text-brand-primary', icon: 'info' },
  ok: { box: 'bg-status-success-tint text-status-success-deep', icon: 'checkBold' },
  error: { box: 'bg-status-danger-tint text-status-danger-text', icon: 'warningAlt' },
} as const

type NoteProps = {
  tone: keyof typeof noteTone
  children: string
  action?: { label: string; onClick: () => void }
}

/** Tinted one-line notice (`1:4738`, `1:4799`). */
export function Note({ tone, children, action }: NoteProps) {
  const { box, icon } = noteTone[tone]
  return (
    <div
      role={tone === 'error' ? 'alert' : undefined}
      className={cn(
        'flex w-full items-center gap-1.5 rounded-sm px-3 py-[9px] text-meta font-medium',
        box,
      )}
    >
      <Icon name={icon} className="size-3.5" />
      <p className="min-w-0 flex-1">{children}</p>
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className="hit-area shrink-0 rounded-sm font-bold focus-visible:outline-2 focus-visible:outline-brand-primary"
        >
          {action.label}
        </button>
      )}
    </div>
  )
}

/** "ย้อนกลับ" + "ถัดไป" of step 2 (`1:4890`). The step form handles "ถัดไป". */
export function StepButtons({ onBack }: { onBack: () => void }) {
  return (
    <div className="flex w-full gap-2.5">
      <Button variant="outline" className="flex-1" onClick={onBack}>
        ย้อนกลับ
      </Button>
      <Button type="submit" className="flex-1">
        ถัดไป
      </Button>
    </div>
  )
}
