import type { ReactNode } from 'react'
import {
  ArrowLeftRight,
  Check,
  Camera,
  ChevronLeft,
  Clock,
  Info,
  LockKeyhole,
  MapPin,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useMemberBack } from '../../../utils/useMemberBack'
import { demoNow } from '../../borrowing/tracking'
import { time, timeSpan } from '../dropoff-display'

export const card = 'rounded-[28px] bg-white'
export const frame = 'mx-auto grid max-w-[560px] gap-3 px-4 pt-2.5 pb-32 text-ink'
export const action =
  'tap relative flex h-14 w-full items-center justify-center rounded-full bg-accent px-16 text-sm font-semibold text-white disabled:bg-[#e8ebf2] disabled:text-[#4b5468]'
const dayFormat = new Intl.DateTimeFormat('th-TH', {
  day: 'numeric',
  month: 'short',
  timeZone: 'Asia/Bangkok',
})
const dayKey = new Intl.DateTimeFormat('en-CA', { dateStyle: 'short', timeZone: 'Asia/Bangkok' })

export function ReturnHeader({
  backTo,
  onBack,
  onInfo,
  detailsTo,
}: {
  backTo: string
  onBack?: () => void
  onInfo?: () => void
  detailsTo?: string
}) {
  const back = useMemberBack(backTo, 'กลับไปรายการยืม')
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
      {onInfo ? (
        <button
          className={button}
          type="button"
          aria-label="หลักฐานการคืน"
          aria-haspopup="dialog"
          onClick={onInfo}
        >
          <Info aria-hidden size={19} />
        </button>
      ) : detailsTo ? (
        <Link className={button} to={detailsTo} aria-label="รายละเอียดการยืม">
          <Info aria-hidden size={19} />
        </Link>
      ) : (
        <span aria-hidden className="w-12 shrink-0" />
      )}
    </header>
  )
}

export function ReturnTicket({
  title,
  dueAt,
  startDay,
  count,
  member,
  progress,
  submittedAt,
  detailsTo,
}: {
  title: string
  dueAt: number
  startDay?: number
  count: number
  member: boolean
  progress?: string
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
        <span>{count} ชิ้น · 1 ชมรม</span>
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
          {progress && ` · ${progress}`}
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
  onFinish,
  onReview,
}: {
  current: number
  photosReady?: boolean
  placementReady?: boolean
  onChange?: (step: number) => void
  onFinish?: () => void
  onReview?: (step: number) => void
}) {
  return (
    <ol aria-label="ขั้นตอนคืนอุปกรณ์" className={`${card} flex px-3 py-3.5 text-xs font-semibold`}>
      {['ถ่ายรูป', 'วางของ', 'เสร็จ'].map((label, index) => {
        const complete =
          current === 2 ? index < 2 : index === 0 ? photosReady : index === 1 && placementReady
        const active = index === current
        const canFinish = photosReady && placementReady
        const Icon =
          complete || (index === 2 && (active || canFinish))
            ? Check
            : [Camera, MapPin, LockKeyhole][index]
        const style = `relative z-10 grid w-full justify-items-center gap-2 ${complete ? 'text-tone-success' : index === 2 && !active && !canFinish ? 'text-ink-muted' : 'text-accent-strong'}`
        const content = (
          <>
            <span
              aria-hidden
              className={`grid size-[50px] place-items-center rounded-full ${active ? 'bg-accent text-white ring-4 ring-accent-soft' : complete ? 'bg-tone-success-bg' : index === 2 && !canFinish ? 'border-2 border-dashed border-[#c2cadc] bg-sunken' : 'border-2 border-accent bg-accent-soft'}`}
            >
              <Icon size={18} strokeWidth={2.4} />
            </span>
            {label}
          </>
        )
        return (
          <li
            key={label}
            className="relative min-w-0 flex-1"
            aria-current={index === current ? 'step' : undefined}
          >
            {index < 2 && (
              <span
                aria-hidden
                className={`absolute top-6 left-[calc(50%+29px)] w-[calc(100%-58px)] border-t-2 border-dashed ${current === 2 ? 'border-tone-success' : index === 0 ? 'border-accent' : 'border-[#d4daea]'}`}
              />
            )}
            {onChange && index === 0 && (
              <button
                type="button"
                aria-label={current === 0 ? 'สลับไปวางของ' : 'สลับไปถ่ายรูป'}
                className="tap absolute top-6 left-full z-20 grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-accent"
                onClick={() => onChange(current === 0 ? 1 : 0)}
              >
                <span className="grid size-8 place-items-center rounded-full bg-accent-soft">
                  <ArrowLeftRight aria-hidden size={15} strokeWidth={2.4} />
                </span>
              </button>
            )}
            {current === 2 && index < 2 && onReview ? (
              <button
                type="button"
                aria-haspopup="dialog"
                className={`tap ${style}`}
                onClick={() => onReview(index)}
              >
                {content}
              </button>
            ) : onChange ? (
              <button
                type="button"
                className={`tap ${style}`}
                disabled={index === 2 && (!canFinish || !onFinish)}
                onClick={index === 2 ? onFinish : () => onChange(index)}
              >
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

export function ReturnFooter({ children }: { children: ReactNode }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 mx-auto grid max-w-[560px] gap-2.5 px-4 pb-[calc(24px+env(safe-area-inset-bottom))]">
      {children}
    </div>
  )
}
