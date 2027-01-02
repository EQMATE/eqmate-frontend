import StatusBadge from '../../../components/member/StatusBadge'
import type { ReactNode } from 'react'
import { ArrowRight, Check, ChevronLeft, ExternalLink, MapPin, Package, X } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import StaffContactCard from '../../../components/member/StaffContactCard'
import { cn } from '../../../utils/cn'
import { useMemberBack } from '../../../utils/useMemberBack'
import { getEquipment } from '../../equipment/catalog'
import { catalogCategory } from '../../equipment/catalog-filters'
import { cancellationHistoryFilter } from '../../returns/return-history'
import { approvedQuantity, getRequestLocation, type TrackedRequest } from '../tracking'

type Props = {
  request: TrackedRequest
  activityTitle: string
  backTo: string
  canChange: boolean
  cancelTo: string
  editTo: string
  reapplyTo: string
  submittedAt?: number
  cancelledAt?: number
  onUndo?: () => void
  undoError?: string
  children?: ReactNode
}

type Period = NonNullable<TrackedRequest['proposedPeriod']>

const iconButton = 'tap grid size-12 shrink-0 place-items-center rounded-full bg-white/70'
const primary =
  'tap flex h-[60px] items-center rounded-full bg-accent px-1.5 font-semibold text-white shadow-[0_10px_22px_#4f46e54d]'
const date = new Intl.DateTimeFormat('th-TH', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  timeZone: 'Asia/Bangkok',
})
const time = new Intl.DateTimeFormat('th-TH', {
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Asia/Bangkok',
})
const weekdays = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.']

function formatTimestamp(value?: number) {
  return value !== undefined && Number.isFinite(value)
    ? `${date.format(value)} ${time.format(value)} น.`
    : undefined
}

/** What the ticket says while Staff look at the request itself, a new time or a cancellation. */
function reviewText({ status, club }: TrackedRequest, reserved: number) {
  if (status === 'รอพิจารณาการแก้ไข')
    return {
      steps: ['ขอแก้เวลา', 'รอพิจารณา', 'รับของ'],
      waitingFor: 'Staff ตรวจเวลาใหม่',
      lead: 'กำหนดเดิมยังมีผลจนกว่าจะอนุมัติ',
      sent: 'ส่งคำขอแก้ไขเวลาแล้ว',
      current: `Staff ${club} กำลังพิจารณา`,
      currentNote: `สำรองเดิม ${reserved} ชิ้นคงอยู่`,
      next: 'ถ้าอนุมัติ จะเปลี่ยนเป็นเวลาใหม่',
      nextNote: 'ยังไม่สำรองช่วงใหม่ซ้ำจนกว่าชมรมยืนยัน',
    }
  if (status === 'รอตรวจสอบการยกเลิก')
    return {
      steps: ['ขอยกเลิก', 'รอตรวจสอบ', 'ยกเลิกแล้ว'],
      waitingFor: 'ชมรมตรวจสอบการยกเลิก',
      lead: 'ส่งคำขอยกเลิกแล้ว ยังไม่ถือว่ายกเลิก',
      sent: 'ส่งคำขอยกเลิกแล้ว',
      current: `${club} กำลังตรวจสอบ`,
      currentNote: `ตรวจว่ามีการส่งมอบอุปกรณ์หรือยัง · ยอดสำรอง ${reserved} ชิ้นคงอยู่`,
      next: 'ถ้ายกเลิกสำเร็จ จะคืนยอดสำรอง',
      nextNote: 'ระบบจะแจ้งผลให้ทราบ',
    }
  return {
    steps: ['ส่งคำขอ', 'รออนุมัติ', 'รับของ'],
    waitingFor: 'Staff อนุมัติ',
    lead: 'ส่งคำขอแล้ว ยังไม่ใช่การอนุมัติ',
    sent: 'ส่งคำขอแล้ว',
    current: `Staff ${club} กำลังพิจารณา`,
    currentNote: 'จะแจ้งเตือนทันทีเมื่อมีผล',
    next: 'ถ้าอนุมัติ จะได้นัดรับของ',
    nextNote: 'จุดรับและเวลาจะแจ้งพร้อมผลอนุมัติ',
  }
}

const sunken = 'mt-2 rounded-2xl bg-sunken px-3.5 py-2.5'

function PeriodRow({ label, period, accent }: { label: string; period: Period; accent?: boolean }) {
  const { day, start, returnDay, end } = period
  return (
    <div className="flex items-center justify-between gap-2.5">
      <dt className="text-[13px] leading-5 text-ink-muted">{label}</dt>
      <dd
        className={cn(
          'text-right text-[15px] leading-6 font-semibold',
          accent && 'text-accent-strong',
        )}
      >
        {day === returnDay
          ? `${day} พ.ย. ${start}–${end}`
          : `${day} พ.ย. ${start} – ${returnDay} พ.ย. ${end}`}
      </dd>
    </div>
  )
}

function PrimaryLink({
  to,
  children,
  state,
}: {
  to: string
  children: ReactNode
  state?: unknown
}) {
  return (
    <Link to={to} state={state} className={primary}>
      <span className="flex-1 pl-12 text-center">{children}</span>
      <span className="grid size-12 shrink-0 place-items-center rounded-full bg-white text-accent">
        <ArrowRight size={18} aria-hidden />
      </span>
    </Link>
  )
}

export function CancellationUndo({ onUndo }: { onUndo: () => void }) {
  return (
    <div className="mx-auto flex min-h-12 items-center gap-3.5 rounded-full bg-ink py-1.5 pr-2 pl-[18px] text-sm font-semibold text-white shadow-[0_10px_24px_#14183c4d]">
      <p role="status">ยกเลิกคำขอแล้ว</p>
      <button
        type="button"
        onClick={onUndo}
        className="tap inline-flex h-[34px] items-center rounded-full bg-white/15 px-3.5 text-[#c7d2fe]"
      >
        เลิกทำ
      </button>
    </div>
  )
}

export default function PendingRequestTicket({
  request,
  activityTitle,
  backTo,
  canChange,
  cancelTo,
  editTo,
  reapplyTo,
  submittedAt,
  cancelledAt,
  onUndo,
  undoError,
  children,
}: Props) {
  const back = useMemberBack(backTo, 'กลับไปที่การยืมของฉัน')
  const { state, search } = useLocation()
  const first = request.items[0]
  if (!first) return null

  const cancelled = request.status === 'ยกเลิกแล้ว'
  const byClub = request.cancellation?.state === 'settled' && request.cancellation.by === 'club'
  const returnDay = request.returnDay ?? first.returnDay ?? first.day
  const requested = request.items.map((item) => ({
    item,
    equipment: getEquipment(item.equipmentId),
  }))
  const quantity = requested.reduce((total, { item }) => total + item.quantity, 0)
  const equipmentSummary = requested
    .map(({ item, equipment }) => equipment?.name ?? item.equipmentId)
    .join(' + ')
  const dateLabel = (day: number) =>
    `${weekdays[new Date(Date.UTC(2026, 10, day)).getUTCDay()]} ${day} พ.ย.`
  const reserved = approvedQuantity(request)
  const text = reviewText(request, reserved)
  const editing = request.status === 'รอพิจารณาการแก้ไข'
  const cancelling = request.status === 'รอตรวจสอบการยกเลิก'
  const underReview = editing || cancelling
  const location = getRequestLocation(request)
  const asked = underReview ? '' : 'ขอ'
  const cancellationTime = formatTimestamp(cancelledAt)
  const cancellationReason = request.cancellation?.reason.trim()

  return (
    <div className="member-pending-ticket mx-auto flex min-h-dvh w-full max-w-[560px] flex-col font-thai text-ink">
      <header className="flex items-center gap-2 px-4 pt-4 pb-1">
        <Link {...back} className={iconButton}>
          <ChevronLeft size={20} aria-hidden />
        </Link>
        <h1 className="flex-1 text-center text-member-title">ใบคำขอ</h1>
        <span aria-hidden className="size-12 shrink-0" />
      </header>
      <div className="grid gap-3.5 px-4 pt-2.5 pb-8">
        <section
          aria-label="สรุปคำขอ"
          className="relative grid gap-3 rounded-[28px] bg-white px-[18px] pt-4 pb-3.5 shadow-[0_8px_24px_#1e286414]"
        >
          {cancelled && (
            <div className="-mx-[18px] -mt-4 flex items-center gap-3 rounded-t-[28px] bg-[#ffedeb] px-[18px] py-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[#b33432] text-white">
                <X size={24} strokeWidth={2.5} aria-hidden />
              </span>
              <div>
                <h2 className="text-[22px] leading-8 font-bold text-[#962623]">
                  {byClub ? 'ชมรมยกเลิกคำขอ' : 'คำขอถูกยกเลิกแล้ว'}
                </h2>
                <p className="text-sm leading-5 text-[#783c3b]">ไม่ต้องไปรับอุปกรณ์ · ไม่มีผลต่อคะแนน</p>
              </div>
            </div>
          )}
          <div className="flex items-center justify-between gap-2">
            <p className="min-w-0 text-[13px] text-ink-muted">
              {activityTitle} · {request.id}
            </p>
            <span className="inline-flex h-6 shrink-0 items-center rounded-full bg-accent px-2.5 text-xs font-semibold text-white">
              สมาชิก
            </span>
          </div>
          <div className={cn('flex items-end gap-2.5', cancelled && 'text-ink-muted')}>
            <div className="flex-1">
              <p className="text-xs text-ink-muted">
                {asked}รับ {dateLabel(first.day)}
              </p>
              <p
                className={cn(
                  'leading-8 font-semibold tracking-[-.01em]',
                  cancelled ? 'text-xl line-through decoration-1' : 'text-[26px]',
                )}
              >
                {first.start}
              </p>
            </div>
            <div className="flex min-w-10 flex-1 items-center gap-1 pb-1 before:flex-1 before:border-t-2 before:border-dashed before:border-[#e3e7f1] after:flex-1 after:border-t-2 after:border-dashed after:border-[#e3e7f1]">
              <span className="inline-flex h-[26px] shrink-0 items-center rounded-full bg-[#e3e7f1] px-2.5 text-xs font-semibold">
                {returnDay - first.day + 1} วัน
              </span>
            </div>
            <div className="flex-1 text-right">
              <p className="text-xs text-ink-muted">
                {asked}คืน {dateLabel(returnDay)}
              </p>
              <p
                className={cn(
                  'leading-8 font-semibold tracking-[-.01em]',
                  cancelled ? 'text-xl line-through decoration-1' : 'text-[26px]',
                )}
              >
                {first.end}
              </p>
            </div>
          </div>
          <div
            aria-hidden
            className="relative -mx-[18px] border-t-2 border-dashed border-[#e3e7f1] before:absolute before:-top-[11px] before:-left-2.5 before:size-5 before:rounded-full before:bg-[#d6e3f9] after:absolute after:-top-[11px] after:-right-2.5 after:size-5 after:rounded-full after:bg-[#d3dafb]"
          />
          <div className="flex items-center justify-between gap-2.5">
            <p className="min-w-0 text-sm">
              {equipmentSummary} · {quantity} ชิ้น
            </p>
            {!cancelled && <StatusBadge label={request.status} size="md" />}
          </div>
        </section>
        {!cancelled && (
          <>
            <ol aria-label="ขั้นตอนคำขอ" className="grid grid-cols-3 gap-1.5 text-sm font-semibold">
              <li className="flex h-10 items-center justify-center gap-1.5 rounded-full bg-white/60">
                <span className="grid size-5 place-items-center rounded-full bg-[#e2f3e6] text-[#1c6b36]">
                  <Check size={12} aria-hidden />
                </span>
                {text.steps[0]}
              </li>
              <li
                aria-current="step"
                className="flex h-10 items-center justify-center gap-1.5 rounded-full bg-accent text-white"
              >
                <span className="grid size-5 place-items-center rounded-full bg-white text-[11px] text-accent">
                  2
                </span>
                {text.steps[1]}
              </li>
              <li className="flex h-10 items-center justify-center gap-1.5 rounded-full bg-white/60 text-[#7b8499]">
                <span className="grid size-5 place-items-center rounded-full bg-[#f2f4fa] text-[11px]">
                  3
                </span>
                {text.steps[2]}
              </li>
            </ol>
            <div className="px-1 pt-0.5">
              <h2 className="text-[26px] leading-[34px] font-semibold tracking-[-.01em]">
                รอ
                <span className="font-normal text-[#7b8499]"> {text.waitingFor}</span>
              </h2>
              <p className="mt-1 text-sm leading-[21px] text-ink-muted">{text.lead}</p>
            </div>
          </>
        )}
        <ol aria-label="ความคืบหน้าคำขอ" className="overflow-hidden rounded-[26px] bg-white p-4">
          <li className="grid min-h-11 grid-cols-[24px_1fr] gap-3">
            <span className="flex flex-col items-center gap-0.5">
              <span className="grid size-6 place-items-center rounded-full bg-accent text-white">
                <Check size={13} aria-hidden />
              </span>
              <span className={cn('w-0.5 flex-1', cancelled ? 'bg-[#d4d9ee]' : 'bg-accent')} />
            </span>
            <div className="pb-3">
              <p className="text-[15px] leading-[21px] font-semibold">{text.sent}</p>
              {editing && request.proposedPeriod && (
                <dl className={sunken}>
                  <PeriodRow label="เดิม" period={{ ...first, returnDay }} />
                  <PeriodRow label="ขอใหม่" period={request.proposedPeriod} accent />
                </dl>
              )}
              {cancelling && (
                <dl className={sunken}>
                  <dt className="text-xs font-medium text-ink-muted">เหตุผลในการยกเลิก</dt>
                  <dd className="mt-0.5 text-[15px] leading-6 font-semibold whitespace-pre-wrap [overflow-wrap:anywhere]">
                    {cancellationReason || 'ไม่ได้ระบุเหตุผล'}
                  </dd>
                </dl>
              )}
              {submittedAt !== undefined && (
                <p className="text-[13px] leading-[19px] text-ink-muted">
                  {formatTimestamp(submittedAt)}
                </p>
              )}
            </div>
          </li>
          {cancelled ? (
            <li className="grid grid-cols-[24px_minmax(0,1fr)] gap-3">
              <span className="grid size-6 place-items-center rounded-full bg-[#b33432] text-white">
                <X size={13} aria-hidden />
              </span>
              <div>
                <p className="text-[15px] leading-[21px] font-semibold text-[#962623]">
                  {byClub ? `Staff ${request.club} ยกเลิกคำขอ` : 'คุณยกเลิกคำขอ'}
                </p>
                {cancellationTime && (
                  <p className="text-[13px] leading-5 text-ink-muted">{cancellationTime}</p>
                )}
                <dl className="my-2 rounded-2xl bg-sunken px-3.5 py-2.5">
                  <dt className="text-xs font-medium text-ink-muted">เหตุผลที่ยกเลิก</dt>
                  <dd className="mt-0.5 text-[15px] leading-6 font-semibold whitespace-pre-wrap [overflow-wrap:anywhere]">
                    {cancellationReason || 'ไม่ได้ระบุเหตุผล'}
                  </dd>
                </dl>
                {!byClub && (
                  <p className="mt-1 text-[13px] text-ink-muted">อุปกรณ์เปิดให้ผู้อื่นจองได้แล้ว</p>
                )}
              </div>
            </li>
          ) : (
            <>
              <li className="grid grid-cols-[24px_1fr] gap-3">
                <span className="flex flex-col items-center gap-0.5">
                  <span className="grid size-6 place-items-center rounded-full bg-accent">
                    <span className="size-3 rounded-full bg-white" />
                  </span>
                  <span className="w-0.5 flex-1 bg-[#d4d9ee]" />
                </span>
                <div className="pb-3">
                  <p className="text-[15px] leading-[21px] font-semibold">{text.current}</p>
                  <p className="text-[13px] leading-[19px] text-ink-muted">{text.currentNote}</p>
                </div>
              </li>
              <li className="grid grid-cols-[24px_1fr] gap-3 text-[#7b8499]">
                <span className="size-6 rounded-full border-2 border-[#d4d9ee]" />
                <div>
                  <p className="text-[15px] leading-[21px] font-semibold">{text.next}</p>
                  <p className="text-[13px] leading-[19px]">{text.nextNote}</p>
                </div>
              </li>
            </>
          )}
        </ol>
        <section aria-label="อุปกรณ์ที่ขอ" className="rounded-[26px] bg-white p-3.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[15px] font-semibold">อุปกรณ์ที่ขอ</h3>
            <p className="text-[13px] font-semibold text-ink-muted">
              {underReview
                ? `อนุมัติ ${reserved} จาก ${quantity} · สำรอง ${reserved} ชิ้น`
                : `${quantity} ชิ้น${cancelled ? '' : ' · รออนุมัติทั้งหมด'}`}
            </p>
          </div>
          <ul className="mt-3 grid divide-y divide-[#edf0f7]">
            {requested.map(({ item, equipment }, index) => (
              <li
                key={`${item.equipmentId}-${index}`}
                className="flex min-h-[52px] items-center gap-3 py-2.5 first:pt-0 last:pb-0"
              >
                <span className="grid size-[52px] shrink-0 place-items-center rounded-[16px] bg-[#f0f2f8]">
                  {equipment ? (
                    <img src={equipment.image} alt="" className="size-10 object-contain" />
                  ) : (
                    <Package size={23} aria-hidden />
                  )}
                </span>
                <span className="min-w-0 flex-1 font-semibold">
                  {equipment?.name ?? item.equipmentId}
                </span>
                <span className="inline-flex h-8 shrink-0 items-center rounded-full bg-[#f0f2f8] px-3 text-sm font-bold">
                  ×{item.quantity}
                </span>
              </li>
            ))}
          </ul>
          {underReview && (
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`}
              target="_blank"
              rel="noreferrer"
              className="tap mt-3 flex items-center gap-3 border-t border-[#edf0f7] pt-3"
            >
              <MapPin size={18} className="shrink-0 text-accent" aria-hidden />
              <span className="min-w-0 flex-1">
                <span className="block text-sm leading-5 font-semibold">จุดรับ–คืน</span>
                <span className="block text-[13px] leading-[19px] text-ink-muted">{location}</span>
              </span>
              <ExternalLink size={17} className="shrink-0 text-accent" aria-hidden />
            </a>
          )}
        </section>
        {request.purpose && (
          <section className="rounded-[26px] bg-white p-3.5">
            <h3 className="text-[15px] font-semibold">เหตุผลที่ขอยืม</h3>
            <p className="mt-1 text-sm text-ink-muted">{request.purpose}</p>
          </section>
        )}
        <StaffContactCard club={request.club} />
        {!cancelled && !underReview && !canChange && (
          <p className="rounded-2xl bg-white/60 p-3 text-sm text-ink-muted">
            เหลือเวลาน้อยกว่า 1 วัน จึงไม่สามารถแก้ไขหรือยกเลิกคำขอได้
          </p>
        )}
      </div>
      {underReview && (
        <div className="mt-auto grid gap-2.5 px-4 pb-[max(24px,env(safe-area-inset-bottom))]">
          <PrimaryLink
            to={`/member/activities/${request.activityId}`}
            state={{ fromRequest: request.id, search }}
          >
            ดูรายละเอียดกิจกรรม
          </PrimaryLink>
          {cancelling && (
            <Link
              to={`/member/history?filter=${encodeURIComponent(cancellationHistoryFilter)}`}
              className="tap grid h-[52px] place-items-center rounded-full bg-white font-semibold text-accent-strong ring-1 ring-inset ring-[#d4d9ee]"
            >
              {cancellationHistoryFilter}
            </Link>
          )}
        </div>
      )}
      {(cancelled || canChange) && (
        <div className="mt-auto grid gap-2.5 px-4 pb-[max(24px,env(safe-area-inset-bottom))]">
          {cancelled ? (
            <>
              {onUndo && <CancellationUndo onUndo={onUndo} />}
              {undoError && (
                <p role="alert" className="text-center text-sm text-[#a8231e]">
                  {undoError}
                </p>
              )}
              {byClub ? (
                <PrimaryLink
                  to={
                    requested[0].equipment
                      ? `/member/equipment?category=${encodeURIComponent(catalogCategory(requested[0].equipment))}`
                      : '/member/equipment'
                  }
                >
                  หาชิ้นอื่นที่ว่าง
                </PrimaryLink>
              ) : request.approved ? (
                <PrimaryLink to="/member/notifications">กลับไปหน้าแจ้งเตือน</PrimaryLink>
              ) : (
                <PrimaryLink
                  to={reapplyTo}
                  state={{
                    origin: 'catalog',
                    repeatId: request.id,
                    items: request.items.map(
                      ({ equipmentId, quantity, day, start, end, returnDay }) => ({
                        equipmentId,
                        quantity,
                        day,
                        start,
                        end,
                        returnDay: request.returnDay ?? returnDay ?? day,
                      }),
                    ),
                    reviewFields: {
                      title: activityTitle,
                      reason: request.purpose ?? '',
                      accepted: false,
                    },
                  }}
                >
                  ยืมอีกครั้ง
                </PrimaryLink>
              )}
            </>
          ) : (
            <div className="grid grid-cols-[2fr_3fr] gap-2">
              <Link
                to={cancelTo}
                replace
                state={state}
                className="tap grid h-[60px] place-items-center rounded-full bg-white px-2 text-center font-semibold text-[#a8231e] ring-[1.5px] ring-inset ring-[#ffbcb5]"
              >
                ยกเลิกคำขอ
              </Link>
              <PrimaryLink to={editTo}>
                <span className="inline-block translate-y-px">แก้ไขคำขอ</span>
              </PrimaryLink>
            </div>
          )}
        </div>
      )}
      {children}
    </div>
  )
}
