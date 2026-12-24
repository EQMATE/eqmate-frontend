import { useId, useRef } from 'react'
import {
  ArrowRight,
  Building2,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleEllipsis,
  CircleX,
  Clock,
  FileText,
  Info,
  Layers,
  Lock,
  Package,
  Pencil,
  Phone,
  UserPlus,
  X,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import MemberOriginLink from '../../../components/member/MemberOriginLink'
import StaffContactCard from '../../../components/member/StaffContactCard'
import { cn } from '../../../utils/cn'
import { useMemberBack } from '../../../utils/useMemberBack'
import { clubs, isClubMember } from '../../clubs/club-directory'
import { catalogCategory } from '../../equipment/catalog-filters'
import { borrowingAccess } from '../guest-policy'
import { getEquipment, photographyClub, type Equipment } from '../../equipment/catalog'
import { minutesOfDay } from '../booking'
import { borrowingCaseQuery, type BorrowingCase } from '../booking-policy'
import { getRejectedRequestOptions } from '../rejected-request-options'
import { getRejectedRequestReasons } from '../rejected-request-reasons'
import type { TrackedRequest } from '../tracking'

type Props = {
  request: TrackedRequest
  activityTitle: string
  backTo: string
  backLabel: string
  scenario?: BorrowingCase
}

const iconButton = 'tap grid size-12 shrink-0 place-items-center rounded-full bg-white/70'
const reasonIcons = {
  calendar: CalendarDays,
  layers: Layers,
  lock: Lock,
  file: FileText,
  clock: Clock,
  other: CircleEllipsis,
}
const decisionDate = new Intl.DateTimeFormat('th-TH', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Asia/Bangkok',
})
const date = new Intl.DateTimeFormat('th-TH', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
})
const bookingDate = (day: number) => new Date(Date.UTC(2026, 10, day))
const dateLabel = (day: number) => date.format(bookingDate(day))

function EquipmentThumb({ item, muted }: { item?: Equipment; muted?: boolean }) {
  return (
    <span
      className={cn(
        'grid size-[52px] shrink-0 place-items-center rounded-[16px] bg-[#f2f4fa]',
        muted && 'opacity-55',
      )}
    >
      {item ? (
        <img src={item.image} alt="" className="size-10 object-contain" />
      ) : (
        <Package size={22} aria-hidden />
      )}
    </span>
  )
}

export default function RejectedRequestTicket({
  request,
  activityTitle,
  backTo,
  backLabel,
  scenario,
}: Props) {
  const back = useMemberBack(backTo, backLabel)
  const details = useRef<HTMLDialogElement>(null)
  const staffDialog = useRef<HTMLDialogElement>(null)
  const alternativeDialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const alternativeId = useId()
  const first = request.items[0]
  if (!first) return null

  const { days, alternatives, bookingPath } = getRejectedRequestOptions(request, scenario)
  const { reasons, details: staffNote, followUps, crossClub } = getRejectedRequestReasons(request)
  const availableDays = days.filter((day) => day.available)
  const selectedDay = availableDays.find((day) => day.day > first.day)?.day ?? availableDays[0]?.day
  const returnDay = request.returnDay ?? first.returnDay ?? first.day
  const durationMinutes = minutesOfDay(first.end) - minutesOfDay(first.start)
  const duration =
    returnDay > first.day
      ? `${returnDay - first.day + 1} วัน`
      : durationMinutes % 60 === 0
        ? `${durationMinutes / 60} ชม.`
        : `${durationMinutes} นาที`
  const retryFields = { title: activityTitle, reason: request.purpose ?? '', accepted: false }
  const dateState = {
    selectedDay,
    retryBooking:
      selectedDay === undefined ? undefined : { ...first, day: selectedDay, returnDay: undefined },
    retryFields,
  }
  const equipment = getEquipment(first.equipmentId)
  const club = clubs.find((club) => club.name === request.club)
  const catalogSearch = borrowingCaseQuery(scenario, {
    date: bookingDate(first.day).toISOString().slice(0, 10),
  })
  const canRetry =
    request.items.length === 1 &&
    returnDay === first.day &&
    borrowingAccess(first.equipmentId) !== 'blocked'

  type Action = { label: string; description?: string; primary?: string; icon: typeof Phone } & (
    { to: string; state?: object } | { dialog: 'alternatives' | 'staff' }
  )
  const actions = {
    date: {
      label: 'เลือกวันอื่น',
      primary: 'เลือกวันใหม่',
      icon: CalendarDays,
      description: availableDays.length
        ? `ว่าง ${availableDays.map(({ day }) => dateLabel(day)).join(' · ')}`
        : 'ตรวจสอบวันและเวลาที่ว่าง',
      to: canRetry ? bookingPath : '/member/equipment' + borrowingCaseQuery(scenario),
      state: dateState,
    },
    alternative: {
      label: 'ยืมจากชมรมอื่น',
      icon: Building2,
      description: alternatives.length
        ? `มี ${new Set(alternatives.map((item) => item.club ?? photographyClub)).size} ชมรมที่มีอุปกรณ์ว่าง ${dateLabel(first.day)}`
        : 'ค้นหาอุปกรณ์ที่ใช้แทนได้',
      dialog: 'alternatives',
    },
    loans: {
      label: 'ดูของที่ยืมอยู่',
      primary: 'ดูของที่ยืมอยู่',
      icon: Package,
      description: 'ตรวจสอบจำนวนและกำหนดคืน',
      to: '/member/borrowings',
    },
    memberClubs: {
      label: 'ยืมจากชมรมที่คุณเป็นสมาชิก',
      primary: 'ดูในชมรมของฉัน',
      icon: Building2,
      description: 'ค้นหาอุปกรณ์ในชมรมของคุณ',
      to:
        '/member/equipment' +
        borrowingCaseQuery(scenario, {
          scope: 'member',
          category: equipment ? catalogCategory(equipment) : '',
        }),
    },
    join: {
      label: `ขอเข้าร่วม${request.club}`,
      icon: UserPlus,
      description: 'ดูวิธีสมัครสมาชิก',
      to: `/member/clubs${club ? `/${club.id}` : ''}${borrowingCaseQuery(scenario)}`,
    },
    edit: {
      label: 'แก้ไขคำขอแล้วส่งใหม่',
      primary: 'แก้ไขคำขอ',
      icon: Pencil,
      description: canRetry ? 'ข้อมูลเดิมกรอกไว้ให้แล้ว' : 'เลือกอุปกรณ์เพื่อส่งคำขอใหม่',
      to: canRetry ? bookingPath : '/member/equipment' + borrowingCaseQuery(scenario),
      state: canRetry ? { retryBooking: first, retryFields } : undefined,
    },
    return: {
      label: 'คืนของที่ค้างอยู่',
      primary: 'คืนของที่ค้าง',
      icon: Package,
      description: 'เปิดรายการยืมเพื่อเริ่มคืนอุปกรณ์',
      to: '/member/borrowings',
    },
    phone: {
      label: 'โทรถาม Staff',
      icon: Phone,
      description: `Staff ${request.club}`,
      dialog: 'staff',
    },
  } satisfies Record<(typeof followUps)[number], Action>
  const primary: Action | undefined = followUps
    .map((key) => actions[key])
    .find((action) => 'primary' in action)
  const external = crossClub || !isClubMember(request.club)

  return (
    <div className="member-rejected-ticket mx-auto flex min-h-dvh w-full max-w-[560px] flex-col bg-[linear-gradient(168deg,#dceef4_0%,#d6e3f9_38%,#d2dbfb_72%,#d3d9fc_100%)] font-thai text-ink">
      <header className="flex items-center gap-2 px-4 pt-4 pb-1">
        <Link {...back} className={iconButton}>
          <ChevronLeft size={20} aria-hidden />
        </Link>
        <h1 className="flex-1 text-center text-2xl leading-8 font-semibold">ใบคำขอ</h1>
        <button
          type="button"
          className={iconButton}
          aria-haspopup="dialog"
          aria-label="ดูรายละเอียดคำขอ"
          onClick={() => details.current?.showModal()}
        >
          <Info size={20} aria-hidden />
        </button>
      </header>
      <div className="grid gap-3.5 px-4 pt-2.5 pb-8">
        <section
          aria-label="สรุปคำขอ"
          className="grid gap-3 rounded-[28px] bg-white px-[18px] pt-4 pb-3.5 shadow-[0_8px_24px_#1e286414]"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-[13px] text-ink-muted">
              {activityTitle} · {request.id}
            </p>
            <span
              className={cn(
                'inline-flex h-6 shrink-0 items-center rounded-full px-2.5 text-xs font-semibold',
                external ? 'bg-[#fff0d5] text-[#854d0e]' : 'bg-accent text-white',
              )}
            >
              {external ? 'ข้ามชมรม' : 'สมาชิก'}
            </span>
          </div>
          <div className="flex items-end gap-2.5">
            <div className="flex-1">
              <p className="text-xs text-ink-muted">รับ {dateLabel(first.day)}</p>
              <p className="text-[26px] leading-8 font-semibold tracking-[-.01em]">{first.start}</p>
            </div>
            <div className="flex min-w-10 flex-1 items-center gap-1 pb-1 before:flex-1 before:border-t-2 before:border-dashed before:border-[#e3e7f1] after:flex-1 after:border-t-2 after:border-dashed after:border-[#e3e7f1]">
              <span className="inline-flex h-[26px] shrink-0 items-center rounded-full bg-[#e3e7f1] px-2.5 text-xs font-semibold">
                {duration}
              </span>
            </div>
            <div className="flex-1 text-right">
              <p className="text-xs text-ink-muted">คืน {dateLabel(returnDay)}</p>
              <p className="text-[26px] leading-8 font-semibold tracking-[-.01em]">{first.end}</p>
            </div>
          </div>
          <div
            aria-hidden
            className="relative -mx-[18px] border-t-2 border-dashed border-[#e3e7f1] before:absolute before:-top-[11px] before:-left-2.5 before:size-5 before:rounded-full before:bg-[#d6e3f9] after:absolute after:-top-[11px] after:-right-2.5 after:size-5 after:rounded-full after:bg-[#d3dafb]"
          />
          <div className="flex items-center justify-between gap-2.5">
            <p className="min-w-0 text-sm">
              {request.items
                .map(
                  (item) =>
                    `${getEquipment(item.equipmentId)?.name ?? item.equipmentId} ${item.quantity} ชิ้น`,
                )
                .join(' · ')}
            </p>
            <span className="inline-flex min-h-[30px] shrink-0 items-center gap-1.5 rounded-full bg-[#ffe3e1] px-3 text-[13px] font-semibold text-[#a8231e]">
              <CircleX size={14} aria-hidden />
              ปฏิเสธ
            </span>
          </div>
        </section>
        <ol aria-label="ขั้นตอนคำขอ" className="grid grid-cols-3 gap-1.5 text-sm font-semibold">
          <li className="flex h-10 items-center justify-center gap-1.5 rounded-full bg-white/60">
            <span className="grid size-5 place-items-center rounded-full bg-[#e2f3e6] text-[#1c6b36]">
              <Check size={12} aria-hidden />
            </span>
            ส่งคำขอ
          </li>
          <li
            aria-current="step"
            className="flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#ffe3e1] text-[#a8231e]"
          >
            <span className="grid size-5 place-items-center rounded-full bg-[#a8231e] text-white">
              <X size={12} aria-hidden />
            </span>
            ปฏิเสธ
          </li>
          <li className="flex h-10 items-center justify-center gap-1.5 rounded-full bg-white/60 text-[#7b8499]">
            <span className="grid size-5 place-items-center rounded-full bg-[#f2f4fa] text-[11px]">
              3
            </span>
            รับของ
          </li>
        </ol>
        <div className="px-1 pt-0.5">
          <h2 className="text-[26px] leading-[34px] font-semibold">
            ไม่ได้<span className="font-normal text-[#7b8499]"> อนุมัติ</span>
          </h2>
          <p className="mt-1 text-sm text-ink-muted">ไม่มีผลกับคะแนน</p>
        </div>
        <section aria-label="ผลการพิจารณา" className="grid gap-3 rounded-[26px] bg-white p-3.5">
          {request.items.map((item, index) => {
            const equipment = getEquipment(item.equipmentId)
            return (
              <div key={`${item.equipmentId}-${index}`} className="flex items-center gap-3">
                <EquipmentThumb item={equipment} muted />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold leading-[22px]">
                    {equipment?.name ?? item.equipmentId} ×{item.quantity}
                  </p>
                  <p className="text-xs text-ink-muted">
                    {dateLabel(item.day)} · {item.start}–{item.end}
                  </p>
                </div>
                <span className="inline-flex min-h-[26px] shrink-0 items-center rounded-full bg-[#ffe3e1] px-2.5 text-xs font-semibold text-[#a8231e]">
                  ไม่อนุมัติ
                </span>
              </div>
            )
          })}
          <div className="rounded-[18px] bg-[#fff1f0] px-3.5 py-3">
            <p className="text-xs font-semibold text-[#a8231e]">
              เหตุผล{reasons.length > 1 ? ` · ${reasons.length} ข้อ` : ''}
            </p>
            <ul className="mt-2.5 grid gap-2">
              {reasons.map(({ title, description, icon }) => {
                const Icon = reasonIcons[icon]
                return (
                  <li key={title} className="flex items-start gap-2.5">
                    <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-white text-[#a8231e]">
                      <Icon size={16} aria-hidden />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[15px] leading-[22px] font-semibold">{title}</p>
                      {description && (icon !== 'other' || staffNote) && (
                        <p className="text-[13px] text-ink-muted">{description}</p>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
            {staffNote && (
              <div className="mt-3 border-t border-[#f7d6d3] pt-2.5">
                <p className="text-xs text-ink-muted">รายละเอียดจาก Staff</p>
                <p className="mt-1 text-sm whitespace-pre-line [overflow-wrap:anywhere]">
                  {staffNote}
                </p>
              </div>
            )}
            <p className="mt-3 text-xs text-ink-muted">
              Staff {request.club}
              {request.rejectedAt && ` · ${decisionDate.format(request.rejectedAt)} น.`}
            </p>
          </div>
        </section>
        <section aria-label="ทำต่อได้" className="rounded-[26px] bg-white px-3.5 pt-3.5 pb-1">
          <h2 className="pb-1.5 font-semibold">ทำต่อได้</h2>
          {followUps.map((key) => {
            const action: Action = actions[key]
            const { icon: Icon, label, description } = action
            const className =
              'tap flex w-full items-center gap-3 border-t border-[#e9edf5] py-3 text-left'
            const content = (
              <>
                <span className="grid size-11 shrink-0 place-items-center rounded-[14px] bg-[#edf0ff] text-accent">
                  <Icon size={17} aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] leading-[22px] font-semibold">{label}</span>
                  {description && (
                    <span className="block text-xs text-ink-muted">{description}</span>
                  )}
                </span>
                <ChevronRight size={16} className="shrink-0 text-[#8e9ab0]" aria-hidden />
              </>
            )
            return 'to' in action ? (
              <MemberOriginLink key={key} to={action.to} state={action.state} className={className}>
                {content}
              </MemberOriginLink>
            ) : (
              <button
                key={key}
                type="button"
                aria-haspopup="dialog"
                className={className}
                onClick={() => {
                  const dialog = action.dialog === 'staff' ? staffDialog : alternativeDialog
                  dialog.current?.showModal()
                }}
              >
                {content}
              </button>
            )
          })}
        </section>
        <StaffContactCard club={request.club} dialogRef={staffDialog} />
      </div>
      {primary && 'to' in primary && (
        <div className="mt-auto px-4 pt-3 pb-[max(22px,env(safe-area-inset-bottom))]">
          <MemberOriginLink
            to={primary.to}
            state={primary.state}
            className="tap flex min-h-[60px] items-center rounded-full bg-accent px-1.5 font-semibold text-white shadow-[0_10px_22px_#4f46e54d]"
          >
            <span className="flex-1 pl-12 text-center">{primary.primary}</span>
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-white text-accent">
              <ArrowRight size={18} aria-hidden />
            </span>
          </MemberOriginLink>
        </div>
      )}
      <dialog
        ref={alternativeDialog}
        className="member-request-dialog"
        aria-labelledby={alternativeId}
      >
        <h2 id={alternativeId}>ยืมจากชมรมอื่น</h2>
        {alternatives.length ? (
          alternatives.map((item) => (
            <MemberOriginLink
              key={item.id}
              to={`/member/equipment/${item.id}${borrowingCaseQuery(scenario)}`}
              state={{ catalogSearch }}
              className="tap flex items-center gap-3 border-t border-[#eef0f6] py-2.5"
            >
              <EquipmentThumb item={item} />
              <span className="flex-1">
                <span className="block font-semibold">{item.name}</span>
                <span className="block text-xs text-ink-muted">{item.club ?? photographyClub}</span>
              </span>
              <ChevronRight size={16} aria-hidden />
            </MemberOriginLink>
          ))
        ) : (
          <p>ไม่พบอุปกรณ์ที่ว่างในช่วงเวลาเดิม</p>
        )}
        <div className="member-flow-actions">
          <MemberOriginLink to={`/member/equipment${catalogSearch}`}>ค้นหาอุปกรณ์</MemberOriginLink>
        </div>
        <form method="dialog" className="member-flow-actions">
          <button type="submit">ปิด</button>
        </form>
      </dialog>
      <dialog ref={details} className="member-request-dialog" aria-labelledby={titleId}>
        <h2 id={titleId}>รายละเอียดคำขอ</h2>
        <p>
          {activityTitle} · {request.id}
        </p>
        <p>{request.club}</p>
        {request.purpose && <p>{request.purpose}</p>}
        <form method="dialog" className="member-flow-actions">
          <button type="submit">ปิด</button>
        </form>
      </dialog>
    </div>
  )
}
