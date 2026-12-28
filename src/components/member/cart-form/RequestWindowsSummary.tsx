import { cn } from '../../../utils/cn'
import { getEquipment } from '../../../features/equipment/catalog'
import type { Booking } from '../../../features/borrowing/booking'
import { dateLabel, muted, pill, sameWindow } from './shared'

export default function RequestWindowsSummary({
  groups,
  isUnfinished,
}: {
  groups: Map<string, Booking[]>
  isUnfinished: (name: string) => boolean
}) {
  return (
    <section
      aria-label="สรุปแต่ละคำขอ"
      className="rounded-[26px] bg-white px-4 py-1.5 shadow-[0_8px_24px_#1e286414]"
    >
      {Array.from(groups, ([name, entries], index) => {
        const groupedWindows = entries.filter(
          (item, position) => entries.findIndex((entry) => sameWindow(entry, item)) === position,
        )
        const unfinished = isUnfinished(name)
        return (
          <div
            key={name}
            className="grid gap-1 py-2.5 [&+div]:border-t-2 [&+div]:border-dashed [&+div]:border-accent"
          >
            <h3 className={cn('text-[13px]', muted)}>
              คำขอ #{index + 1} · {name}
            </h3>
            {groupedWindows.map((item, windowIndex) => {
              const due = item.returnDay ?? item.day
              return (
                <div key={windowIndex} className="grid gap-1">
                  {groupedWindows.length > 1 && (
                    <small className={muted}>
                      {entries
                        .filter((entry) => sameWindow(entry, item))
                        .map((entry) => getEquipment(entry.equipmentId)?.name ?? entry.equipmentId)
                        .join(' · ')}
                    </small>
                  )}
                  {!unfinished && (
                    <span
                      className={cn(
                        pill,
                        'justify-self-end',
                        groupedWindows.length === 1 && '-mt-6',
                      )}
                    >
                      {due === item.day ? 'วันเดียว' : `${due - item.day + 1} วัน`}
                    </span>
                  )}
                  <div className="grid grid-cols-[1fr_40px_1fr] items-center gap-2 text-[clamp(12px,4.3vw,17px)] leading-6 font-semibold">
                    <span>
                      {dateLabel(item.day)} · {item.start}
                    </span>
                    <span aria-hidden className="border-t-2 border-dashed border-[#e3e7f1]" />
                    <span className="text-right">
                      {unfinished ? 'เลือกวันคืน' : `${dateLabel(due)} · ${item.end}`}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        )
      })}
    </section>
  )
}
