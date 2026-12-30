import { useMemberBack } from '../../utils/useMemberBack'
import { awaitingInspection } from '../../features/borrowing/status-labels'
import { demoScenarios } from '../../features/returns/multi-club-demo'
import MemberOriginLink from '../../components/member/MemberOriginLink'
import { ArrowLeft, ArrowRight, Check, Clock, MapPin, TriangleAlert } from 'lucide-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import EquipmentThumb from '../../components/member/EquipmentThumb'
import RequestFilterSheet from '../../components/member/RequestFilterSheet'
import StatusBadge from '../../components/member/StatusBadge'
import { getDueLoans, type DueLoan } from '../../features/borrowing/home-summary'
import {
  bookingDate,
  filterRequestRows,
  initialRequestFilters,
} from '../../features/borrowing/request-filters'
import { demoNow, getActivities, type TrackedRequest } from '../../features/borrowing/tracking'

function BorrowedCard({ loan, request }: { loan: DueLoan; request: TrackedRequest }) {
  const first = request.items[0]
  const dueDay = request.returnDay ?? first.day
  const issue = request.damageReport
  return (
    <article className="overflow-hidden rounded-hero bg-white shadow-hero">
      <div className="border-b border-sunken px-5 pt-4 pb-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm text-ink-muted">
            {loan.heading} · {dueDay} พ.ย.
          </span>
          <StatusBadge
            {...(loan.pendingInspection
              ? { label: awaitingInspection }
              : loan.countdown)}
            size="md"
          />
        </div>
        <div className="mt-3 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs text-ink-muted">รับ · {first.day} พ.ย.</p>
            <strong className="text-[26px] font-medium">{first.start}</strong>
          </div>
          <div className="flex flex-1 items-center">
            <span className="flex-1 border-t-2 border-dashed border-sunken" />
            <span className="rounded-full bg-sunken px-2 py-1 text-xs">
              {dueDay - first.day + 1} วัน
            </span>
            <span className="flex-1 border-t-2 border-dashed border-sunken" />
          </div>
          <div className="text-right">
            <p className="text-xs text-ink-muted">คืน · {dueDay} พ.ย.</p>
            <strong className="text-[26px] font-medium">{loan.time}</strong>
          </div>
        </div>
      </div>
      <div className="grid gap-3 p-4">
        {loan.items.map((item) => (
          <div key={item.id}>
            <div className="flex items-center gap-3">
              <EquipmentThumb image={item.image} alt={item.name} className="size-[76px]" />
              <div className="min-w-0 flex-1">
                <h2 className="font-semibold">{item.name}</h2>
                <Link
                  className="text-xs text-ink-muted underline"
                  to={`/member/borrowings/${loan.id}`}
                >
                  {loan.title} · {loan.id}
                </Link>
              </div>
              <span className="rounded-full bg-sunken px-3 py-1 font-bold">×{item.remaining}</span>
            </div>
            <div className="mt-3 divide-y divide-white rounded-tile bg-sunken px-3">
              {item.codes.map((code) => (
                <div
                  key={code}
                  className="flex min-h-10 flex-wrap items-center justify-between gap-x-2 gap-y-1 py-1 text-xs"
                >
                  <span className="font-code">{code}</span>
                  <span className="ml-auto inline-flex items-center gap-2.5 text-ink-muted">
                    สภาพตอนรับ
                    {request.pickupIssue ? (
                      <StatusBadge label="แจ้งปัญหาตอนรับ" tone="warning" icon="alert" />
                    ) : (
                      <StatusBadge label="ปกติ" tone="success" icon="check" />
                    )}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(loan.location)}`}
          target="_blank"
          rel="noreferrer"
          className="flex min-h-12 items-center gap-2 rounded-tile bg-accent-soft px-3 text-sm text-accent-strong"
        >
          <MapPin size={18} /> <span className="flex-1">{loan.location}</span>
          <span className="font-semibold">เปิดแผนที่</span>
        </a>
        <div className="flex gap-2">
          <MemberOriginLink
            className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-accent font-semibold text-white"
            to={loan.returnTo}
          >
            {loan.pendingInspection ? 'รอตรวจรับ · ดูใบคืน' : 'แสดงใบคืน'} <ArrowRight size={18} />
          </MemberOriginLink>
          <MemberOriginLink
            className="flex min-h-12 items-center rounded-full bg-sunken px-4 text-sm font-semibold"
            to={`/member/borrowings/${loan.id}/issue${issue ? '/status' : ''}`}
          >
            {issue ? 'ติดตามปัญหา' : 'แจ้งปัญหา'}
          </MemberOriginLink>
        </div>
      </div>
    </article>
  )
}

export default function MyBorrowingsPage() {
  const back = useMemberBack('/member', 'กลับหน้าแรก')
  const [params] = useSearchParams()
  const [filters, setFilters] = useState(initialRequestFilters)
  const activities = getActivities()
  const requests = activities.flatMap((activity) => activity.requests)
  const dueLoans = new Map(getDueLoans(activities).map((loan) => [loan.id, loan]))
  const rows = requests
    .filter((request) => dueLoans.has(request.id))
    .map((request, order) => {
      const day = request.returnDay ?? request.items[0].day
      const date = bookingDate(day)
      const stages = [request.status as string]
      const until = Date.parse(`${date}T${request.items[0].end}:00+07:00`) - demoNow
      if (until < 0) stages.push('เกินกำหนด')
      if (until >= 0 && until <= 86400000) stages.push('ใกล้ครบกำหนด')
      return { id: request.id, club: request.club, stages, date, order }
    })
  const borrowed = filterRequestRows(rows, filters)
  return (
    <section className="mx-auto grid w-full max-w-[560px] gap-4 p-4 font-thai text-ink">
      <header className="sticky top-0 z-30 -mx-4 -mt-4 flex flex-wrap items-center gap-2 bg-[#dceef4] px-4 pt-[max(16px,env(safe-area-inset-top))] pb-2">
        <Link
          className="grid size-12 place-items-center rounded-full bg-white"
          {...back}
        >
          <ArrowLeft />
        </Link>
        <h1 className="flex-1 text-2xl font-bold">อุปกรณ์ที่ยืมอยู่</h1>
        <RequestFilterSheet
          rows={rows}
          value={filters}
          onChange={setFilters}
          autoOpen={params.get('filters') === 'open'}
        />
      </header>
      <details className="rounded-[24px] bg-white px-[18px] py-4">
        <summary className="cursor-pointer font-semibold">ตัวอย่างหน้าคืนอุปกรณ์</summary>
        <ul className="mt-3 grid gap-2">
          <li><Link className="block rounded-xl bg-accent-soft px-3 py-2 text-sm text-accent-strong" to="/member/borrowings/TX-HK-002/return">รายละเอียดการยืมหลายชมรม</Link></li>
          {demoScenarios.map(({ id, label }) => (
            <li key={id}>
              <Link className="block rounded-xl bg-accent-soft px-3 py-2 text-sm text-accent-strong" to={`/member/borrowings/TX-HK-002/return?demo=${id}`}>
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </details>
      {borrowed.map((row) => (
        <BorrowedCard
          key={row.id}
          loan={dueLoans.get(row.id)!}
          request={requests.find((request) => request.id === row.id)!}
        />
      ))}
      {!borrowed.length && (
        <p className="rounded-card bg-white p-5 text-ink-muted">ไม่พบอุปกรณ์ที่กำลังยืม</p>
      )}
      <section
        aria-labelledby="before-return-title"
        className="grid gap-2.5 rounded-[24px] bg-frost-soft px-[18px] py-4"
      >
        <h2 id="before-return-title" className="text-[15px] font-semibold">
          ก่อนคืน เช็กนิดนึง
        </h2>
        <ul className="grid gap-2.5 text-sm leading-[21px]">
          <li className="flex items-start gap-2.5">
            <Check aria-hidden size={18} strokeWidth={2.4} className="shrink-0 text-[#1c6b36]" />
            คืนครบ ตรงเวลา สภาพปกติ ได้ +0.1 คะแนน
          </li>
          <li className="flex items-start gap-2.5">
            <Clock aria-hidden size={18} className="shrink-0 text-ink-muted" />
            ช้าไม่เกิน 15 นาทียังไม่หักคะแนน
          </li>
          <li className="flex items-start gap-2.5">
            <TriangleAlert
              aria-hidden
              size={18}
              strokeWidth={2.2}
              className="shrink-0 text-[#8a5300]"
            />
            ของมีปัญหา? กด “แจ้งปัญหา” ก่อนคืน Staff จะได้รู้ล่วงหน้า
          </li>
        </ul>
      </section>
    </section>
  )
}
