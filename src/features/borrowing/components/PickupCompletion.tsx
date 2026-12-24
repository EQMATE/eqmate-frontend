import { ArrowRight, Check, TriangleAlert } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatPickupTime } from '../pickup'
import { getRequestLocation, type TrackedRequest } from '../tracking'
import { PickupTicket } from './PickupArrival'

const dateAndTime = new Intl.DateTimeFormat('th-TH', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone: 'Asia/Bangkok',
})

export default function PickupCompletion({
  request,
  activityTitle,
  backTo,
}: {
  request: TrackedRequest
  activityTitle: string
  backTo: string
}) {
  const first = request.items[0]
  if (!first) return null

  const confirmedAt = request.pickup?.confirmedAt
  const returnDay = request.returnDay ?? first.returnDay ?? first.day
  const dueAt = Date.parse(`2026-11-${String(returnDay).padStart(2, '0')}T${first.end}:00+07:00`)
  const deadline = (minutes: number) => dateAndTime.format(dueAt + minutes * 60_000)
  const returnWindows = [
    {
      title: 'คืนตรงเวลา ครบ สภาพปกติ',
      detail: `ภายใน ${deadline(0)}`,
      score: '+0.1',
      color: 'bg-[#149647]',
    },
    { title: 'ช้าไม่เกิน 15 นาที', detail: `ถึง ${deadline(15)}`, score: '0', color: 'bg-[#dda300]' },
    {
      title: 'ช้าเกิน 15 นาที ถึง 1 ชม.',
      detail: `ถึง ${deadline(60)}`,
      score: '−0.1',
      color: 'bg-[#e08a00]',
    },
    {
      title: 'ช้าเกิน 1 ชม. ถึง 24 ชม.',
      detail: `ถึง ${deadline(1440)}`,
      score: '−0.2',
      color: 'bg-[#d76831]',
    },
    {
      title: 'ช้าเกิน 24 ชม. ถึง 72 ชม.',
      detail: `ถึง ${deadline(4320)}`,
      score: '−0.5',
      color: 'bg-[#cc5036]',
    },
    { title: 'ช้าเกิน 72 ชม.', score: '−1.0', color: 'bg-[#b93429]' },
  ]

  return (
    <PickupTicket
      request={request}
      activityTitle={activityTitle}
      backTo={backTo}
      step={3}
      footer={
        <div className="grid gap-2">
          <Link
            to="/member"
            className="tap flex h-[60px] items-center rounded-full bg-accent px-1.5 font-semibold text-white shadow-[0_10px_22px_#4f46e54d]"
          >
            <span className="flex-1 pl-12 text-center">กลับหน้าแรก</span>
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-white text-accent">
              <ArrowRight size={18} aria-hidden />
            </span>
          </Link>
        </div>
      }
    >
      <section className="rounded-[28px] bg-white px-5 pt-[26px] pb-5 text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-[#def1e3] text-[#166b36]">
          <Check size={26} strokeWidth={2.8} aria-hidden />
        </span>
        <h2 className="mt-3 text-[26px] leading-9 font-semibold">
          {request.pickup ? 'รับของแล้ว' : 'ส่งหลักฐานแล้ว'}
        </h2>
        {confirmedAt !== undefined && (
          <p className="mt-1 text-sm text-ink-muted">บันทึกเวลารับ {formatPickupTime(confirmedAt)}</p>
        )}
        {!request.pickup && (
          <p className="mt-1 text-sm text-ink-muted">รอ Staff ตรวจหลักฐานและยืนยันการรับ</p>
        )}
        <dl className="mt-4 grid grid-cols-2 gap-2 text-left">
          <div className="rounded-2xl bg-[#f0f2f9] p-3">
            <dt className="text-xs text-ink-muted">คืนภายใน</dt>
            <dd className="mt-1 text-base font-semibold">{deadline(0)}</dd>
          </div>
          <div className="rounded-2xl bg-[#f0f2f9] p-3">
            <dt className="text-xs text-ink-muted">คืนที่</dt>
            <dd className="mt-1 text-base font-semibold">{getRequestLocation(request)}</dd>
          </div>
        </dl>
      </section>
      <section className="rounded-[28px] bg-white p-4">
        <h2 className="text-base font-semibold">คืนตอนไหน ได้เท่าไหร่</h2>
        <dl className="mt-3 grid gap-2">
          {returnWindows.map((row) => (
            <div
              key={row.score}
              className="relative grid grid-cols-[1fr_auto] gap-x-2 pl-6 not-last:before:absolute not-last:before:top-3 not-last:before:-bottom-3 not-last:before:left-[6px] not-last:before:border-l-2 not-last:before:border-[#eef0f5]"
            >
              <dt className="text-sm font-semibold">
                <span
                  className={`absolute top-1.5 left-0.5 size-2.5 rounded-full ring-4 ring-white ${row.color}`}
                  aria-hidden
                />
                {row.title}
                {row.detail && (
                  <small className="mt-0.5 block text-xs font-normal text-ink-muted">
                    {row.detail}
                  </small>
                )}
              </dt>
              <dd
                className={`font-bold ${row.score === '+0.1' ? 'text-[#166b36]' : row.score === '0' ? 'text-ink-muted' : 'text-[#b9231d]'}`}
              >
                {row.score}
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 border-t border-[#eef0f5] pt-2 text-xs text-ink-muted">
          นับจากเวลาที่วางคืนจริง · คะแนนนับเมื่อ Staff ปิดรายการ
        </p>
      </section>
      <p className="flex items-center gap-2 rounded-[20px] bg-tone-warning-bg px-4 py-3 text-[13px] text-tone-warning">
        <TriangleAlert size={16} className="shrink-0" aria-hidden /> ค้างคืนเกิน 24 ชม.
        จะยื่นคำขอใหม่ไม่ได้จนกว่าจะคืนครบ
      </p>
    </PickupTicket>
  )
}
