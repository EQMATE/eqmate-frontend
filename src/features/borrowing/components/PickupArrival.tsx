import type { ReactNode } from 'react'
import { ArrowRight, Check, ChevronLeft, Clock, ExternalLink, Info, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import mapImage from '../../../assets/member/pickup-map.svg'
import shelfImage from '../../../assets/member/pickup-shelf.svg'
import StaffContactCard from '../../../components/member/StaffContactCard'
import { useMemberBack } from '../../../utils/useMemberBack'
import { getEquipment } from '../../equipment/catalog'
import { getRequestLocation, type TrackedRequest } from '../tracking'

type TicketProps = {
  request: TrackedRequest
  activityTitle: string
  backTo: string
  step: 1 | 2 | 3
  children: ReactNode
  footer?: ReactNode
}

const iconButton = 'tap grid size-12 shrink-0 place-items-center rounded-full bg-white/70'
const steps = ['ไปจุดรับ', 'ตรวจของ', 'เสร็จ']
const dayLabel = (day: number) => `${day} พ.ย.`

export function PickupTicket({
  request,
  activityTitle,
  backTo,
  step,
  children,
  footer,
}: TicketProps) {
  const back = useMemberBack(backTo, step === 2 ? 'กลับไปที่จุดรับของ' : 'ย้อนกลับหน้าแรก')
  const first = request.items[0]
  if (!first) return null

  const returnDay = request.returnDay ?? first.returnDay ?? first.day
  const equipment = request.items.flatMap((item) => {
    const quantity = request.approved?.[item.equipmentId] ?? item.quantity
    return quantity > 0
      ? [`${getEquipment(item.equipmentId)?.name ?? item.equipmentId} ${quantity} ชิ้น`]
      : []
  })

  return (
    <div className="member-pickup-arrival mx-auto flex min-h-dvh w-full max-w-[560px] flex-col font-thai text-ink">
      <header className="flex items-center gap-2 px-4 pt-4 pb-1">
        <Link {...back} className={iconButton}>
          <ChevronLeft size={20} aria-hidden />
        </Link>
        <h1 className="flex-1 text-center text-2xl leading-8 font-semibold">ใบรับของ</h1>
        <Link
          to={`/member/borrowings/${request.id}`}
          aria-label="ดูรายละเอียดคำขอ"
          className={iconButton}
        >
          <Info size={20} aria-hidden />
        </Link>
      </header>
      <div className="grid gap-3.5 px-4 pt-2.5 pb-8">
        <section
          aria-label="รายการที่จะรับ"
          className="grid gap-3 rounded-[28px] bg-white px-[18px] pt-4 pb-3.5 shadow-[0_8px_24px_#1e286414]"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-[13px] text-ink-muted">
              {activityTitle} · {request.id}
            </p>
            <span className="inline-flex h-6 shrink-0 items-center rounded-full bg-accent px-2.5 text-xs font-semibold text-white">
              สมาชิก
            </span>
          </div>
          <div className="flex items-end gap-2.5">
            <div className="flex-1">
              <p className="text-xs text-ink-muted">รับ {dayLabel(first.day)}</p>
              <p className="text-[26px] leading-8 font-semibold tracking-[-.01em]">{first.start}</p>
            </div>
            <div className="flex flex-1 items-center gap-1 pb-1 before:flex-1 before:border-t-2 before:border-dashed before:border-[#e3e7f1] after:flex-1 after:border-t-2 after:border-dashed after:border-[#e3e7f1]">
              <span className="shrink-0 rounded-full bg-[#e3e7f1] px-2.5 py-1 text-xs font-semibold">
                {returnDay - first.day + 1} วัน
              </span>
            </div>
            <div className="flex-1 text-right">
              <p className="text-xs text-ink-muted">คืนภายใน {first.end}</p>
              <p className="text-[26px] leading-8 font-semibold tracking-[-.01em]">
                {dayLabel(returnDay)}
              </p>
            </div>
          </div>
          <div
            aria-hidden="true"
            className="relative -mx-[18px] border-t-2 border-dashed border-[#e3e7f1] before:absolute before:-top-[11px] before:-left-2.5 before:size-5 before:rounded-full before:bg-[#d6e3f9] after:absolute after:-top-[11px] after:-right-2.5 after:size-5 after:rounded-full after:bg-[#d3dafb]"
          />
          <div className="flex items-center justify-between gap-2 text-sm">
            <p className="min-w-0 flex-1">{equipment.join(' · ')}</p>
            {step === 3 ? (
              <span className="inline-flex min-h-[30px] shrink-0 items-center gap-1.5 rounded-full bg-[#e2f3e6] px-3 text-[13px] font-semibold text-[#1c6b36]">
                <Clock size={14} aria-hidden />
                คืน {dayLabel(returnDay)}
              </span>
            ) : (
              request.pickupUntil && (
                <span className="inline-flex min-h-[30px] items-center gap-1.5 rounded-full bg-accent px-3 text-[13px] font-semibold text-white">
                  <Clock size={14} aria-hidden />
                  รับได้ถึง {request.pickupUntil} น.
                </span>
              )
            )}
          </div>
        </section>
        <ol aria-label="ขั้นตอนรับของ" className="grid grid-cols-3 gap-1.5">
          {steps.map((label, index) => {
            const active = index + 1 === step
            const completed = index + 1 < step
            return (
              <li
                key={label}
                aria-current={active ? 'step' : undefined}
                className={`flex h-10 items-center justify-center gap-1.5 rounded-full text-sm font-semibold ${active ? 'bg-accent text-white' : completed ? 'bg-white/60 text-ink' : 'bg-white/60 text-ink-muted'}`}
              >
                <span
                  className={`grid size-5 place-items-center rounded-full text-[11px] ${active ? 'bg-white text-accent' : completed ? 'bg-[#e2f3e6] text-[#1c6b36]' : 'bg-[#f2f4fa]'}`}
                >
                  {completed ? <Check size={12} aria-hidden /> : index + 1}
                </span>
                {label}
              </li>
            )
          })}
        </ol>
        {children}
      </div>
      {footer && (
        <div className="mt-auto grid gap-2 px-4 pb-[max(24px,env(safe-area-inset-bottom))]">
          {footer}
        </div>
      )}
    </div>
  )
}

export default function PickupArrival({
  request,
  activityTitle,
  nextTo,
  backTo,
}: Pick<TicketProps, 'request' | 'activityTitle' | 'backTo'> & { nextTo: string }) {
  const location = getRequestLocation(request)
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`
  return (
    <PickupTicket
      request={request}
      activityTitle={activityTitle}
      backTo={backTo}
      step={1}
      footer={
        <>
          <Link
            to={nextTo}
            className="tap flex h-[60px] items-center rounded-full bg-accent px-1.5 font-semibold text-white shadow-[0_10px_22px_#4f46e54d]"
          >
            <span className="flex-1 pl-12 text-center">ถึงแล้ว ไปตรวจของ</span>
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-white text-accent">
              <ArrowRight size={18} aria-hidden />
            </span>
          </Link>
        </>
      }
    >
      <section className="grid gap-3">
        <div className="px-1 pt-0.5">
          <h2 className="text-[26px] leading-[34px] font-semibold tracking-[-.01em]">
            ไปที่<span className="font-normal text-[#7b8499]"> จุดรับของ</span>
          </h2>
          <p className="mt-1 text-sm leading-[21px] text-ink-muted">
            {request.pickupInstructions ?? 'ตรวจสอบจุดรับของที่ชมรมกำหนดก่อนเข้ารับอุปกรณ์'}
          </p>
        </div>
        <article className="overflow-hidden rounded-[26px] bg-white">
          <a
            href={mapsUrl}
            target="_blank"
            rel="noreferrer"
            aria-label={`เปิดแผนที่ ${location}`}
            className="tap relative block"
          >
            <img src={mapImage} alt="" className="h-[150px] w-full object-cover" />
            <span className="absolute right-2.5 bottom-2.5 inline-flex h-[30px] items-center gap-1 rounded-full bg-white px-3 text-xs font-semibold">
              เปิดแผนที่ <ExternalLink size={13} aria-hidden />
            </span>
          </a>
          <div className="flex items-center gap-3 px-4 py-3.5">
            <p className="flex-1 text-[17px] leading-6 font-semibold">{location}</p>
            <a
              href={mapsUrl}
              target="_blank"
              rel="noreferrer"
              className="tap inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-accent pr-[18px] pl-3.5 text-[15px] font-semibold text-white shadow-[0_6px_14px_#4f46e548]"
            >
              <MapPin size={16} aria-hidden />
              นำทาง
            </a>
          </div>
        </article>
        <article className="grid gap-3 rounded-[26px] bg-white p-3.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[15px] font-semibold">จุดรับของ</h3>
            <span className="rounded-full bg-[#f2f4fa] px-2.5 py-1 text-xs font-semibold text-accent-strong">
              ชมรมกำหนดไว้
            </span>
          </div>
          <a
            href={shelfImage}
            target="_blank"
            rel="noreferrer"
            aria-label="เปิดภาพตัวอย่างจุดรับของขนาดใหญ่"
            className="tap relative block overflow-hidden rounded-[18px]"
          >
            <img
              src={shelfImage}
              alt="ภาพประกอบชั้นรับอุปกรณ์"
              className="h-[170px] w-full object-cover"
            />
            <span className="absolute bottom-2.5 left-2.5 rounded-full bg-slate-900/75 px-2.5 py-1 text-xs font-semibold text-white">
              ภาพตัวอย่างจุดรับของ
            </span>
          </a>
          <p className="text-[17px] leading-6 font-semibold">
            {request.pickupInstructions ?? location}
          </p>
        </article>
        <StaffContactCard />
      </section>
    </PickupTicket>
  )
}
