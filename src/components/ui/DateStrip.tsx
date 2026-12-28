import { useEffect, useLayoutEffect, useRef } from 'react'
import { cn } from '../../utils/cn'
import { formatThaiLongDate, thaiDayLetter } from '../../utils/thaiDate'

type DateStripProps = {
  /** ISO dates, in display order. */
  days: string[]
  /** The selected day; `null` = the "all" chip. */
  selected: string | null
  onSelect: (day: string | null) => void
  /** Days that get a marker dot. */
  markers?: ReadonlySet<string>
  /** Read after the date by screen readers on a marked day. */
  markerLabel?: string
  /** Shows a leading chip with this label that selects `null`. */
  allLabel?: string
  label?: string
  className?: string
  /**
   * Called with the first fully visible day after the mount scroll and while the row scrolls (once per
   * change). Not called while the row has no width (e.g. jsdom), so the caller keeps its initial value.
   */
  onVisibleStartChange?: (day: string) => void
}

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary'
/** The calendar day chip (`1:5800`), at a fixed width so the row can scroll. */
const chipClass = 'relative flex h-[54px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-md pb-2'

/**
 * A horizontally scrollable row of day chips (calendar look): day letter + day number, selected = brand
 * fill. On mount it scrolls the selected chip into view. Letters and labels come from each date.
 */
export default function DateStrip({
  days,
  selected,
  onSelect,
  markers,
  markerLabel = 'มีรายการ',
  allLabel,
  label = 'เลือกวัน',
  className,
  onVisibleStartChange,
}: DateStripProps) {
  const scroller = useRef<HTMLDivElement>(null)
  const onVisibleStart = useRef(onVisibleStartChange)
  useLayoutEffect(() => {
    onVisibleStart.current = onVisibleStartChange
  })

  // Not `scrollIntoView`: that can also scroll the page.
  useLayoutEffect(() => {
    const box = scroller.current
    const chip = box?.querySelector<HTMLElement>('[aria-pressed="true"]')
    if (!box || !chip) return
    box.scrollLeft = Math.max(0, chip.offsetLeft - (box.clientWidth - chip.offsetWidth) / 2)
    // Mount only: a tapped chip is already in view.
  }, [])

  // Reports the first fully visible day: one read per animation frame, only when it changes.
  useEffect(() => {
    const box = scroller.current
    if (!box || !onVisibleStart.current) return
    let frame = 0
    let last: string | undefined
    const report = () => {
      frame = 0
      if (box.clientWidth === 0) return
      const chips = box.querySelectorAll<HTMLElement>('[data-day]')
      // Chips are in order and equally wide: binary search for the first one starting inside the box.
      let low = 0
      let high = chips.length - 1
      while (low < high) {
        const mid = (low + high) >> 1
        if (chips[mid].offsetLeft >= box.scrollLeft - 1) high = mid
        else low = mid + 1
      }
      const day = chips[low]?.dataset.day
      if (day && day !== last) {
        last = day
        onVisibleStart.current?.(day)
      }
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(report)
    }
    report()
    box.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      box.removeEventListener('scroll', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  const tone = (active: boolean) =>
    active ? 'bg-brand-primary text-text-on-brand' : 'bg-surface-card-strong text-text-card-title'

  return (
    <div
      ref={scroller}
      role="group"
      aria-label={label}
      // The padding keeps the focus ring inside the scroll box, which also clips vertically.
      className={cn('relative -m-1 flex gap-1.5 overflow-x-auto p-1 scrollbar-none', className)}
    >
      {allLabel && (
        <button
          type="button"
          aria-pressed={selected === null}
          onClick={() => onSelect(null)}
          className={cn(chipClass, 'px-3 pt-2 text-caption', tone(selected === null), focusRing)}
        >
          {allLabel}
        </button>
      )}
      {days.map((day) => {
        const active = day === selected
        const marked = markers?.has(day) ?? false
        return (
          <button
            key={day}
            type="button"
            data-day={day}
            aria-pressed={active}
            aria-label={marked ? `${formatThaiLongDate(day)} ${markerLabel}` : formatThaiLongDate(day)}
            onClick={() => onSelect(day)}
            className={cn(chipClass, 'w-11', tone(active), focusRing)}
          >
            <span className={cn('text-micro leading-[normal] font-medium', !active && 'text-text-muted')}>
              {thaiDayLetter(day)}
            </span>
            <span className="text-[15px] leading-[normal] font-bold">{Number(day.slice(8, 10))}</span>
            {marked && (
              <span
                aria-hidden="true"
                data-testid="date-marker"
                className={cn('absolute bottom-[5px] size-1 rounded-full', active ? 'bg-white' : 'bg-brand-primary')}
              />
            )}
          </button>
        )
      })}
    </div>
  )
}
