import { useId, useRef, useState } from 'react'
import { Check, ChevronDown, Clock } from 'lucide-react'
import { cn } from '../../../utils/cn'
import { bookingTimeSlots } from '../../../features/borrowing/booking'

export default function BookingTimeDropdown({
  label,
  caption,
  value,
  isUnavailable,
  invalid,
  opensUp = false,
  onSelect,
}: {
  label: string
  caption: string
  value: string
  isUnavailable: (time: string) => boolean
  invalid: boolean
  opensUp?: boolean
  onSelect: (time: string) => void
}) {
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const menuId = useId()

  function close() {
    trigger.current?.focus()
    setOpen(false)
  }

  return (
    <div
      className="relative min-w-0"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
      onKeyDown={(event) => {
        if (open && event.key === 'Escape') {
          event.preventDefault()
          close()
        }
      }}
    >
      <button
        ref={trigger}
        type="button"
        aria-label={`${label} ${value || 'ตามอุปกรณ์'}`}
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((current) => !current)}
        className={cn(
          'tap grid w-full gap-1 rounded-[18px] bg-sunken px-3 py-2.5 text-left ring-1 ring-inset',
          invalid ? 'ring-tone-danger' : open ? 'ring-accent' : 'ring-transparent',
        )}
      >
        <span className="text-xs text-ink-muted">{caption}</span>
        <span className="flex items-center gap-1.5">
          <strong className="min-w-0 flex-1 truncate text-lg font-semibold tabular-nums">
            {value || 'ตามอุปกรณ์'}
          </strong>
          <Clock size={16} className="shrink-0 text-accent" aria-hidden />
          <ChevronDown
            size={14}
            className={cn('shrink-0 text-ink-muted', open && 'rotate-180')}
            aria-hidden
          />
        </span>
      </button>
      {open && (
        <div
          id={menuId}
          role="group"
          aria-label={`เลือก${label}`}
          className={cn(
            'absolute inset-x-0 z-20 max-h-60 overflow-y-auto overscroll-y-contain rounded-[20px] border border-[#e3e7f1] bg-white p-1.5 shadow-[0_12px_30px_#1e28642e]',
            opensUp ? 'bottom-full mb-2' : 'top-full mt-2',
          )}
        >
          {bookingTimeSlots.map((time) => (
            <button
              key={time}
              type="button"
              disabled={isUnavailable(time)}
              aria-pressed={time === value}
              className={cn(
                'tap flex min-h-11 w-full items-center justify-between rounded-xl px-3 text-sm font-semibold tabular-nums focus-visible:-outline-offset-2 disabled:cursor-not-allowed disabled:bg-transparent disabled:text-ink-muted/60',
                time === value ? 'bg-accent-soft text-accent-strong' : 'hover:bg-sunken',
              )}
              onClick={() => {
                onSelect(time)
                close()
              }}
            >
              {time}
              {time === value && <Check size={16} aria-hidden />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
