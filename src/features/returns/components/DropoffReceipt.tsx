import { useEffect, useState } from 'react'
import { ArrowRight, Check, ChevronRight, Hourglass, Info } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import StaffContactCard from '../../../components/member/StaffContactCard'
import EquipmentThumb from '../../../components/member/EquipmentThumb'
import { borrowingAccess } from '../../borrowing/guest-policy'
import { getActivities } from '../../borrowing/tracking'
import { getEquipment } from '../../equipment/catalog'
import { getScoreCase } from '../../reliability-score/score-data'
import {
  clearMissingDropoffReceipt,
  findDropoff,
  pendingDropoffReceipt,
  type Dropoff,
} from '../dropoff'
import { currentLoans, getReturnHistory } from '../return-history'
import { receiptPath, time, timeSpan } from '../dropoff-display'
import {
  action,
  ActionArrow,
  card,
  frame,
  ReturnFooter,
  ReturnHeader,
  ReturnTicket,
  Steps,
} from './ReturnDropoffLayout'
import { Photo, PlacementGallery } from './ReturnEvidencePhotos'

export default function DropoffReceipt({ id }: { id: string }) {
  const [record, setRecord] = useState<Dropoff>()
  const [message, setMessage] = useState('กำลังเปิดหลักฐานการวางของ')
  const { search } = useLocation()
  useEffect(() => {
    let active = true
    findDropoff(id)
      .then((result) => {
        if (!active) return
        setRecord(result)
        if (!result) {
          clearMissingDropoffReceipt(id)
          setMessage('ไม่พบหลักฐานการวางของในเบราว์เซอร์นี้')
        }
      })
      .catch(() => {
        if (active) setMessage('เปิดหลักฐานการวางของไม่ได้')
      })
    return () => {
      active = false
    }
  }, [id])
  const backTo = '/member/borrowings'
  if (!record)
    return (
      <>
        <ReturnHeader backTo={backTo} />
        <div className={frame}>
          <section className={`${card} grid gap-3 p-4`}>
            <p role="status">{message}</p>
            <Link className="w-fit font-semibold text-accent-strong" to={backTo}>
              กลับรายการที่กำลังยืม
            </Link>
          </section>
        </div>
      </>
    )

  const activities = getActivities()
  const request = activities
    .flatMap((activity) => activity.requests)
    .find((entry) => entry.id === record.requestId)
  const inspected = getReturnHistory()
    .find((entry) => entry.requestId === record.requestId)
    ?.receipts.findLast((receipt) => receipt.id.startsWith('RT-' + record.requestId + '-'))
  const closed = inspected?.remaining === 0
  const otherLoans = currentLoans(activities).filter(
    (entry) =>
      entry.request.id !== record.requestId &&
      !pendingDropoffReceipt(entry.request.id) &&
      entry.outstanding.length,
  )
  const difference = record.submittedAt - record.dueAt
  const late = difference > 0
  const minutesEarly = Math.floor(-difference / 60000)
  const score = getScoreCase(new URLSearchParams(search).get('case')).score
  const potential = !late && !closed && record.units.every((unit) => !unit.issue) && score < 5
  const placementPhotos = [record.placement, ...(record.additionalPlacementPhotos ?? [])]
  const count = record.units.reduce(
    (sum, unit) => sum + unit.photos.length + Number(Boolean(unit.issue?.photo)),
    placementPhotos.length,
  )
  const first = request?.items[0]

  return (
    <>
      <ReturnHeader backTo={backTo} />
      <div className={frame}>
        <ReturnTicket
          title={record.title}
          dueAt={record.dueAt}
          startDay={first?.day}
          count={record.units.length}
          member={first ? borrowingAccess(first.equipmentId) === 'member' : false}
          submittedAt={record.submittedAt}
        />
        <Steps current={2} />
        <section className={`${card} mt-0.5 p-[18px]`}>
          <div className="flex items-center gap-2.5">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-tone-success-bg text-tone-success">
              <Check aria-hidden size={20} strokeWidth={2.5} />
            </span>
            <h2 className="text-[22px] leading-7 font-semibold">
              ส่งคืนแล้ว <span className="font-medium text-[#7b8499]">ขอบคุณนะ</span>
            </h2>
          </div>
          <div className="mt-3.5 flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-xs text-ink-muted">วางของเมื่อ</p>
              <p className="text-[44px] leading-[48px] font-bold tracking-tight">
                {time(record.submittedAt)}
              </p>
            </div>
            <div className="text-right">
              <p className="mb-1 text-[13px] text-ink-muted">กำหนดส่ง {time(record.dueAt)}</p>
              <span
                className={`inline-flex min-h-7 items-center gap-1 rounded-full px-2.5 text-[13px] font-semibold ${late ? 'bg-tone-warning-bg text-tone-warning' : 'bg-tone-success-bg text-tone-success'}`}
              >
                {!late && <Check aria-hidden size={13} />}
                {late
                  ? 'หลังเวลาที่กำหนด'
                  : minutesEarly > 0
                    ? `ก่อนกำหนด ${timeSpan(minutesEarly)}`
                    : 'ส่งตรงเวลา'}
              </span>
            </div>
          </div>
          <p className="mt-[18px] flex items-center gap-2 border-t-2 border-dashed border-[#e3e7f1] pt-3.5 pb-1 text-[13px] text-ink-muted">
            <Info aria-hidden size={15} className="text-ink" />
            ระบบบันทึกเวลาตอนที่คุณกดยืนยัน
          </p>
        </section>
        <section className={`${card} grid gap-3 p-4`}>
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-semibold">ตอนนี้ถึงไหนแล้ว</h2>
            <span className="text-[13px] text-ink-muted">{closed ? 3 : 2} จาก 3</span>
          </div>
          <ol
            aria-label="สถานะตรวจรับ"
            className="relative grid grid-cols-3 gap-1 text-center text-[13px] before:absolute before:inset-x-[16.7%] before:top-4 before:h-0.5 before:bg-[linear-gradient(90deg,#1c6b36_50%,#e3e7f1_50%)]"
          >
            {['วางของแล้ว', 'Staff ตรวจรับ', 'ปิดรายการ'].map((label, index) => {
              const current = !closed && index === 1
              const done = closed || index === 0
              return (
                <li
                  key={label}
                  aria-current={current ? 'step' : undefined}
                  className={`relative grid justify-items-center gap-1.5 ${current || done ? 'font-semibold' : 'text-ink-muted'}`}
                >
                  <span
                    className={`grid size-8 place-items-center rounded-full ${done ? 'bg-tone-success text-white' : current ? 'bg-accent text-white ring-[5px] ring-accent-soft' : 'border-2 border-[#e3e7f1] bg-white'}`}
                  >
                    {done ? (
                      <Check aria-hidden size={17} strokeWidth={2.4} />
                    ) : (
                      current && <Hourglass aria-hidden size={15} />
                    )}
                  </span>
                  {label}
                </li>
              )
            })}
          </ol>
          <div className="rounded-2xl bg-sunken px-3 py-2.5 text-[13px] leading-5 text-ink-muted">
            <p>
              {closed
                ? 'Staff ตรวจรับและปิดรายการแล้ว'
                : inspected
                  ? 'Staff ตรวจรับบางส่วนแล้ว กำลังตรวจอุปกรณ์ที่เหลือ'
                  : `Staff จะมาเช็กของที่จุดคืน เทียบกับ ${count} รูปที่คุณส่ง ตรวจเสร็จจะแจ้งเตือนทันที`}
            </p>
            <details className="mt-1">
              <summary className="cursor-pointer font-semibold text-accent-strong">
                ดูรูปที่ส่งคืน
              </summary>
              {record.units.map((unit, i) => (
                <div key={i} className="my-3">
                  <h3 className="font-semibold">
                    {unit.name} · ชิ้นที่ {i + 1}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {unit.photos.map((file, n) => (
                      <Photo key={n} file={file} />
                    ))}
                  </div>
                  {unit.issue && <p>แจ้งปัญหา · {unit.issue.note}</p>}
                  {unit.issue?.photo && <Photo file={unit.issue.photo} />}
                </div>
              ))}
              <h3 className="mt-2 font-semibold">รูปที่จุดคืน</h3>
              <PlacementGallery photos={placementPhotos} />
            </details>
            {inspected && (
              <Link
                className="mt-2 inline-flex font-semibold text-accent-strong"
                to={receiptPath(inspected.id)}
              >
                ดูผลตรวจจาก Staff
              </Link>
            )}
          </div>
        </section>
        <section className={`${card} grid gap-3 p-4`}>
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-[15px] font-semibold">คะแนนความน่าเชื่อถือ</h2>
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-semibold ${score >= 3 ? 'bg-tone-success-bg text-tone-success' : 'bg-tone-warning-bg text-tone-warning'}`}
            >
              {score >= 3 ? 'ระดับปกติ' : score >= 2 ? 'เฝ้าระวัง' : 'จำกัดสิทธิ์'}
            </span>
          </div>
          <div className="my-1 flex items-baseline gap-2.5">
            <strong className="text-4xl">{score.toFixed(1)}</strong>
            {potential && (
              <>
                <ArrowRight aria-hidden size={18} className="self-center text-[#7b8499]" />
                <strong className="text-4xl text-accent">
                  {Math.min(5, score + 0.1).toFixed(1)}
                </strong>
              </>
            )}
            <span className="text-sm text-ink-muted">/ 5.0</span>
          </div>
          <dl className="grid gap-2 rounded-2xl bg-sunken p-3 text-sm">
            <div className="flex justify-between gap-2">
              <dt className="text-ink-muted">
                {late ? 'คืนหลังเวลาที่กำหนด' : minutesEarly > 0 ? 'คืนก่อนกำหนด' : 'คืนตรงเวลา'}
              </dt>
              <dd className="font-semibold">
                {difference <= 15 * 60000 ? 'ไม่หักคะแนน' : 'ตามกติกาการคืนช้า'}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-ink-muted">{closed ? 'ผลตรวจสภาพ' : 'คืนครบ สภาพปกติ'}</dt>
              <dd className={`font-semibold ${potential ? 'text-tone-success' : ''}`}>
                {closed
                  ? (inspected?.inspection ?? 'ตรวจรับแล้ว')
                  : potential
                    ? '+0.1'
                    : 'รอผลตรวจรับ'}
              </dd>
            </div>
          </dl>
          {!closed && (
            <p className="text-[13px] text-ink-muted">
              {potential
                ? 'ได้ +0.1 จริงเมื่อ Staff ตรวจรับว่าครบและสภาพปกติ'
                : 'คะแนนจะแสดงตามผลตรวจรับจาก Staff'}
            </p>
          )}
          <details className="group">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 text-sm font-semibold">
              ถ้า Staff เจอปัญหาตอนตรวจล่ะ?
              <ChevronRight aria-hidden size={17} className="group-open:rotate-90" />
            </summary>
            <p className="pb-2 text-[13px] text-ink-muted">
              Staff จะแจ้งผลพร้อมเหตุผล คุณสามารถขอให้ชมรมตรวจสอบได้
            </p>
          </details>
        </section>
        <StaffContactCard />
        {otherLoans.length > 0 && (
          <section aria-label="รายการอื่นที่ต้องคืน" className="grid gap-2">
            {otherLoans.map((entry, index) => (
              <Link
                key={entry.request.id}
                to={entry.loan.to}
                className="tap flex items-center gap-3 rounded-[22px] bg-frost-soft p-3.5"
              >
                <EquipmentThumb
                  image={getEquipment(entry.outstanding[0]?.id)?.image}
                  alt=""
                  className="size-12! bg-white"
                />
                <span className="min-w-0 flex-1">
                  {index === 0 && (
                    <span className="block text-xs text-ink-muted">
                      ยังต้องคืนอีก {otherLoans.length} รายการ
                    </span>
                  )}
                  <strong className="block text-[15px]">
                    {entry.outstanding.map((item) => item.name).join(' · ')}
                  </strong>
                  <span className="block text-[13px] text-ink-muted">ส่ง {entry.loan.due}</span>
                </span>
                <ChevronRight aria-hidden size={18} />
              </Link>
            ))}
          </section>
        )}
      </div>
      <ReturnFooter>
        <Link to="/member" className={action}>
          กลับหน้าแรก
          <ActionArrow />
        </Link>
      </ReturnFooter>
    </>
  )
}
