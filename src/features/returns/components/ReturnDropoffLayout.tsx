import { useRef, type ReactNode } from 'react'
import { ArrowRight, Check, ChevronLeft, Clock, Info } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useMemberBack } from '../../../utils/useMemberBack'
import { demoNow } from '../../borrowing/tracking'
import { time, timeSpan } from '../dropoff-display'

export const card = 'rounded-[28px] bg-white'
export const frame = 'mx-auto grid max-w-[560px] gap-3 px-4 pt-2.5 pb-32 text-ink'
export const action =
  'tap relative flex h-16 w-full items-center justify-center rounded-full bg-accent px-16 text-sm font-semibold text-white shadow-dock disabled:bg-[#e8ebf2] disabled:text-[#4b5468]'
const dayFormat = new Intl.DateTimeFormat('th-TH', {
  day: 'numeric',
  month: 'short',
  timeZone: 'Asia/Bangkok',
})
const dayKey = new Intl.DateTimeFormat('en-CA', { dateStyle: 'short', timeZone: 'Asia/Bangkok' })

export function ReturnHeader({ backTo, onBack }: { backTo: string; onBack?: () => void }) {
  const back = useMemberBack(backTo, 'กลับไปรายการยืม')
  const help = useRef<HTMLDialogElement>(null)
  const button = 'tap grid size-12 shrink-0 place-items-center rounded-full bg-frost'
  return (
    <header className="mx-auto flex w-full max-w-[560px] items-center gap-2 px-4 pt-[max(16px,env(safe-area-inset-top))] pb-1">
      {onBack ? (
        <button className={button} type="button" aria-label="กลับไปแก้รูปอุปกรณ์" onClick={onBack}>
          <ChevronLeft aria-hidden size={21} />
        </button>
      ) : (
        <Link className={button} {...back}>
          <ChevronLeft aria-hidden size={21} />
        </Link>
      )}
      <h1 className="flex-1 text-center text-[28px] leading-9 font-bold">ใบคืนของ</h1>
      <button
        type="button"
        className={button}
        aria-label="ข้อมูลการคืนอุปกรณ์"
        aria-haspopup="dialog"
        onClick={() => help.current?.showModal()}
      >
        <Info aria-hidden size={19} />
      </button>
      <dialog ref={help} className="member-request-dialog" aria-label="ข้อมูลการคืนอุปกรณ์">
        <h2>ข้อมูลการคืนอุปกรณ์</h2>
        <p>
          ถ่ายรูปอย่างน้อยชิ้นละ 3 รูป แล้วถ่ายรูปที่จุดคืนก่อนกดยืนยัน ระบบจะบันทึกเวลาคืนและส่งหลักฐานให้ Staff ตรวจรับ
        </p>
        <form method="dialog" className="member-flow-actions">
          <button className="member-flow-primary">ปิด</button>
        </form>
      </dialog>
    </header>
  )
}

export function ReturnTicket({
  title,
  dueAt,
  startDay,
  count,
  member,
  submittedAt,
  detailsTo,
}: {
  title: string
  dueAt: number
  startDay?: number
  count: number
  member: boolean
  submittedAt?: number
  detailsTo?: string
}) {
  const currentTime = submittedAt ?? demoNow
  const minutesLeft = Math.ceil((dueAt - currentTime) / 60000)
  const dueToday = dayKey.format(currentTime) === dayKey.format(dueAt)
  const dueDay = Number(
    new Intl.DateTimeFormat('en', { day: 'numeric', timeZone: 'Asia/Bangkok' }).format(dueAt),
  )
  const start =
    startDay === undefined
      ? undefined
      : Date.parse(`2026-11-${String(startDay).padStart(2, '0')}T12:00:00+07:00`)
  return (
    <section aria-label="สรุปรายการคืน" className={`${card} relative px-[18px] pt-4 pb-[17px]`}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-[13px] text-ink-muted">
          {detailsTo ? (
            <Link to={detailsTo} aria-label={`รายละเอียดการยืม ${title}`} className="hover:underline">
              {title}
            </Link>
          ) : (
            title
          )}
        </p>
        <span
          className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold text-white ${member ? 'bg-accent' : 'bg-accent-strong'}`}
        >
          {member ? 'สมาชิก' : 'ผู้ยืม'}
        </span>
      </div>
      <div className="mt-3 flex items-end gap-3">
        <div>
          <p className="text-xs text-ink-muted">ยืมเมื่อ</p>
          <p className="text-[26px] leading-8 font-bold">
            {start === undefined ? '—' : dayFormat.format(start)}
          </p>
        </div>
        <div className="mb-3 flex flex-1 items-center" aria-hidden="true">
          <span className="flex-1 border-t-2 border-dashed border-[#e3e7f1]" />
          {startDay !== undefined && (
            <span className="rounded-full bg-[#e3e7f1] px-2.5 py-1 text-xs font-semibold">
              {Math.max(1, dueDay - startDay + 1)} วัน
            </span>
          )}
          <span className="flex-1 border-t-2 border-dashed border-[#e3e7f1]" />
        </div>
        <div className="text-right">
          <p className="text-xs text-ink-muted">
            คืนภายใน{dueToday ? 'วันนี้' : dayFormat.format(dueAt)}
          </p>
          <p className="text-[26px] leading-8 font-bold">{time(dueAt)}</p>
        </div>
      </div>
      <div className="relative mt-3 border-t-2 border-dashed border-[#e3e7f1]">
        <span
          aria-hidden
          className="absolute -top-[11px] -left-7 size-5 rounded-full bg-[#d7e3f8]"
        />
        <span
          aria-hidden
          className="absolute -top-[11px] -right-7 size-5 rounded-full bg-[#d4dcfa]"
        />
      </div>
      <div className="mt-3 flex items-center justify-between gap-2 text-sm">
        <span>อุปกรณ์ {count} ชิ้น</span>
        <span
          className={`inline-flex min-h-[30px] items-center gap-1 rounded-full px-3 text-[13px] font-semibold ${submittedAt !== undefined ? 'bg-tone-success-bg text-tone-success' : minutesLeft < 0 ? 'bg-tone-danger-bg text-tone-danger' : 'bg-accent text-white'}`}
        >
          {submittedAt === undefined && <Clock aria-hidden size={13} />}
          {submittedAt !== undefined
            ? `คืนแล้ว ${time(submittedAt)}`
            : minutesLeft < 0
              ? 'เกินกำหนด'
              : minutesLeft
                ? `เหลือ ${timeSpan(minutesLeft)}`
                : 'ครบกำหนดแล้ว'}
        </span>
      </div>
    </section>
  )
}

export function Steps({
  current,
  photosReady,
  placementReady,
  onChange,
}: {
  current: number
  photosReady?: boolean
  placementReady?: boolean
  onChange?: (step: number) => void
}) {
  return (
    <ol aria-label="ขั้นตอนคืนอุปกรณ์" className="mt-0.5 flex gap-1.5 text-sm font-semibold">
      {['ถ่ายรูป', 'วางของ', 'เสร็จ'].map((label, index) => {
        const complete =
          current === 2 ? index < 2 : index === 0 ? photosReady : index === 1 && placementReady
        const style = `flex min-h-10 w-full items-center justify-center gap-1.5 rounded-full ${index === current ? 'bg-accent text-white' : 'bg-frost-soft text-ink'}`
        const content = (
          <>
            <span
              aria-hidden
              className={`grid size-5 place-items-center rounded-full text-[11px] ${complete ? 'bg-tone-success-bg text-tone-success' : 'bg-white text-accent-strong'}`}
            >
              {complete ? <Check size={12} strokeWidth={2.6} /> : index + 1}
            </span>
            {label}
          </>
        )
        return (
          <li
            key={label}
            className="min-w-0 flex-1"
            aria-current={index === current ? 'step' : undefined}
          >
            {onChange && index < 2 ? (
              <button type="button" className={`tap ${style}`} onClick={() => onChange(index)}>
                {content}
              </button>
            ) : (
              <span className={style}>{content}</span>
            )}
          </li>
        )
      })}
    </ol>
  )
}

export function ActionArrow() {
  return (
    <span className="absolute right-1.5 grid size-[52px] place-items-center rounded-full bg-white text-accent group-disabled:bg-[#d5d9e5] group-disabled:text-[#4b5468]">
      <ArrowRight aria-hidden size={18} />
    </span>
  )
}

export function ReturnFooter({ children }: { children: ReactNode }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 mx-auto grid max-w-[560px] gap-2.5 px-4 pb-[calc(24px+env(safe-area-inset-bottom))]">
      {children}
    </div>
  )
}
