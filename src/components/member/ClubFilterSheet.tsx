import { ArrowRight, Check, CircleX } from 'lucide-react'
import type { RefObject } from 'react'
import { cn } from '../../utils/cn'

type Choice = { label: string; selected: boolean; onClick: () => void }

export default function ClubFilterSheet({
  dialogRef,
  subtitle,
  groups,
  sort,
  resultCount,
  onReset,
  onApply,
}: {
  dialogRef: RefObject<HTMLDialogElement | null>
  subtitle: string
  groups: { title: string; description?: string; options: (Choice & { count: number })[] }[]
  sort: Choice[]
  resultCount: number
  onReset: () => void
  onApply: () => void
}) {
  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="club-filter-title"
      className="fixed inset-x-0 top-auto bottom-0 mx-auto max-h-[95dvh] w-full max-w-[560px] overflow-hidden rounded-t-[30px] bg-white text-ink backdrop:bg-[#172b3c73]"
      onClick={(event) => {
        if (event.target !== event.currentTarget) return
        const bounds = event.currentTarget.getBoundingClientRect()
        if (
          event.clientY < bounds.top ||
          event.clientX < bounds.left ||
          event.clientX > bounds.right
        )
          dialogRef.current?.close()
      }}
    >
      <div className="flex max-h-[95dvh] flex-col">
        <div className="mx-auto mt-2.5 h-[5px] w-10 shrink-0 rounded-full bg-[#d5dae5]" />
        <div className="flex shrink-0 items-center justify-between gap-2 px-5 pt-3 pb-2">
          <div className="min-w-0 flex-1">
            <h2 id="club-filter-title" className="text-2xl leading-8 font-semibold">
              ตัวกรองชมรม
            </h2>
            <p className="text-[13px] leading-5 text-ink-muted">{subtitle}</p>
          </div>
          <button
            type="button"
            className="tap h-11 shrink-0 rounded-full bg-sunken px-4 text-sm font-semibold"
            onClick={onReset}
          >
            ล้างทั้งหมด
          </button>
          <button
            type="button"
            aria-label="ปิดตัวกรอง"
            className="tap grid size-11 shrink-0 place-items-center rounded-full bg-sunken"
            onClick={() => dialogRef.current?.close()}
          >
            <CircleX aria-hidden size={17} strokeWidth={2.5} />
          </button>
        </div>
        <div className="min-h-0 overflow-y-auto overscroll-contain px-5 pb-6">
          {groups.map(({ title, description, options }) => (
            <section key={title} aria-label={title} className="border-t border-[#e3e7f1] py-3">
              <h3 className="text-[17px] leading-6 font-semibold">{title}</h3>
              {description && (
                <p className="mt-1 text-[13px] leading-5 text-ink-muted">{description}</p>
              )}
              <div className="mt-2.5 flex flex-wrap gap-2">
                {options.map(({ label, count, selected, onClick }) => (
                  <button
                    key={label}
                    type="button"
                    aria-pressed={selected}
                    onClick={onClick}
                    className={cn(
                      'tap inline-flex min-h-12 items-center gap-2 rounded-full px-[18px] text-[15px] font-semibold',
                      selected ? 'bg-accent text-white shadow-[0_5px_13px_#4f46e540]' : 'bg-sunken',
                    )}
                  >
                    {selected && <Check aria-hidden size={14} strokeWidth={2.7} />}
                    {label} · {count}
                  </button>
                ))}
              </div>
            </section>
          ))}
          <section aria-label="เรียงตาม" className="border-t border-[#e3e7f1] pt-3">
            <h3 className="text-[17px] leading-6 font-semibold">เรียงตาม</h3>
            <div className="mt-2.5 grid grid-cols-2 gap-1 rounded-full bg-sunken p-1">
              {sort.map(({ label, selected, onClick }) => (
                <button
                  key={label}
                  type="button"
                  aria-pressed={selected}
                  onClick={onClick}
                  className="tap min-h-12 rounded-full px-2 text-[15px] font-semibold text-ink-muted aria-pressed:bg-white aria-pressed:text-ink aria-pressed:shadow-sm"
                >
                  {label}
                </button>
              ))}
            </div>
          </section>
        </div>
        <div className="shrink-0 border-t border-[#e3e7f1] px-4 pt-3 pb-[max(22px,env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={onApply}
            className="tap flex min-h-16 w-full items-center justify-between gap-3 rounded-full bg-accent py-2 pr-2 pl-[26px] text-[17px] font-semibold text-white shadow-[0_10px_24px_#4f46e544]"
          >
            แสดง {resultCount} ชมรม
            <span className="grid size-12 place-items-center rounded-full bg-white text-accent">
              <ArrowRight aria-hidden size={18} strokeWidth={2.5} />
            </span>
          </button>
        </div>
      </div>
    </dialog>
  )
}
