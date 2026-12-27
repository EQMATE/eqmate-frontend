import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '../../../utils/cn'
import { calendarKinds, dateLabel } from './timeline-rows'
import type { Tab, TimelineRow } from './timeline-rows'

export default function TimelineCalendar({
  calendarDay,
  calendarRows,
  update,
}: {
  calendarDay: string
  calendarRows: { row: TimelineRow; kind: Tab }[]
  update: (values: Record<string, string>) => void
}) {
  const calendarDate = new Date(calendarDay)
  const month = calendarDate.getUTCMonth()
  const year = calendarDate.getUTCFullYear()
  const monthStart = new Date(Date.UTC(year, month, 1))
  const monthLength = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()

  return (
    <section
      aria-label="ปฏิทินการยืม"
      className="rounded-[28px] bg-white px-3 pt-3.5 pb-3 shadow-[0_14px_30px_#1e286414]"
    >
      <div className="flex items-center gap-1.5 px-0.5 pb-2">
        <button
          type="button"
          aria-label="เดือนก่อน"
          className="tap grid size-10 place-items-center rounded-full bg-[#f2f4fa] text-accent-strong"
          onClick={() =>
            update({
              calendarDay: new Date(Date.UTC(year, month - 1, 1)).toISOString().slice(0, 10),
            })
          }
        >
          <ChevronLeft size={18} aria-hidden />
        </button>
        <h2 className="flex-1 text-center text-[17px] font-semibold">
          {dateLabel(monthStart.toISOString().slice(0, 10), {
            month: 'long',
            year: 'numeric',
          })}
        </h2>
        <button
          type="button"
          aria-label="เดือนถัดไป"
          className="tap grid size-10 place-items-center rounded-full bg-[#f2f4fa] text-accent-strong"
          onClick={() =>
            update({
              calendarDay: new Date(Date.UTC(year, month + 1, 1)).toISOString().slice(0, 10),
            })
          }
        >
          <ChevronRight size={18} aria-hidden />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-[3px] text-center">
        {['จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส', 'อา'].map((label) => (
          <span key={label} className="pb-1 text-xs text-[#8a93a8]">
            {label}
          </span>
        ))}
        {Array.from({ length: (monthStart.getUTCDay() + 6) % 7 }, (_, index) => (
          <span key={index} />
        ))}
        {Array.from({ length: monthLength }, (_, index) => {
          const date = new Date(Date.UTC(year, month, index + 1)).toISOString().slice(0, 10)
          const events = calendarRows.filter(({ row }) => row.date === date)
          const selected = date === calendarDay
          return (
            <button
              key={date}
              type="button"
              aria-pressed={selected}
              aria-label={`${dateLabel(date, { dateStyle: 'long' })} · ${events.length} รายการ`}
              className={cn(
                'tap flex h-11 flex-col items-center justify-center gap-[3px] rounded-[14px] text-[15px]',
                selected
                  ? 'bg-accent font-bold text-white shadow-[0_6px_14px_#4f46e548]'
                  : events.length
                    ? 'bg-[#f5f6fb] font-semibold'
                    : 'text-[#8a93a8]',
              )}
              onClick={() => update({ calendarDay: date })}
            >
              {index + 1}
              {events.length > 0 && (
                <span aria-hidden className="flex gap-[3px]">
                  {calendarKinds
                    .filter(([kind]) => events.some((event) => event.kind === kind))
                    .map(([kind, , color]) => (
                      <span
                        key={kind}
                        className={cn('size-1.5 rounded-full', selected ? 'bg-white' : color)}
                      />
                    ))}
                </span>
              )}
            </button>
          )
        })}
      </div>
      <div className="mt-2 flex flex-wrap gap-x-3.5 gap-y-1 border-t border-[#eef0f6] px-1.5 pt-2.5 text-xs text-ink-muted">
        {calendarKinds.map(([kind, label, color]) => (
          <span key={kind} className="inline-flex items-center gap-1.5">
            <span aria-hidden className={cn('size-2 rounded-full', color)} />
            {label}
          </span>
        ))}
      </div>
    </section>
  )
}
