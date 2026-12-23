import { useId, useRef, useState } from 'react'
import { ArrowRight, Check, ChevronLeft, CircleX, Clock, Info, Package, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import MemberOriginLink from '../../../components/member/MemberOriginLink'
import StaffContactCard from '../../../components/member/StaffContactCard'
import { cn } from '../../../utils/cn'
import { useMemberBack } from '../../../utils/useMemberBack'
import { getEquipment, photographyClub, type Equipment } from '../../equipment/catalog'
import { minutesOfDay } from '../booking'
import { borrowingCaseQuery, type BorrowingCase } from '../booking-policy'
import { getRejectedRequestOptions } from '../rejected-request-options'
import type { TrackedRequest } from '../tracking'

type Props = {
  request: TrackedRequest
  activityTitle: string
  backTo: string
  backLabel: string
  scenario?: BorrowingCase
}

const iconButton = 'tap grid size-12 shrink-0 place-items-center rounded-full bg-white/70'
const weekdayLabels = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส']
const date = new Intl.DateTimeFormat('th-TH', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })
const bookingDate = (day: number) => new Date(Date.UTC(2026, 10, day))
const dateLabel = (day: number) => date.format(bookingDate(day))

function EquipmentThumb({ item, muted }: { item?: Equipment; muted?: boolean }) {
  return <span className={cn('grid size-[52px] shrink-0 place-items-center rounded-[16px] bg-[#f2f4fa]', muted && 'opacity-55')}>
    {item ? <img src={item.image} alt="" className="size-10 object-contain" /> : <Package size={22} aria-hidden />}
  </span>
}

export default function RejectedRequestTicket({ request, activityTitle, backTo, backLabel, scenario }: Props) {
  const [pickedDay, setPickedDay] = useState<number>()
  const back = useMemberBack(backTo, backLabel)
  const details = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const first = request.items[0]
  if (!first) return null

  const { days, alternatives, bookingPath } = getRejectedRequestOptions(request, scenario)
  const selectedDay = days.find(day => day.available && day.day === pickedDay)?.day
    ?? days.find(day => day.available && day.day > first.day)?.day
    ?? days.find(day => day.available)?.day
  const returnDay = request.returnDay ?? first.returnDay ?? first.day
  const durationMinutes = minutesOfDay(first.end) - minutesOfDay(first.start)
  const duration = returnDay > first.day ? `${returnDay - first.day + 1} วัน`
    : durationMinutes % 60 === 0 ? `${durationMinutes / 60} ชม.` : `${durationMinutes} นาที`
  const bookingState = {
    selectedDay,
    retryBooking: selectedDay === undefined ? undefined : { ...first, day: selectedDay, returnDay: undefined },
    retryFields: { title: activityTitle, reason: request.purpose ?? '', accepted: false },
  }
  const catalogSearch = borrowingCaseQuery(scenario, { date: bookingDate(first.day).toISOString().slice(0, 10) })

  return <div className="member-rejected-ticket mx-auto flex min-h-dvh w-full max-w-[560px] flex-col font-thai text-ink">
    <header className="flex items-center gap-2 px-4 pt-4 pb-1">
      <Link {...back} className={iconButton}><ChevronLeft size={20} aria-hidden /></Link>
      <h1 className="flex-1 text-center text-2xl leading-8 font-semibold">ใบคำขอ</h1>
      <button type="button" className={iconButton} aria-haspopup="dialog" aria-label="ดูรายละเอียดคำขอ" onClick={() => details.current?.showModal()}>
        <Info size={20} aria-hidden />
      </button>
    </header>
    <div className="grid gap-3.5 px-4 pt-2.5 pb-8">
      <section aria-label="สรุปคำขอ" className="grid gap-3 rounded-[28px] bg-white px-[18px] pt-4 pb-3.5 shadow-[0_8px_24px_#1e286414]">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[13px] text-ink-muted">{activityTitle} · {request.id}</p>
          <span className="inline-flex h-6 shrink-0 items-center rounded-full bg-accent px-2.5 text-xs font-semibold text-white">สมาชิก</span>
        </div>
        <div className="flex items-end gap-2.5">
          <div className="flex-1">
            <p className="text-xs text-ink-muted">รับ {dateLabel(first.day)}</p>
            <p className="text-[26px] leading-8 font-semibold tracking-[-.01em]">{first.start}</p>
          </div>
          <div className="flex min-w-10 flex-1 items-center gap-1 pb-1 before:flex-1 before:border-t-2 before:border-dashed before:border-[#e3e7f1] after:flex-1 after:border-t-2 after:border-dashed after:border-[#e3e7f1]">
            <span className="inline-flex h-[26px] shrink-0 items-center rounded-full bg-[#e3e7f1] px-2.5 text-xs font-semibold">{duration}</span>
          </div>
          <div className="flex-1 text-right">
            <p className="text-xs text-ink-muted">คืน {dateLabel(returnDay)}</p>
            <p className="text-[26px] leading-8 font-semibold tracking-[-.01em]">{first.end}</p>
          </div>
        </div>
        <div aria-hidden className="relative -mx-[18px] border-t-2 border-dashed border-[#e3e7f1] before:absolute before:-top-[11px] before:-left-2.5 before:size-5 before:rounded-full before:bg-[#d6e3f9] after:absolute after:-top-[11px] after:-right-2.5 after:size-5 after:rounded-full after:bg-[#d3dafb]" />
        <div className="flex items-center justify-between gap-2.5">
          <p className="min-w-0 text-sm">{request.items.map(item => `${getEquipment(item.equipmentId)?.name ?? item.equipmentId} ${item.quantity} ชิ้น`).join(' · ')}</p>
          <span className="inline-flex min-h-[30px] shrink-0 items-center gap-1.5 rounded-full bg-[#ffe3e1] px-3 text-[13px] font-semibold text-[#a8231e]"><CircleX size={14} aria-hidden />ปฏิเสธ</span>
        </div>
      </section>
      <ol aria-label="ขั้นตอนคำขอ" className="grid grid-cols-3 gap-1.5 text-sm font-semibold">
        <li className="flex h-10 items-center justify-center gap-1.5 rounded-full bg-white/60">
          <span className="grid size-5 place-items-center rounded-full bg-[#e2f3e6] text-[#1c6b36]"><Check size={12} aria-hidden /></span>ส่งคำขอ
        </li>
        <li aria-current="step" className="flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#ffe3e1] text-[#a8231e]">
          <span className="grid size-5 place-items-center rounded-full bg-[#a8231e] text-white"><X size={12} aria-hidden /></span>ปฏิเสธ
        </li>
        <li className="flex h-10 items-center justify-center gap-1.5 rounded-full bg-white/60 text-[#7b8499]">
          <span className="grid size-5 place-items-center rounded-full bg-[#f2f4fa] text-[11px]">3</span>รับของ
        </li>
      </ol>
      <div className="px-1 pt-0.5">
        <h2 className="text-[26px] leading-[34px] font-semibold">ไม่ได้<span className="font-normal text-[#7b8499]"> อนุมัติ</span></h2>
        <p className="mt-1 text-sm text-ink-muted">ไม่มีผลกับคะแนน</p>
      </div>
      <section aria-label="ผลการพิจารณา" className="grid gap-3 rounded-[26px] bg-white p-3.5">
        {request.items.map((item, index) => {
          const equipment = getEquipment(item.equipmentId)
          return <div key={`${item.equipmentId}-${index}`} className="flex items-center gap-3">
            <EquipmentThumb item={equipment} muted />
            <div className="min-w-0 flex-1">
              <p className="font-semibold leading-[22px]">{equipment?.name ?? item.equipmentId} ×{item.quantity}</p>
              <p className="text-xs text-ink-muted">{dateLabel(item.day)} · {item.start}–{item.end}</p>
            </div>
            <span className="inline-flex min-h-[26px] shrink-0 items-center rounded-full bg-[#ffe3e1] px-2.5 text-xs font-semibold text-[#a8231e]">ไม่อนุมัติ</span>
          </div>
        })}
        <div className="rounded-2xl bg-[#fff1f0] px-3.5 py-3">
          <p className="text-xs font-semibold text-[#a8231e]">เหตุผล</p>
          <p className="mt-0.5 text-[15px] leading-[22px] font-semibold">{request.rejectionReason ?? 'คำขอนี้ไม่ได้รับอนุมัติ'}</p>
          <p className="mt-1.5 text-xs text-ink-muted">Staff {request.club}</p>
        </div>
      </section>
      {days.length > 0 && <section aria-label="ยืมวันอื่น" className="grid gap-3 rounded-[26px] bg-white p-3.5">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-semibold">ยืมวันอื่น</h2>
          <p className="text-xs text-ink-muted">พ.ย. 2569</p>
        </div>
        <div role="group" aria-label="เลือกวัน" className="grid grid-cols-7 gap-1">
          {days.map(({ day, available }) => {
            const active = day === selectedDay
            const original = day === first.day
            return <button key={day} type="button" disabled={!available} aria-pressed={active}
              aria-label={`${dateLabel(day)} ${available ? 'ว่าง' : 'เต็ม'}`} onClick={() => setPickedDay(day)}
              className={cn('tap flex h-16 min-w-0 flex-col items-center justify-center gap-px rounded-2xl', active
                ? 'bg-accent text-white shadow-[0_6px_14px_#4f46e548]' : available ? 'bg-[#f5f6fb] ring-1 ring-inset ring-[#e3e6f5]' : 'text-[#b4bacb]')}>
              <span className="text-[11px] opacity-75">{weekdayLabels[bookingDate(day).getUTCDay()]}</span>
              <span className={cn('text-lg leading-[22px] font-bold', !available && 'line-through')}>{day}</span>
              <span className={cn('text-[10px] font-semibold', active ? 'text-[#c7d2fe]' : original ? 'text-[#a8231e]' : available && 'text-[#1c6b36]')}>
                {original ? 'วันเดิม' : available ? 'ว่าง' : 'เต็ม'}
              </span>
            </button>
          })}
        </div>
        <div className="flex items-center gap-2.5 rounded-2xl bg-[#f5f6fb] px-3 py-2.5">
          <Clock size={18} aria-hidden className="shrink-0 text-accent" />
          <p className="flex-1 text-sm"><strong>{first.start} – {first.end} น.</strong> <span className="text-ink-muted">· เวลาเดิม</span></p>
          <MemberOriginLink to={bookingPath} state={bookingState} className="tap shrink-0 text-[13px] font-semibold text-accent">เปลี่ยน</MemberOriginLink>
        </div>
      </section>}
      <section aria-label="ยืมจากชมรมอื่น" className="rounded-[26px] bg-white px-3.5 pt-3.5 pb-1">
        <div className="flex items-baseline justify-between gap-2 pb-2">
          <h2 className="font-semibold">หรือยืมจากชมรมอื่น</h2>
          {alternatives.length > 0 && <p className="text-xs text-ink-muted">ว่าง {first.day} พ.ย.</p>}
        </div>
        {alternatives.map(item => <MemberOriginLink key={item.id} to={`/member/equipment/${item.id}${borrowingCaseQuery(scenario)}`} state={{ catalogSearch }}
          className="tap flex items-center gap-3 border-t border-[#eef0f6] py-2.5">
          <EquipmentThumb item={item} />
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-semibold">{item.name}</span>
            <span className="block text-xs text-ink-muted">{item.club ?? photographyClub}</span>
          </span>
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent-soft text-xs font-semibold text-accent-strong">ดู</span>
        </MemberOriginLink>)}
        {!alternatives.length && <p className="border-t border-[#eef0f6] py-3 text-sm text-ink-muted">ไม่พบอุปกรณ์ที่ว่างในช่วงเวลาเดิม</p>}
      </section>
      <p className="-mt-0.5 px-1 text-xs leading-[18px] text-ink-muted">ว่างไม่ได้แปลว่าได้ยืม ต้องให้ Staff อนุมัติใหม่ทุกครั้ง</p>
      <StaffContactCard club={request.club} />
    </div>
    <div className="mt-auto grid gap-2 px-4 pb-[max(24px,env(safe-area-inset-bottom))]">
      <MemberOriginLink to={bookingPath} state={bookingState}
        className="tap flex min-h-[60px] items-center rounded-full bg-accent px-1.5 font-semibold text-white shadow-[0_10px_22px_#4f46e54d]">
        <span className="flex-1 pl-12 text-center">{selectedDay === undefined ? days.length ? 'เลือกวันและเวลาที่ว่าง' : 'เลือกอุปกรณ์เพื่อยืมใหม่' : `ขอยืมใหม่ · ${dateLabel(selectedDay)}`}</span>
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-white text-accent"><ArrowRight size={18} aria-hidden /></span>
      </MemberOriginLink>
    </div>
    <dialog ref={details} className="member-request-dialog" aria-labelledby={titleId}>
      <h2 id={titleId}>รายละเอียดคำขอ</h2>
      <p>{activityTitle} · {request.id}</p>
      <p>{request.club}</p>
      {request.purpose && <p>{request.purpose}</p>}
      <form method="dialog" className="member-flow-actions"><button type="submit">ปิด</button></form>
    </dialog>
  </div>
}
