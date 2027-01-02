import StatusBadge from '../../../components/member/StatusBadge'
import { awaitingInspection } from '../../borrowing/status-labels'
import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown, ChevronRight, MapPin, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import EquipmentThumb from '../../../components/member/EquipmentThumb'
import cameraArtwork from '../../../assets/member/account/club-camera.svg'
import { getActivities, getReturnExample } from '../../borrowing/tracking'
import { getEquipment } from '../../equipment/catalog'
import {
  clearMissingDropoffReceipt,
  findDropoff,
  type Dropoff,
  type UnitEvidence,
} from '../dropoff'
import { findDemoDropoff } from '../demo-dropoff'
import { getReturnHistory } from '../return-history'
import { receiptPath, returnDeadline, time, timeSpan } from '../dropoff-display'
import { action, card, frame, ReturnFooter, ReturnHeader, Steps } from './ReturnDropoffLayout'
import { PlacementGallery } from './ReturnEvidencePhotos'
import ReturnScoreRules from './ReturnScoreRules'

function UnitPhotos({ unit, index }: { unit: UnitEvidence; index: number }) {
  const [showIssue, setShowIssue] = useState(false)
  const { issue } = unit
  const issuePhotos = issue?.photo ? [issue.photo, ...(issue.additionalPhotos ?? [])] : []
  const label = showIssue ? 'จุดเสียหาย' : 'สภาพอุปกรณ์'
  return (
    <details name="return-unit" open={index === 0} className="group">
      <summary className="flex cursor-pointer list-none items-center gap-3 py-3 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-x-2 text-xs text-ink-muted">
            ชิ้นที่ {index + 1}
            {issue && <span className="font-semibold text-tone-warning">แจ้งเสียหาย</span>}
          </span>
          <span className="block text-base font-semibold wrap-anywhere">{unit.name}</span>
        </span>
        <ChevronDown
          aria-hidden
          size={18}
          className="shrink-0 text-ink-muted group-open:rotate-180"
        />
      </summary>
      <div className="grid gap-3 pb-3">
        {issuePhotos.length > 0 && (
          <div
            role="group"
            aria-label="ประเภทรูป"
            className="grid grid-cols-2 rounded-full bg-gray-100 p-1"
          >
            {['สภาพอุปกรณ์', 'จุดเสียหาย'].map((title, i) => (
              <button
                key={title}
                type="button"
                aria-pressed={label === title}
                onClick={() => setShowIssue(i === 1)}
                className="min-h-11 rounded-full text-sm font-semibold text-ink-muted aria-pressed:bg-white aria-pressed:text-ink aria-pressed:shadow-sm"
              >
                {title}
              </button>
            ))}
          </div>
        )}
        <PlacementGallery
          key={label}
          label={label}
          photos={showIssue ? issuePhotos : unit.photos}
        />
        {issue && (showIssue || !issuePhotos.length) && (
          <p className="whitespace-pre-wrap wrap-anywhere text-sm leading-relaxed">{issue.note}</p>
        )}
      </div>
    </details>
  )
}

export default function DropoffReceipt({ id }: { id: string }) {
  const [record, setRecord] = useState<Dropoff>()
  const [message, setMessage] = useState('กำลังเปิดหลักฐานการวางของ')
  const [reviewStep, setReviewStep] = useState<number>()
  const evidenceTitle = useRef<HTMLHeadingElement>(null)
  const evidence = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    let active = true
    findDemoDropoff(id)
      .then((demo) => demo ?? findDropoff(id))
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
  useEffect(() => {
    if (reviewStep === undefined) return
    evidence.current?.showModal()
    evidenceTitle.current?.focus()
    if (evidence.current) evidence.current.scrollTop = 0
  }, [reviewStep])

  const backTo = record ? `/member/borrowings/${record.requestId}` : '/member/borrowings'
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

  const example = getReturnExample(record.requestId)
  const activities = example ? [example] : getActivities()
  const request = activities
    .flatMap((activity) => activity.requests)
    .find((entry) => entry.id === record.requestId)
  const inspected = getReturnHistory()
    .find((entry) => entry.requestId === record.requestId)
    ?.receipts.findLast((receipt) => receipt.id.startsWith('RT-' + record.requestId + '-'))
  const closed = inspected?.remaining === 0
  const difference = record.submittedAt - record.dueAt
  const deadline = returnDeadline(record.dueAt, record.submittedAt)
  const late = deadline.tone === 'danger'
  const minutesEarly = Math.floor(-difference / 60000)
  const placementPhotos = [record.placement, ...(record.additionalPlacementPhotos ?? [])]

  return (
    <>
      <ReturnHeader backTo={backTo} />
      <div className={frame}>
        <Steps current={2} onReview={setReviewStep} />
        <section className={`${card} p-[18px]`}>
          <div className="flex items-center gap-3">
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-tone-success-bg text-tone-success">
              <Check aria-hidden size={24} strokeWidth={2.5} />
            </span>
            <div>
              <h2 className="text-xl font-bold">วางคืนเรียบร้อย</h2>
              <p className="text-[13px] text-ink-muted">
                {record.title} · {record.requestId}
              </p>
            </div>
          </div>
          <div className="mt-3.5 flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-xs text-ink-muted">วางของเมื่อ</p>
              <p className="text-[40px] leading-[44px] font-bold tracking-tight">
                {time(record.submittedAt)}
              </p>
            </div>
            <div className="text-right">
              <span
                className={`inline-flex min-h-7 items-center gap-1 rounded-full px-2.5 text-[13px] font-semibold ${late ? 'bg-tone-danger-bg text-tone-danger' : 'bg-tone-success-bg text-tone-success'}`}
              >
                {late
                  ? 'หลังเวลาที่กำหนด'
                  : difference < 0
                    ? minutesEarly > 0
                      ? `ก่อนกำหนด ${timeSpan(minutesEarly)}`
                      : 'ก่อนกำหนดไม่ถึง 1 นาที'
                    : 'ส่งตรงเวลา'}
              </span>
              {late && <p className="mt-1 text-xs text-tone-danger">{deadline.note}</p>}
              <p className="mt-1 text-xs text-ink-muted">กำหนด {time(record.dueAt)}</p>
            </div>
          </div>
          <div className="relative mt-4 grid gap-3.5 border-y-2 border-dashed border-[#e3e7f1] py-3.5">
            <h3 className="text-xs font-semibold text-ink-muted">
              {record.club} · {record.units.length} ชิ้น
            </h3>
            {['top-0', 'bottom-0'].map((edge) => (
              <span
                aria-hidden
                key={edge}
                className={`pointer-events-none absolute inset-x-0 ${edge} block before:absolute before:-left-7 before:size-5 before:rounded-full before:bg-[#d7e3f8] after:absolute after:-right-7 after:size-5 after:rounded-full after:bg-[#d4dcfa] ${edge === 'top-0' ? '-translate-y-1/2' : 'translate-y-1/2'} before:-translate-y-1/2 after:-translate-y-1/2`}
              />
            ))}
            {record.units.map((unit, index) => (
              <div key={index} className="flex items-center gap-3">
                <EquipmentThumb
                  image={
                    unit.equipmentId === 'EQ-CAM-110'
                      ? cameraArtwork
                      : getEquipment(
                          unit.equipmentId ??
                            request?.items.find(
                              ({ equipmentId }) => getEquipment(equipmentId)?.name === unit.name,
                            )?.equipmentId,
                        )?.image
                  }
                  alt=""
                  className="size-11!"
                />
                <span className="min-w-0 flex-1 text-sm font-semibold wrap-anywhere">
                  {unit.name}
                </span>
                {unit.issue ? (
                  <span className="rounded-full bg-tone-warning-bg px-2.5 py-1 text-xs font-semibold text-tone-warning">
                    แจ้งเสียหาย
                  </span>
                ) : (
                  <span className="text-xs text-ink-muted">×1</span>
                )}
              </div>
            ))}
          </div>
          <ol
            aria-label="สถานะตรวจรับ"
            className="mt-3 grid grid-cols-3 gap-1.5 text-center text-xs font-semibold"
          >
            {['วางแล้ว', 'รอ Staff ตรวจ', 'ปิดรายการ'].map((label, index) => (
              <li
                key={label}
                aria-current={!closed && index === 1 ? 'step' : undefined}
                className={
                  closed || index === 0
                    ? 'text-tone-success'
                    : index === 1
                      ? 'text-tone-warning'
                      : 'text-ink-muted'
                }
              >
                <span
                  aria-hidden
                  className={`mb-2 block h-1.5 rounded-full ${closed || index === 0 ? 'bg-tone-success' : index === 1 ? 'bg-tone-warning' : 'bg-[#e3e7f1]'}`}
                />
                {closed && index === 1 ? 'Staff ตรวจแล้ว' : label}
              </li>
            ))}
          </ol>
        </section>
        <section className={`${card} flex items-center justify-between gap-2 px-4 py-3`}>
          <div>
            <h2><StatusBadge label={closed ? 'ตรวจรับแล้ว' : awaitingInspection} size="md" /></h2>
            <p className="text-xs text-ink-muted">
              {closed ? inspected?.inspection : 'เมื่อ Staff ปิดรายการ'}
            </p>
          </div>
          <ReturnScoreRules />
        </section>
        <p className="px-2 text-center text-xs text-ink-muted">ไม่เห็นด้วยกับผลตรวจ ขอทบทวนได้ภายใน 3 วัน</p>
      </div>
      <dialog
        ref={evidence}
        aria-labelledby="return-evidence-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close()
        }}
        onClose={() => setReviewStep(undefined)}
        className="fixed inset-x-0 top-auto bottom-0 mx-auto max-h-[90dvh] w-full max-w-[560px] overflow-y-auto overscroll-contain rounded-t-[28px] bg-white p-0 text-ink backdrop:bg-gray-900/50 backdrop:backdrop-blur-[3px] backdrop:backdrop-grayscale"
      >
        <header className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b border-gray-100 bg-white py-3 pr-4 pl-5">
          <h2
            ref={evidenceTitle}
            tabIndex={-1}
            id="return-evidence-title"
            className="text-xl font-bold outline-none"
          >
            {reviewStep === 0 ? 'รูปอุปกรณ์ก่อนคืน' : 'รูปที่จุดคืน'}
          </h2>
          <form method="dialog">
            <button
              type="submit"
              aria-label="ปิดหลักฐานการคืน"
              className="tap grid size-11 place-items-center rounded-full bg-gray-100"
            >
              <X aria-hidden size={18} />
            </button>
          </form>
        </header>
        <div className="px-5 pb-[max(12px,env(safe-area-inset-bottom))]">
          {reviewStep === 0 && (
            <div className="divide-y divide-gray-200">
              {record.units.map((unit, i) => (
                <UnitPhotos key={i} unit={unit} index={i} />
              ))}
            </div>
          )}
          {reviewStep === 1 && (
            <div className="grid gap-3 py-4">
              <p className="flex items-start gap-2 text-sm text-ink-muted wrap-anywhere">
                <MapPin aria-hidden size={17} className="mt-0.5 shrink-0" />
                {record.location}
              </p>
              <PlacementGallery photos={placementPhotos} />
            </div>
          )}
          {inspected && (
            <div className="grid border-t border-gray-200 pt-1 text-sm font-semibold text-ink-muted">
              <Link
                className="flex min-h-11 items-center justify-between"
                to={receiptPath(inspected.id)}
              >
                ดูผลตรวจจาก Staff <ChevronRight aria-hidden size={16} />
              </Link>
            </div>
          )}
        </div>
      </dialog>
      <ReturnFooter>
        <Link to="/member" className={action}>
          กลับหน้าแรก
        </Link>
      </ReturnFooter>
    </>
  )
}
