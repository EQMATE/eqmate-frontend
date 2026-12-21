import { useMemberBack } from '../../../utils/useMemberBack'

import { demoNow, getActivities } from '../../borrowing/tracking'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowRight, Camera, Check, ChevronLeft, ChevronRight, Clock, Hourglass, Info, MapPin, X } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { getEquipment } from '../../equipment/catalog'
import { getScoreCase, scoreCaseQuery } from '../../reliability-score/score-data'
import EquipmentThumb from '../../../components/member/EquipmentThumb'
import { borrowingAccess } from '../../borrowing/guest-policy'
import cameraArtwork from '../../../assets/member/account/club-camera.svg'
import { findDropoff, pendingDropoffReceipt, submitDropoff, type Dropoff, type UnitEvidence } from '../dropoff'
import returnMap from '../../../assets/member/transactions/return-map.svg'
import { currentLoans, getReturnHistory } from '../return-history'

type Loan = ReturnType<typeof currentLoans>[number]
const card = 'rounded-[28px] bg-white'
const frame = 'mx-auto grid max-w-[560px] gap-3 px-4 pt-2.5 pb-32 text-ink'
const action = 'tap relative flex h-16 w-full items-center justify-center rounded-full bg-accent px-16 text-sm font-semibold text-white shadow-dock disabled:bg-[#e8ebf2] disabled:text-[#4b5468]'
const receiptPath = (id: string) => '/member/returns/' + encodeURIComponent(id)
const timeFormat = new Intl.DateTimeFormat('th-TH', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Bangkok' })
const dayFormat = new Intl.DateTimeFormat('th-TH', { day: 'numeric', month: 'short', timeZone: 'Asia/Bangkok' })
const dayKey = new Intl.DateTimeFormat('en-CA', { dateStyle: 'short', timeZone: 'Asia/Bangkok' })
const time = (stamp: number) => timeFormat.format(stamp)

function timeSpan(minutes: number) {
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return hours ? `${hours} ชม.${rest ? ` ${rest} นาที` : ''}` : `${rest} นาที`
}

function ReturnHeader({ backTo, onBack }: { backTo: string; onBack?: () => void }) {
  const back = useMemberBack(backTo, 'กลับไปรายการยืม')
  const help = useRef<HTMLDialogElement>(null)
  const button = 'tap grid size-12 shrink-0 place-items-center rounded-full bg-frost'
  return <header className="mx-auto flex w-full max-w-[560px] items-center gap-2 px-4 pt-[max(16px,env(safe-area-inset-top))] pb-1">
    {onBack
      ? <button className={button} type="button" aria-label="กลับไปแก้รูปอุปกรณ์" onClick={onBack}><ChevronLeft aria-hidden size={21} /></button>
      : <Link className={button} {...back}><ChevronLeft aria-hidden size={21} /></Link>}
    <h1 className="flex-1 text-center text-[28px] leading-9 font-bold">ใบคืนของ</h1>
    <button type="button" className={button} aria-label="ข้อมูลการคืนอุปกรณ์" aria-haspopup="dialog" onClick={() => help.current?.showModal()}><Info aria-hidden size={19} /></button>
    <dialog ref={help} className="member-request-dialog" aria-label="ข้อมูลการคืนอุปกรณ์">
      <h2>ข้อมูลการคืนอุปกรณ์</h2>
      <p>ถ่ายรูปอย่างน้อยชิ้นละ 3 รูป แล้วถ่ายรูปที่จุดคืนก่อนกดยืนยัน ระบบจะบันทึกเวลาคืนและส่งหลักฐานให้ Staff ตรวจรับ</p>
      <form method="dialog" className="member-flow-actions"><button className="member-flow-primary">ปิด</button></form>
    </dialog>
  </header>
}

function ReturnTicket({ title, dueAt, startDay, count, member, submittedAt, detailsTo }: {
  title: string; dueAt: number; startDay?: number; count: number; member: boolean; submittedAt?: number; detailsTo?: string
}) {
  const currentTime = submittedAt ?? demoNow
  const minutesLeft = Math.ceil((dueAt - currentTime) / 60000)
  const dueToday = dayKey.format(currentTime) === dayKey.format(dueAt)
  const dueDay = Number(new Intl.DateTimeFormat('en', { day: 'numeric', timeZone: 'Asia/Bangkok' }).format(dueAt))
  const start = startDay === undefined ? undefined : Date.parse(`2026-11-${String(startDay).padStart(2, '0')}T12:00:00+07:00`)
  return <section aria-label="สรุปรายการคืน" className={`${card} relative px-[18px] pt-4 pb-[17px]`}>
    <div className="flex items-center justify-between gap-2">
      <p className="text-[13px] text-ink-muted">{detailsTo ? <Link to={detailsTo} aria-label={`รายละเอียดการยืม ${title}`} className="hover:underline">{title}</Link> : title}</p>
      <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold text-white ${member ? 'bg-accent' : 'bg-accent-strong'}`}>{member ? 'สมาชิก' : 'ผู้ยืม'}</span>
    </div>
    <div className="mt-3 flex items-end gap-3">
      <div><p className="text-xs text-ink-muted">ยืมเมื่อ</p><p className="text-[26px] leading-8 font-bold">{start === undefined ? '—' : dayFormat.format(start)}</p></div>
      <div className="mb-3 flex flex-1 items-center" aria-hidden="true"><span className="flex-1 border-t-2 border-dashed border-[#e3e7f1]" />
        {startDay !== undefined && <span className="rounded-full bg-[#e3e7f1] px-2.5 py-1 text-xs font-semibold">{Math.max(1, dueDay - startDay + 1)} วัน</span>}
        <span className="flex-1 border-t-2 border-dashed border-[#e3e7f1]" />
      </div>
      <div className="text-right"><p className="text-xs text-ink-muted">คืนภายใน{dueToday ? 'วันนี้' : dayFormat.format(dueAt)}</p><p className="text-[26px] leading-8 font-bold">{time(dueAt)}</p></div>
    </div>
    <div className="relative mt-3 border-t-2 border-dashed border-[#e3e7f1]">
      <span aria-hidden className="absolute -top-[11px] -left-7 size-5 rounded-full bg-[#d7e3f8]" />
      <span aria-hidden className="absolute -top-[11px] -right-7 size-5 rounded-full bg-[#d4dcfa]" />
    </div>
    <div className="mt-3 flex items-center justify-between gap-2 text-sm">
      <span>อุปกรณ์ {count} ชิ้น</span>
      <span className={`inline-flex min-h-[30px] items-center gap-1 rounded-full px-3 text-[13px] font-semibold ${submittedAt !== undefined ? 'bg-tone-success-bg text-tone-success' : minutesLeft < 0 ? 'bg-tone-danger-bg text-tone-danger' : 'bg-accent text-white'}`}>
        {submittedAt === undefined && <Clock aria-hidden size={13} />}
        {submittedAt !== undefined ? `คืนแล้ว ${time(submittedAt)}` : minutesLeft < 0 ? 'เกินกำหนด' : minutesLeft ? `เหลือ ${timeSpan(minutesLeft)}` : 'ครบกำหนดแล้ว'}
      </span>
    </div>
  </section>
}

function Steps({ current }: { current: number }) {
  return <ol aria-label="ขั้นตอนคืนอุปกรณ์" className="mt-0.5 flex gap-1.5 text-sm font-semibold">
    {['ถ่ายรูป', 'วางของ', 'เสร็จ'].map((label, index) => <li key={label} aria-current={index === current ? 'step' : undefined}
      className={`flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-full ${index === current ? 'bg-accent text-white' : 'bg-frost-soft text-ink'}`}>
      <span className={`grid size-5 place-items-center rounded-full text-[11px] ${index < current ? 'bg-tone-success-bg text-tone-success' : 'bg-white text-accent-strong'}`}>
        {index < current ? <Check aria-hidden size={12} strokeWidth={2.6} /> : index + 1}
      </span>{label}
    </li>)}
  </ol>
}

function ActionArrow() {
  return <span className="absolute right-1.5 grid size-[52px] place-items-center rounded-full bg-white text-accent group-disabled:bg-[#d5d9e5] group-disabled:text-[#4b5468]"><ArrowRight aria-hidden size={18} /></span>
}

function ReturnFooter({ children }: { children: ReactNode }) {
  return <div className="fixed inset-x-0 bottom-0 z-30 mx-auto grid max-w-[560px] gap-2.5 px-4 pb-[calc(24px+env(safe-area-inset-bottom))]">{children}</div>
}

function Photo({ file, className = 'size-20 rounded-2xl object-cover' }: { file: File; className?: string }) {
  const preview = useRef<HTMLImageElement>(null)
  useEffect(() => {
    const source = URL.createObjectURL(file)
    if (preview.current) preview.current.src = source
    return () => URL.revokeObjectURL(source)
  }, [file])
  return <img ref={preview} className={className} alt={file.name} />
}

function Capture({ label, onFiles, multiple = false, placement = false, needsPhoto = true }: {
  label: string; onFiles: (files: File[]) => void; multiple?: boolean; placement?: boolean; needsPhoto?: boolean
}) {
  return <label className={`relative flex cursor-pointer flex-col items-center justify-center gap-2 border-2 border-dashed border-[#e3e7f1] text-center font-semibold focus-within:outline-2 focus-within:outline-accent
    ${placement ? 'min-h-[168px] rounded-[24px] bg-frost-soft text-sm' : 'size-[72px] rounded-2xl text-xs'}`}>
    <span className={placement ? 'grid size-[52px] place-items-center rounded-full bg-white' : ''}><Camera aria-hidden size={placement ? 22 : 18} /></span>
    <span aria-hidden="true">{placement ? label : 'ถ่ายรูป'}{needsPhoto && <span className="text-tone-danger">*</span>}</span>
    <input aria-label={label} className="absolute inset-0 size-full cursor-pointer opacity-0" type="file" accept="image/*" capture="environment" multiple={multiple}
      onChange={event => {
        const files = Array.from(event.target.files ?? []).filter(file => file.type.startsWith('image/'))
        if (files.length) onFiles(files)
        event.target.value = ''
      }} />
  </label>
}

function PlacementGallery({ photos, onAdd }: { photos: File[]; onAdd?: (photos: File[]) => void }) {
  const [viewed, setViewed] = useState<number>()
  if (!photos.length) return onAdd ? <Capture placement label="ถ่ายรูปตอนวางที่จุดคืน" onFiles={onAdd} /> : null

  const index = viewed ?? photos.length - 1
  return <section aria-label="รูปที่จุดคืน" className="grid gap-3 rounded-[24px] border-2 border-dashed border-[#e3e7f1] bg-frost-soft p-3">
    <Photo file={photos[index]} className="h-44 w-full rounded-2xl bg-sunken object-contain sm:h-56" />
    {photos.length > 1 && <div className="flex items-center justify-between gap-2">
      <button type="button" className="grid size-11 place-items-center rounded-full bg-white text-accent disabled:opacity-40" aria-label="รูปก่อนหน้า"
        disabled={index === 0} onClick={() => setViewed(index - 1)}><ChevronLeft aria-hidden size={20} /></button>
      <span aria-live="polite" className="text-sm text-ink-muted">รูปที่ {index + 1} จาก {photos.length}</span>
      <button type="button" className="grid size-11 place-items-center rounded-full bg-white text-accent disabled:opacity-40" aria-label="รูปถัดไป"
        disabled={index === photos.length - 1} onClick={() => setViewed(index + 1)}><ChevronRight aria-hidden size={20} /></button>
    </div>}
    {onAdd && <label className="relative flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-white px-4 text-sm font-semibold text-accent-strong focus-within:outline-2 focus-within:outline-accent">
      <Camera aria-hidden size={18} />เพิ่มรูปที่จุดคืน
      <input aria-label="เพิ่มรูปที่จุดคืน" className="absolute inset-0 size-full cursor-pointer opacity-0" type="file" accept="image/*" capture="environment"
        onChange={event => {
          const file = event.target.files?.[0]
          if (file?.type.startsWith('image/')) {
            onAdd([file])
            setViewed(undefined)
          }
          event.target.value = ''
        }} />
    </label>}
  </section>
}

export function DropoffReceipt({ id }: { id: string }) {
  const [record, setRecord] = useState<Dropoff>()
  const [message, setMessage] = useState('กำลังเปิดหลักฐานการวางของ')
  const { search } = useLocation()
  useEffect(() => {
    let active = true
    findDropoff(id).then(result => {
      if (!active) return
      setRecord(result)
      if (!result) setMessage('ไม่พบหลักฐานการวางของ')
    }).catch(() => { if (active) setMessage('เปิดหลักฐานการวางของไม่ได้') })
    return () => { active = false }
  }, [id])
  const backTo = '/member/borrowings'
  if (!record) return <><ReturnHeader backTo={backTo} /><p className="p-5" role="status">{message}</p></>

  const activities = getActivities()
  const request = activities.flatMap(activity => activity.requests).find(entry => entry.id === record.requestId)
  const inspected = getReturnHistory().find(entry => entry.requestId === record.requestId)?.receipts
    .findLast(receipt => receipt.id.startsWith('RT-' + record.requestId + '-'))
  const closed = inspected?.remaining === 0
  const otherLoans = currentLoans(activities).filter(entry => entry.request.id !== record.requestId && !pendingDropoffReceipt(entry.request.id) && entry.outstanding.length)
  const difference = record.submittedAt - record.dueAt
  const late = difference > 0
  const minutesEarly = Math.floor(-difference / 60000)
  const score = getScoreCase(new URLSearchParams(search).get('case')).score
  const potential = !late && !closed && record.units.every(unit => !unit.issue) && score < 5
  const placementPhotos = [record.placement, ...(record.additionalPlacementPhotos ?? [])]
  const count = record.units.reduce((sum, unit) => sum + unit.photos.length + Number(Boolean(unit.issue?.photo)), placementPhotos.length)
  const first = request?.items[0]

  return <>
    <ReturnHeader backTo={backTo} />
    <div className={frame}>
      <ReturnTicket title={record.title} dueAt={record.dueAt} startDay={first?.day} count={record.units.length}
        member={first ? borrowingAccess(first.equipmentId) === 'member' : false} submittedAt={record.submittedAt} />
      <Steps current={2} />
      <section className={`${card} mt-0.5 p-[18px]`}>
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-tone-success-bg text-tone-success"><Check aria-hidden size={20} strokeWidth={2.5} /></span>
          <h2 className="text-[22px] leading-7 font-semibold">ส่งคืนแล้ว <span className="font-medium text-[#7b8499]">ขอบคุณนะ</span></h2>
        </div>
        <div className="mt-3.5 flex flex-wrap items-end justify-between gap-2">
          <div><p className="text-xs text-ink-muted">วางของเมื่อ</p><p className="text-[44px] leading-[48px] font-bold tracking-tight">{time(record.submittedAt)}</p></div>
          <div className="text-right">
            <p className="mb-1 text-[13px] text-ink-muted">กำหนดส่ง {time(record.dueAt)}</p>
            <span className={`inline-flex min-h-7 items-center gap-1 rounded-full px-2.5 text-[13px] font-semibold ${late ? 'bg-tone-warning-bg text-tone-warning' : 'bg-tone-success-bg text-tone-success'}`}>
              {!late && <Check aria-hidden size={13} />}
              {late ? 'หลังเวลาที่กำหนด' : minutesEarly > 0 ? `ก่อนกำหนด ${timeSpan(minutesEarly)}` : 'ส่งตรงเวลา'}
            </span>
          </div>
        </div>
        <p className="mt-[18px] flex items-center gap-2 border-t-2 border-dashed border-[#e3e7f1] pt-3.5 pb-1 text-[13px] text-ink-muted">
          <Info aria-hidden size={15} className="text-ink" />ระบบบันทึกเวลาตอนที่คุณกดยืนยัน
        </p>
      </section>
      <section className={`${card} grid gap-3 p-4`}>
        <div className="flex items-baseline justify-between gap-2"><h2 className="font-semibold">ตอนนี้ถึงไหนแล้ว</h2><span className="text-[13px] text-ink-muted">{closed ? 3 : 2} จาก 3</span></div>
        <ol aria-label="สถานะตรวจรับ" className="relative grid grid-cols-3 gap-1 text-center text-[13px] before:absolute before:inset-x-[16.7%] before:top-4 before:h-0.5 before:bg-[linear-gradient(90deg,#1c6b36_50%,#e3e7f1_50%)]">
          {['วางของแล้ว', 'Staff ตรวจรับ', 'ปิดรายการ'].map((label, index) => {
            const current = !closed && index === 1
            const done = closed || index === 0
            return <li key={label} aria-current={current ? 'step' : undefined} className={`relative grid justify-items-center gap-1.5 ${current || done ? 'font-semibold' : 'text-ink-muted'}`}>
              <span className={`grid size-8 place-items-center rounded-full ${done ? 'bg-tone-success text-white' : current ? 'bg-accent text-white ring-[5px] ring-accent-soft' : 'border-2 border-[#e3e7f1] bg-white'}`}>
                {done ? <Check aria-hidden size={17} strokeWidth={2.4} /> : current && <Hourglass aria-hidden size={15} />}
              </span>{label}
            </li>
          })}
        </ol>
        <div className="rounded-2xl bg-sunken px-3 py-2.5 text-[13px] leading-5 text-ink-muted">
          <p>{closed ? 'Staff ตรวจรับและปิดรายการแล้ว' : inspected ? 'Staff ตรวจรับบางส่วนแล้ว กำลังตรวจอุปกรณ์ที่เหลือ' : `Staff จะมาเช็กของที่จุดคืน เทียบกับ ${count} รูปที่คุณส่ง ตรวจเสร็จจะแจ้งเตือนทันที`}</p>
          <details className="mt-1">
            <summary className="cursor-pointer font-semibold text-accent-strong">ดูรูปที่ส่งคืน</summary>
            {record.units.map((unit, i) => <div key={i} className="my-3">
              <h3 className="font-semibold">{unit.name} · ชิ้นที่ {i + 1}</h3>
              <div className="flex flex-wrap gap-2">{unit.photos.map((file, n) => <Photo key={n} file={file} />)}</div>
              {unit.issue && <p>แจ้งปัญหา · {unit.issue.note}</p>}
              {unit.issue?.photo && <Photo file={unit.issue.photo} />}
            </div>)}
            <h3 className="mt-2 font-semibold">รูปที่จุดคืน</h3>
            <PlacementGallery photos={placementPhotos} />
          </details>
          {inspected && <Link className="mt-2 inline-flex font-semibold text-accent-strong" to={receiptPath(inspected.id)}>ดูผลตรวจจาก Staff</Link>}
        </div>
      </section>
      <section className={`${card} grid gap-3 p-4`}>
        <div className="flex items-baseline justify-between gap-2"><h2 className="text-[15px] font-semibold">คะแนนความน่าเชื่อถือ</h2>
          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${score >= 3 ? 'bg-tone-success-bg text-tone-success' : 'bg-tone-warning-bg text-tone-warning'}`}>
            {score >= 3 ? 'ระดับปกติ' : score >= 2 ? 'เฝ้าระวัง' : 'จำกัดสิทธิ์'}
          </span>
        </div>
        <div className="my-1 flex items-baseline gap-2.5">
          <strong className="text-4xl">{score.toFixed(1)}</strong>
          {potential && <><ArrowRight aria-hidden size={18} className="self-center text-[#7b8499]" /><strong className="text-4xl text-accent">{Math.min(5, score + 0.1).toFixed(1)}</strong></>}
          <span className="text-sm text-ink-muted">/ 5.0</span>
        </div>
        <dl className="grid gap-2 rounded-2xl bg-sunken p-3 text-sm">
          <div className="flex justify-between gap-2"><dt className="text-ink-muted">{late ? 'คืนหลังเวลาที่กำหนด' : minutesEarly > 0 ? 'คืนก่อนกำหนด' : 'คืนตรงเวลา'}</dt><dd className="font-semibold">{difference <= 15 * 60000 ? 'ไม่หักคะแนน' : 'ตามกติกาการคืนช้า'}</dd></div>
          <div className="flex justify-between gap-2"><dt className="text-ink-muted">{closed ? 'ผลตรวจสภาพ' : 'คืนครบ สภาพปกติ'}</dt><dd className={`font-semibold ${potential ? 'text-tone-success' : ''}`}>{closed ? inspected?.inspection ?? 'ตรวจรับแล้ว' : potential ? '+0.1' : 'รอผลตรวจรับ'}</dd></div>
        </dl>
        {!closed && <p className="text-[13px] text-ink-muted">{potential ? 'ได้ +0.1 จริงเมื่อ Staff ตรวจรับว่าครบและสภาพปกติ' : 'คะแนนจะแสดงตามผลตรวจรับจาก Staff'}</p>}
        <details className="group">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 text-sm font-semibold">ถ้า Staff เจอปัญหาตอนตรวจล่ะ?<ChevronRight aria-hidden size={17} className="group-open:rotate-90" /></summary>
          <p className="pb-2 text-[13px] text-ink-muted">Staff จะแจ้งผลพร้อมเหตุผล คุณสามารถขอให้ชมรมตรวจสอบได้</p>
        </details>
      </section>
      {otherLoans.length > 0 && <section aria-label="รายการอื่นที่ต้องคืน" className="grid gap-2">
        {otherLoans.map((entry, index) => <Link key={entry.request.id} to={entry.loan.to} className="tap flex items-center gap-3 rounded-[22px] bg-frost-soft p-3.5">
          <EquipmentThumb image={getEquipment(entry.outstanding[0]?.id)?.image} alt="" className="size-12! bg-white" />
          <span className="min-w-0 flex-1">
            {index === 0 && <span className="block text-xs text-ink-muted">ยังต้องคืนอีก {otherLoans.length} รายการ</span>}
            <strong className="block text-[15px]">{entry.outstanding.map(item => item.name).join(' · ')}</strong>
            <span className="block text-[13px] text-ink-muted">ส่ง {entry.loan.due}</span>
          </span><ChevronRight aria-hidden size={18} />
        </Link>)}
      </section>}
    </div>
    <ReturnFooter><Link to="/member" className={action}>กลับหน้าแรก<ActionArrow /></Link></ReturnFooter>
  </>
}

export default function MemberDropoff({ loan, location, backTo, detailsTo }: { loan: Loan; location: string; backTo: string; detailsTo: string }) {
  const { request, outstanding } = loan
  const navigate = useNavigate()
  const { search, state } = useLocation()
  const caseQuery = scoreCaseQuery(new URLSearchParams(search).get('case'))
  const dueAt = Date.parse(`2026-11-${String(loan.day).padStart(2, '0')}T${loan.time}:00+07:00`)
  const id = 'drop-' + request.id + '-' + outstanding.map(item => item.id + '-' + item.remaining).join('_')
  const [units, setUnits] = useState<UnitEvidence[]>(() => outstanding.flatMap(item => Array.from({ length: item.remaining }, (_, index) => ({
    name: item.name, code: request.pickupAssetCodes?.[item.id]?.split(', ')[index] ?? item.id, photos: [],
  }))))
  const [step, setStep] = useState(0)
  const [placementPhotos, setPlacementPhotos] = useState<File[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    findDropoff(id).then(record => { if (record && active) navigate(receiptPath(id) + caseQuery, { replace: true, state }) }).catch(() => {})
    return () => { active = false }
  }, [id, navigate, caseQuery, state])
  function update(index: number, patch: Partial<UnitEvidence>) {
    setUnits(previous => previous.map((unit, i) => i === index ? { ...unit, ...patch } : unit))
  }
  const ready = units.every(unit => unit.photos.length >= 3 && (!unit.issue || (unit.issue.photo && unit.issue.note.trim())))
  async function confirm() {
    const [placement, ...additionalPlacementPhotos] = placementPhotos
    if (!placement || !ready || busy) return
    setBusy(true)
    setError('')
    try {
      await submitDropoff({ id, requestId: request.id, club: request.club, title: loan.loan.title, location,
        submittedAt: demoNow, dueAt, units, placement, additionalPlacementPhotos })
      navigate(receiptPath(id) + caseQuery, { replace: true, state })
    } catch { setError('บันทึกรูปและหลักฐานไม่ได้ กรุณาตรวจพื้นที่จัดเก็บแล้วลองอีกครั้ง'); setBusy(false) }
  }
  const equipment = outstanding.flatMap(item => Array.from({ length: item.remaining }, () => getEquipment(item.id)))
  const missing = units.reduce((total, unit) => total + Math.max(0, 3 - unit.photos.length), 0)
  const moveToStep = (next: number) => {
    setStep(next)
    window.scrollTo(0, 0)
  }
  return <>
    <ReturnHeader backTo={backTo} onBack={step === 1 ? () => moveToStep(0) : undefined} />
    <div className={frame}>
      <ReturnTicket title={loan.loan.title} dueAt={dueAt} startDay={request.items[0]?.day} count={units.length} detailsTo={detailsTo} member={borrowingAccess(outstanding[0]?.id ?? '') === 'member'} />
      <Steps current={step} />
      {step === 0 ? <>
        <div className="mt-0.5 px-1">
          <h2 className="text-2xl leading-8 font-semibold">ถ่ายรูป<span className="font-medium text-[#7b8499]">ทีละชิ้น</span></h2>
          <p className="mt-1 text-sm leading-[21px] text-ink-muted"><span className="font-bold text-tone-danger">*</span> จำเป็น · ชิ้นละอย่างน้อย 3 รูป ใช้ยืนยันว่าคืนครบและสภาพปกติ</p>
        </div>
        {units.map((unit, index) => <section className={`${card} grid gap-3 p-3.5`} key={unit.code + index}>
          <div className="flex items-center gap-3">
            <EquipmentThumb image={equipment[index]?.category === 'กล้องและถ่ายภาพ' && equipment[index]?.id.startsWith('EQ-CAM-1') ? cameraArtwork : equipment[index]?.image} alt="" className="size-12!" />
            <div className="min-w-0 flex-1"><small className="block text-xs text-ink-muted">ชิ้นที่ {index + 1} จาก {units.length}</small>
              <h3 className="font-semibold leading-5">{unit.name}</h3><span className="block font-code text-xs text-ink-muted">{unit.code}</span></div>
            <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${unit.photos.length >= 3 ? 'bg-tone-success-bg text-tone-success' : 'bg-tone-neutral-bg text-tone-neutral'}`}>
              {unit.photos.length >= 3 ? '✓ ครบแล้ว' : `${unit.photos.length}/3 รูป`}
            </span>
          </div>
          <div className="min-h-[136px] rounded-2xl bg-sunken p-3 text-[13px]">
            <p className="mb-1.5 font-semibold">ในรูปควรเห็น</p>
            <ul className="flex flex-wrap gap-1.5">
              {['เห็นของทั้งชิ้น ทุกด้าน', 'ชิ้นส่วนที่ถอดแยกได้', 'อุปกรณ์เสริมที่ยืมไปด้วย'].map(label => <li key={label} className="rounded-full bg-white px-2.5 py-1">{label}</li>)}
            </ul>
          </div>
          <div className="flex flex-wrap gap-2">
            {unit.photos.map((file, n) => <div key={n} className="relative grid size-[72px] place-items-center overflow-hidden rounded-2xl bg-[#e4e2f2]">
              <Photo file={file} />
              <button type="button" className="absolute top-1 right-1 grid size-5 place-items-center rounded-full bg-[#4b4b56] text-white"
                aria-label={`ลบรูปที่ ${n + 1} ของชิ้นที่ ${index + 1}`} onClick={() => update(index, { photos: unit.photos.filter((_, i) => i !== n) })}><X aria-hidden size={13} /></button>
            </div>)}
            {unit.photos.length < 4 && <Capture multiple needsPhoto={unit.photos.length < 3} label={`ถ่ายรูปชิ้นที่ ${index + 1}`} onFiles={files => update(index, { photos: [...unit.photos, ...files].slice(0, 4) })} />}
          </div>
          <label className="relative flex min-h-11 cursor-pointer items-center justify-between gap-2 text-sm">
            ชิ้นนี้มีจุดเสียหาย หรือของไม่ครบ
            <input type="checkbox" role="switch" className="peer sr-only" checked={Boolean(unit.issue)} onChange={e => update(index, { issue: e.target.checked ? { note: '' } : undefined })} />
            <span aria-hidden className="relative h-[26px] w-11 shrink-0 rounded-full bg-[#e3e7f1] after:absolute after:top-[3px] after:left-[3px] after:size-5 after:rounded-full after:bg-white after:shadow-[0_1px_3px_#0002] peer-checked:bg-accent peer-checked:after:translate-x-[18px] peer-focus-visible:outline-2 peer-focus-visible:outline-accent" />
          </label>
          {unit.issue && <div className="grid gap-2 rounded-2xl bg-sunken p-3"><label>รายละเอียดปัญหา<textarea className="block w-full rounded-xl bg-white p-2" value={unit.issue.note} onChange={e => update(index, { issue: { ...unit.issue!, note: e.target.value } })} /></label>
            {unit.issue.photo && <Photo file={unit.issue.photo} />}
            <Capture label="ถ่ายรูปจุดที่มีปัญหา" onFiles={files => update(index, { issue: { ...unit.issue!, photo: files[0] } })} />
          </div>}
        </section>)}
      </> : <>
        <div className="mt-0.5 px-1">
          <h2 className="text-2xl leading-8 font-semibold">วางของ<span className="font-medium text-[#7b8499]">ที่จุดคืน</span></h2>
          <p className="mt-1 text-sm leading-[21px] text-ink-muted">หากไม่มี Staff ที่ประจำจุด สามารถวางอุปกรณ์ไว้ในบริเวณที่กำหนดได้เลยค่ะ</p>
        </div>
        <section className={`${card} overflow-hidden`}>
          <div className="relative">
            <img className="h-[150px] w-full object-cover" src={returnMap} alt="แผนผังตัวอย่างบริเวณจุดคืน" />
            <span className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-semibold shadow-sm"><MapPin aria-hidden size={13} />{request.club}</span>
          </div>
          <div className="flex items-center justify-between gap-2 px-4 py-3">
            <div><h3 className="text-[15px] font-semibold">{request.club}</h3><p className="text-[13px] text-ink-muted">{location}</p></div>
            <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`} target="_blank" rel="noreferrer" className="tap inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full bg-accent px-4 text-sm font-semibold text-white"><MapPin aria-hidden size={15} />นำทาง</a>
          </div>
        </section>
        <section className={`${card} grid gap-3 p-4`}>
          <div className="flex items-center justify-between gap-2"><h3 className="text-[15px] font-semibold">จุดคืนของ</h3><span className="rounded-full bg-sunken px-2.5 py-1 text-xs font-semibold text-ink-muted">ชมรมกำหนดไว้</span></div>
          <div className="grid h-[150px] place-items-center rounded-[18px] bg-sunken px-4 text-center text-[13px] text-ink-muted">ยังไม่มีรูปจุดคืนจาก Staff</div>
          <p className="font-semibold">{location}</p>
        </section>
        <ol className="grid gap-3 rounded-[22px] bg-frost-soft p-4">
          {[
            ['เก็บของให้ครบทุกชิ้น', 'รวมอุปกรณ์เสริมที่ยืมไปด้วย ใส่กล่องหรือกระเป๋าเดิม (ถ้ามี)'],
            ['วางที่จุดคืน', 'โดยจัดวางอุปกรณ์ให้เรียบร้อยค่ะ'],
            ['ถ่ายรูป แล้วกดยืนยัน', 'ให้เห็นของวางอยู่ที่จุดคืน'],
          ].map(([title, note], index) => <li key={title} className="flex items-start gap-3">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-accent text-sm font-semibold text-white">{index + 1}</span>
            <div><h3 className="text-[15px] font-semibold">{title}</h3><p className="text-[13px] leading-5 text-ink-muted">{note}</p></div>
          </li>)}
        </ol>
        <PlacementGallery photos={placementPhotos} onAdd={files => setPlacementPhotos(previous => [...previous, ...files])} />
        {error && <p role="alert" className="text-sm text-tone-danger">{error}</p>}
      </>}
    </div>
    <ReturnFooter>
      {step === 0 && !ready && <p className="text-center text-[13px] text-ink-muted">{missing ? `อีก ${missing} รูปก็ครบ` : 'เพิ่มรายละเอียดและรูปจุดที่มีปัญหาก่อนค่ะ'}</p>}
      {step === 0
        ? <button type="button" className={`group ${action}`} disabled={!ready} onClick={() => moveToStep(1)}>ไปวางของ<ActionArrow /></button>
        : <button type="button" className={`group ${action}`} disabled={!placementPhotos.length || busy} onClick={confirm}>{busy ? 'กำลังบันทึก' : 'ยืนยันว่าคืนแล้ว'}<ActionArrow /></button>}
    </ReturnFooter>
  </>
}
