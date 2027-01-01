import { ArrowRight, ExternalLink, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import mapImage from '../../../assets/member/pickup-map.svg'
import shelfImage from '../../../assets/member/pickup-shelf.svg'
import StaffContactCard from '../../../components/member/StaffContactCard'
import { approvedQuantity, getRequestLocation } from '../tracking'
import { ApprovalResult } from './PartialApproval'
import { PickupTicket, type TicketProps } from './PickupTicket'

export default function PickupArrival({
  request,
  activityTitle,
  nextTo,
  backTo,
}: Pick<TicketProps, 'request' | 'activityTitle' | 'backTo'> & { nextTo: string }) {
  const location = getRequestLocation(request)
  const requested = request.items.reduce((sum, item) => sum + item.quantity, 0)
  const incomplete = request.approved && approvedQuantity(request) < requested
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
        {incomplete && <ApprovalResult request={request} />}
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
        <StaffContactCard club={request.club} />
      </section>
    </PickupTicket>
  )
}
