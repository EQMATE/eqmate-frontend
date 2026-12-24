import { useEffect, useId, useRef, useState } from 'react'
import { ArrowRight, Check, SlidersHorizontal, X } from 'lucide-react'
import {
  filterRequestRows,
  initialRequestFilters,
  type RequestFilterRow,
  type RequestFilters,
} from '../../features/borrowing/request-filters'
import { photographyClub } from '../../features/equipment/catalog'

const chip =
  'inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#f2f4fa] px-4 text-sm font-medium aria-pressed:bg-[#4f46e5] aria-pressed:font-semibold aria-pressed:text-white'
const ranges = { today: 'วันนี้', week: 'สัปดาห์นี้', month: 'เดือนนี้', custom: 'เลือกเอง' } as const
const defaultClubs = [photographyClub, 'ชมรมดนตรี', 'ชมรมนักประดิษฐ์']
const stages = ['รอมารับ', 'กำลังยืม', 'ใกล้ครบกำหนด', 'เกินกำหนด']
const group = 'min-w-0 py-3.5 shadow-[inset_0_-1px_0_#e3e7f1]'
const groupTitle = 'text-base leading-[22px] font-semibold'
const groupHint = 'mt-0.5 text-xs leading-[18px] text-[#5b6478]'

export default function RequestFilterSheet({
  value,
  onChange,
  rows,
  autoOpen = false,
}: {
  value: RequestFilters
  onChange: (value: RequestFilters) => void
  rows: RequestFilterRow[]
  autoOpen?: boolean
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const heading = useId()
  const [draft, setDraft] = useState(value)
  const active =
    value.clubs.length +
    value.stages.length +
    Number(value.range !== initialRequestFilters.range) +
    Number(value.sort !== initialRequestFilters.sort)
  const draftActive =
    draft.clubs.length +
    draft.stages.length +
    Number(draft.range !== initialRequestFilters.range) +
    Number(draft.sort !== initialRequestFilters.sort)
  useEffect(() => {
    if (autoOpen && !dialog.current?.open) dialog.current?.showModal()
  }, [autoOpen])

  const count = filterRequestRows(rows, draft).length
  const dateRows = filterRequestRows(rows, { ...draft, clubs: [], stages: [] })
  const invalidRange =
    draft.range === 'custom' && Boolean(draft.start && draft.end && draft.start > draft.end)
  const clubs = [...new Set([...defaultClubs, ...rows.map((row) => row.club)])]

  function chips(field: 'clubs' | 'stages', labels: string[]) {
    return labels.map((label) => {
      const selected = draft[field].includes(label)
      const matches = dateRows.filter((row) =>
        field === 'clubs' ? row.club === label : row.stages.includes(label),
      ).length
      return (
        <button
          key={label}
          type="button"
          className={chip}
          aria-pressed={selected}
          onClick={() =>
            setDraft({
              ...draft,
              [field]: selected
                ? draft[field].filter((item) => item !== label)
                : [...draft[field], label],
            })
          }
        >
          {selected && <Check aria-hidden="true" size={15} strokeWidth={2.6} />} {label} · {matches}
        </button>
      )
    })
  }

  return (
    <>
      <button
        type="button"
        aria-label="ตัวกรองคำขอ"
        className="inline-flex min-h-12 items-center gap-2 rounded-full bg-accent px-4 font-semibold text-white"
        onClick={() => {
          setDraft(value)
          dialog.current?.showModal()
        }}
      >
        <SlidersHorizontal size={18} /> {active > 0 && ` · ${active}`}
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={heading}
        className="fixed inset-x-0 top-auto bottom-0 mx-auto h-[calc(100dvh-36px)] max-h-none w-full max-w-[560px] overflow-hidden rounded-t-[32px] bg-white font-thai text-[#1e293b] shadow-[0_-10px_40px_#0b0b0f2e] open:flex open:flex-col backdrop:bg-[linear-gradient(#0b0b0f6b,#0b0b0f6b),linear-gradient(168deg,#dceef4,#d6e3f9_38%,#d2dbfb_72%,#d3d9fc)]"
      >
        <div
          aria-hidden="true"
          className="mx-auto mt-2.5 h-[5px] w-10 shrink-0 rounded-[3px] bg-[#e3e7f1]"
        />
        <header className="flex shrink-0 flex-wrap items-center gap-2 pt-2.5 pr-4 pb-1.5 pl-[22px]">
          <div className="flex-1">
            <h2 id={heading} className="text-2xl leading-8 font-semibold tracking-[-.01em]">
              ตัวกรองคำขอ
            </h2>
            <p className="text-[13px] leading-[21px] text-[#5b6478]">
              ในแท็บ อนุมัติแล้ว · {draftActive ? `ใช้อยู่ ${draftActive} ตัวกรอง` : 'ยังไม่ได้กรอง'}
            </p>
          </div>
          <button
            type="button"
            className="h-11 rounded-full bg-[#f2f4fa] px-3.5 text-sm font-semibold"
            onClick={() => setDraft(initialRequestFilters)}
          >
            ล้างทั้งหมด
          </button>
          <button
            type="button"
            className="grid size-11 shrink-0 place-items-center rounded-full bg-[#f2f4fa]"
            aria-label="ปิดตัวกรอง"
            onClick={() => dialog.current?.close()}
          >
            <X size={18} strokeWidth={2.2} />
          </button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-[22px] pb-2">
          <section aria-label="ช่วงวันที่" className={group}>
            <h3 className={groupTitle}>ช่วงวันที่</h3>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {(Object.keys(ranges) as (keyof typeof ranges)[]).map((range) => (
                <button
                  type="button"
                  key={range}
                  className={chip}
                  aria-pressed={draft.range === range}
                  onClick={() => setDraft({ ...draft, range })}
                >
                  {draft.range === range && (
                    <Check aria-hidden="true" size={15} strokeWidth={2.6} />
                  )}{' '}
                  {ranges[range]}
                </button>
              ))}
            </div>
            {draft.range === 'custom' && (
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                {(['start', 'end'] as const).map((key) => (
                  <label
                    key={key}
                    className="min-w-0 rounded-2xl bg-[#f2f4fa] px-3 py-2 text-xs text-[#5b6478]"
                  >
                    {key === 'start' ? 'ตั้งแต่' : 'ถึง'}
                    <input
                      type="date"
                      className="block min-h-7 w-full text-[15px] font-semibold text-[#1e293b]"
                      value={draft[key]}
                      onChange={(event) => setDraft({ ...draft, [key]: event.target.value })}
                    />
                  </label>
                ))}
              </div>
            )}
            {invalidRange && (
              <p role="alert" className="mt-2 text-sm text-tone-danger">
                วันสิ้นสุดต้องอยู่หลังวันเริ่มต้นหรือเป็นวันเดียวกัน
              </p>
            )}
          </section>
          <section aria-label="ชมรม" className={group}>
            <h3 className={groupTitle}>ชมรม</h3>
            <p className={groupHint}>เฉพาะชมรมที่คุณยืมได้ตอนนี้ · เลือกได้หลายชมรม</p>
            <div className="mt-2.5 flex flex-wrap gap-2">{chips('clubs', clubs)}</div>
          </section>
          <section aria-label="ขั้นตอน" className={group}>
            <h3 className={groupTitle}>ขั้นตอน</h3>
            <p className={groupHint}>ใช้ได้ในแท็บอนุมัติแล้ว · เลือกได้หลายขั้น</p>
            <div className="mt-2.5 flex flex-wrap gap-2">{chips('stages', stages)}</div>
          </section>
          <section aria-label="เรียงลำดับ" className="py-3.5">
            <h3 className={groupTitle}>เรียงลำดับ</h3>
            <div className="mt-2.5 grid grid-cols-2 gap-1 rounded-full bg-[#f2f4fa] p-1">
              {(['due', 'latest'] as const).map((sort) => (
                <button
                  type="button"
                  key={sort}
                  aria-pressed={draft.sort === sort}
                  className="h-11 rounded-full text-sm font-semibold text-[#5b6478] aria-pressed:bg-white aria-pressed:text-[#1e293b] aria-pressed:shadow-[0_1px_4px_#00000014]"
                  onClick={() => setDraft({ ...draft, sort })}
                >
                  {sort === 'due' ? 'ใกล้ถึงวันก่อน' : 'ส่งล่าสุด'}
                </button>
              ))}
            </div>
          </section>
        </div>
        <footer className="grid shrink-0 gap-2 px-4 pt-2.5 pb-[max(22px,env(safe-area-inset-bottom))] shadow-[inset_0_1px_0_#e3e7f1]">
          {count === 0 && !invalidRange && (
            <p
              role="status"
              className="rounded-[14px] bg-[#fff0d4] px-3 py-2 text-[13px] leading-[19px] text-[#8a5300]"
            >
              ยังไม่มีคำขอที่ตรงทุกข้อ ลองเอาบางตัวกรองออก หรือขยายช่วงวันที่ดูนะ
            </p>
          )}
          <button
            type="button"
            disabled={invalidRange}
            data-empty={count === 0}
            className="flex h-[60px] items-center justify-between rounded-full bg-[#4f46e5] pr-1.5 pl-5 text-left font-semibold text-white [--arrow-ink:#4f46e5] data-[empty=true]:bg-[#e8ebf2] data-[empty=true]:text-[#4b5468] data-[empty=true]:[--arrow-ink:#4b5468] disabled:opacity-50"
            onClick={() => {
              onChange(draft)
              dialog.current?.close()
            }}
          >
            {count ? `แสดง ${count} คำขอ` : 'ไม่พบคำขอ'}
            <span className="grid size-12 place-items-center rounded-full bg-white text-[var(--arrow-ink)]">
              <ArrowRight size={20} strokeWidth={2.2} />
            </span>
          </button>
        </footer>
      </dialog>
    </>
  )
}
