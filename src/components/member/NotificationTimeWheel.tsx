import { ChevronDown, ChevronUp } from 'lucide-react'
import { useRef } from 'react'
import { cn } from '../../utils/cn'

type WheelMode = 'offset' | 'clock' | 'quiet'

type TimeWheelProps = {
  hours: number
  minutes: number
  mode: WheelMode
  onChange: (hours: number, minutes: number) => void
}

function WheelColumn({
  label,
  value,
  step,
  max,
  mode,
  onChange,
}: {
  label: string
  value: number
  step: number
  max: number
  mode: WheelMode
  onChange: (value: number) => void
}) {
  const touchStart = useRef<number>(null)
  const quiet = mode === 'quiet'
  const wraps = mode !== 'offset'
  const rowHeight = quiet ? 44 : 48
  const deltas = quiet ? [-1, 0, 1] : [-2, -1, 0, 1, 2]
  const arrowClass = cn('tap grid w-full place-items-center text-[#8a93a8]', quiet ? 'h-8' : 'h-9')

  function candidate(delta: number) {
    const next = value + delta * step
    const span = max + step
    return wraps ? ((next % span) + span) % span : next
  }

  function move(delta: number) {
    const next = Math.min(max, Math.max(0, candidate(delta)))
    if (next !== value) onChange(next)
  }

  return (
    <div
      className="relative flex min-w-0 flex-1 touch-none flex-col items-center"
      role="group"
      aria-label={label}
      onTouchStart={(event) => {
        touchStart.current = event.touches[0]?.clientY ?? null
      }}
      onTouchEnd={(event) => {
        const start = touchStart.current
        touchStart.current = null
        const end = event.changedTouches[0]?.clientY
        if (start === null || end === undefined || Math.abs(start - end) < 18) return
        const offset = start - end
        move(Math.sign(offset) * Math.max(1, Math.round(Math.abs(offset) / rowHeight)))
      }}
      onKeyDown={(event) => {
        if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return
        event.preventDefault()
        move(event.key === 'ArrowUp' ? -1 : 1)
      }}
    >
      <button
        type="button"
        aria-label={`${label} ลดลง`}
        className={arrowClass}
        onClick={() => move(-1)}
      >
        <ChevronUp aria-hidden size={18} strokeWidth={2.4} />
      </button>
      {deltas.map((delta) => {
        const next = candidate(delta)
        const rowClass = cn(
          'grid w-full place-items-center',
          quiet ? 'h-11' : 'h-12',
          delta === 0 && (quiet ? 'text-2xl font-semibold' : 'text-[28px] font-semibold'),
          delta !== 0 &&
            (quiet
              ? 'text-lg text-[#a0a8ba]'
              : Math.abs(delta) === 1
                ? 'text-xl text-[#8a93a8]'
                : 'text-base text-[#c4cad8]'),
        )
        if (next < 0 || next > max) return <span key={delta} aria-hidden className={rowClass} />
        const display = quiet ? String(next).padStart(2, '0') : String(next)
        return (
          <button
            key={delta}
            type="button"
            aria-label={`${label} ${display}`}
            aria-current={delta === 0}
            className={rowClass}
            onClick={() => move(delta)}
          >
            {display}
          </button>
        )
      })}
      <button
        type="button"
        aria-label={`${label} เพิ่มขึ้น`}
        className={arrowClass}
        onClick={() => move(1)}
      >
        <ChevronDown aria-hidden size={18} strokeWidth={2.4} />
      </button>
    </div>
  )
}

export default function NotificationTimeWheel({ hours, minutes, mode, onChange }: TimeWheelProps) {
  const quiet = mode === 'quiet'
  return (
    <div className={cn('relative flex', quiet ? 'gap-[34px]' : 'gap-3')}>
      <span
        aria-hidden
        className={cn(
          'pointer-events-none absolute inset-x-0 grid place-items-center rounded-[14px]',
          quiet
            ? 'top-[76px] h-11 bg-[#f2f4fa] text-2xl font-semibold'
            : 'top-[132px] h-12 bg-[#eef2ff]',
        )}
      >
        {quiet && ':'}
      </span>
      <WheelColumn
        label="ชั่วโมง"
        value={hours}
        step={1}
        max={mode === 'offset' ? 48 : 23}
        mode={mode}
        onChange={(next) => onChange(next, minutes)}
      />
      <WheelColumn
        label="นาที"
        value={minutes}
        step={5}
        max={55}
        mode={mode}
        onChange={(next) => onChange(hours, next)}
      />
    </div>
  )
}
