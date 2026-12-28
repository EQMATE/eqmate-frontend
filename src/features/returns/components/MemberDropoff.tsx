import { useEffect, useState } from 'react'
import { MapPin, X } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import StaffContactCard from '../../../components/member/StaffContactCard'
import EquipmentThumb from '../../../components/member/EquipmentThumb'
import cameraArtwork from '../../../assets/member/account/club-camera.svg'
import returnMap from '../../../assets/member/transactions/return-map.svg'
import { borrowingAccess } from '../../borrowing/guest-policy'
import { demoNow } from '../../borrowing/tracking'
import { getEquipment } from '../../equipment/catalog'
import { scoreCaseQuery } from '../../reliability-score/score-data'
import { findDropoff, submitDropoff, type UnitEvidence } from '../dropoff'
import type { currentLoans } from '../return-history'
import { receiptPath } from '../dropoff-display'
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
import { Capture, Photo, PlacementGallery } from './ReturnEvidencePhotos'

type Loan = ReturnType<typeof currentLoans>[number]

export default function MemberDropoff({
  loan,
  location,
  backTo,
  detailsTo,
}: {
  loan: Loan
  location: string
  backTo: string
  detailsTo: string
}) {
  const { request, outstanding } = loan
  const navigate = useNavigate()
  const { search, state } = useLocation()
  const caseQuery = scoreCaseQuery(new URLSearchParams(search).get('case'))
  const dueAt = Date.parse(`2026-11-${String(loan.day).padStart(2, '0')}T${loan.time}:00+07:00`)
  const id =
    'drop-' + request.id + '-' + outstanding.map((item) => item.id + '-' + item.remaining).join('_')
  const [units, setUnits] = useState<UnitEvidence[]>(() =>
    outstanding.flatMap((item) =>
      Array.from({ length: item.remaining }, (_, index) => ({
        name: item.name,
        code: request.pickupAssetCodes?.[item.id]?.split(', ')[index] ?? item.id,
        photos: [],
      })),
    ),
  )
  const [step, setStep] = useState(0)
  const [placementPhotos, setPlacementPhotos] = useState<File[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    findDropoff(id)
      .then((record) => {
        if (record && active) navigate(receiptPath(id) + caseQuery, { replace: true, state })
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [id, navigate, caseQuery, state])
  function update(index: number, patch: Partial<UnitEvidence>) {
    setUnits((previous) => previous.map((unit, i) => (i === index ? { ...unit, ...patch } : unit)))
  }
  const ready = units.every(
    (unit) =>
      unit.photos.length >= 3 && (!unit.issue || (unit.issue.photo && unit.issue.note.trim())),
  )
  async function confirm() {
    const [placement, ...additionalPlacementPhotos] = placementPhotos
    if (!placement || !ready || busy) return
    setBusy(true)
    setError('')
    try {
      await submitDropoff({
        id,
        requestId: request.id,
        club: request.club,
        title: loan.loan.title,
        location,
        submittedAt: demoNow,
        dueAt,
        units,
        placement,
        additionalPlacementPhotos,
      })
      navigate(receiptPath(id) + caseQuery, { replace: true, state })
    } catch {
      setError('บันทึกรูปและหลักฐานไม่ได้ กรุณาตรวจพื้นที่จัดเก็บแล้วลองอีกครั้ง')
      setBusy(false)
    }
  }
  const equipment = outstanding.flatMap((item) =>
    Array.from({ length: item.remaining }, () => getEquipment(item.id)),
  )
  const moveToStep = (next: number) => {
    setStep(next)
    window.scrollTo(0, 0)
  }
  return (
    <>
      <ReturnHeader backTo={backTo} onBack={step === 1 ? () => moveToStep(0) : undefined} />
      <div className={frame}>
        <ReturnTicket
          title={loan.loan.title}
          dueAt={dueAt}
          startDay={request.items[0]?.day}
          count={units.length}
          detailsTo={detailsTo}
          member={borrowingAccess(outstanding[0]?.id ?? '') === 'member'}
        />
        <Steps
          current={step}
          photosReady={ready}
          placementReady={placementPhotos.length > 0}
          onChange={busy ? undefined : moveToStep}
        />
        {step === 0 ? (
          <>
            <div className="mt-0.5 px-1">
              <h2 className="text-2xl leading-8 font-semibold">
                ถ่ายรูป<span className="font-medium text-[#7b8499]">ทีละชิ้น</span>
              </h2>
              <p className="mt-1 text-sm leading-[21px] text-ink-muted">
                <span className="font-bold text-tone-danger">*</span> จำเป็น · ชิ้นละอย่างน้อย 3 รูป
                ใช้ยืนยันว่าคืนครบและสภาพปกติ
              </p>
            </div>
            {units.map((unit, index) => (
              <section className={`${card} grid gap-3 p-3.5`} key={unit.code + index}>
                <div className="flex items-center gap-3">
                  <EquipmentThumb
                    image={
                      equipment[index]?.category === 'กล้องและถ่ายภาพ' &&
                      equipment[index]?.id.startsWith('EQ-CAM-1')
                        ? cameraArtwork
                        : equipment[index]?.image
                    }
                    alt=""
                    className="size-12!"
                  />
                  <div className="min-w-0 flex-1">
                    <small className="block text-xs text-ink-muted">
                      ชิ้นที่ {index + 1} จาก {units.length}
                    </small>
                    <h3 className="font-semibold leading-5">{unit.name}</h3>
                    <span className="block font-code text-xs text-ink-muted">{unit.code}</span>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${unit.photos.length >= 3 ? 'bg-tone-success-bg text-tone-success' : 'bg-tone-neutral-bg text-tone-neutral'}`}
                  >
                    {unit.photos.length >= 3 ? '✓ ครบแล้ว' : `${unit.photos.length}/3 รูป`}
                  </span>
                </div>
                <div className="min-h-[136px] rounded-2xl bg-sunken p-3 text-[13px]">
                  <p className="mb-1.5 font-semibold">ในรูปควรเห็น</p>
                  <ul className="flex flex-wrap gap-1.5">
                    {['เห็นของทั้งชิ้น ทุกด้าน', 'ชิ้นส่วนที่ถอดแยกได้', 'อุปกรณ์เสริมที่ยืมไปด้วย'].map((label) => (
                      <li key={label} className="rounded-full bg-white px-2.5 py-1">
                        {label}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="flex flex-wrap gap-2">
                  {unit.photos.map((file, n) => (
                    <div
                      key={n}
                      className="relative grid size-[72px] place-items-center overflow-hidden rounded-2xl bg-[#e4e2f2]"
                    >
                      <Photo file={file} />
                      <button
                        type="button"
                        className="absolute top-1 right-1 grid size-5 place-items-center rounded-full bg-[#4b4b56] text-white"
                        aria-label={`ลบรูปที่ ${n + 1} ของชิ้นที่ ${index + 1}`}
                        onClick={() =>
                          update(index, { photos: unit.photos.filter((_, i) => i !== n) })
                        }
                      >
                        <X aria-hidden size={13} />
                      </button>
                    </div>
                  ))}
                  {unit.photos.length < 4 && (
                    <Capture
                      multiple
                      needsPhoto={unit.photos.length < 3}
                      label={`ถ่ายรูปชิ้นที่ ${index + 1}`}
                      onFiles={(files) =>
                        update(index, { photos: [...unit.photos, ...files].slice(0, 4) })
                      }
                    />
                  )}
                </div>
                <label className="relative flex min-h-11 cursor-pointer items-center justify-between gap-2 text-sm">
                  ชิ้นนี้มีจุดเสียหาย หรือของไม่ครบ
                  <input
                    type="checkbox"
                    role="switch"
                    className="peer sr-only"
                    checked={Boolean(unit.issue)}
                    onChange={(e) =>
                      update(index, { issue: e.target.checked ? { note: '' } : undefined })
                    }
                  />
                  <span
                    aria-hidden
                    className="relative h-[26px] w-11 shrink-0 rounded-full bg-[#e3e7f1] after:absolute after:top-[3px] after:left-[3px] after:size-5 after:rounded-full after:bg-white after:shadow-[0_1px_3px_#0002] peer-checked:bg-accent peer-checked:after:translate-x-[18px] peer-focus-visible:outline-2 peer-focus-visible:outline-accent"
                  />
                </label>
                {unit.issue && (
                  <div className="grid gap-2 rounded-2xl bg-sunken p-3">
                    <label>
                      รายละเอียดปัญหา
                      <textarea
                        className="block w-full rounded-xl bg-white p-2"
                        value={unit.issue.note}
                        onChange={(e) =>
                          update(index, { issue: { ...unit.issue!, note: e.target.value } })
                        }
                      />
                    </label>
                    {unit.issue.photo && <Photo file={unit.issue.photo} />}
                    <Capture
                      label="ถ่ายรูปจุดที่มีปัญหา"
                      onFiles={(files) =>
                        update(index, { issue: { ...unit.issue!, photo: files[0] } })
                      }
                    />
                  </div>
                )}
              </section>
            ))}
          </>
        ) : (
          <>
            <div className="mt-0.5 px-1">
              <h2 className="text-2xl leading-8 font-semibold">
                วางของ<span className="font-medium text-[#7b8499]">ที่จุดคืน</span>
              </h2>
              <p className="mt-1 text-sm leading-[21px] text-ink-muted">
                หากไม่มี Staff ที่ประจำจุด สามารถวางอุปกรณ์ไว้ในบริเวณที่กำหนดได้เลยค่ะ
              </p>
            </div>
            <section className={`${card} overflow-hidden`}>
              <div className="relative">
                <img
                  className="h-[150px] w-full object-cover"
                  src={returnMap}
                  alt="แผนผังตัวอย่างบริเวณจุดคืน"
                />
                <span className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-semibold shadow-sm">
                  <MapPin aria-hidden size={13} />
                  {request.club}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 px-4 py-3">
                <div>
                  <h3 className="text-[15px] font-semibold">{request.club}</h3>
                  <p className="text-[13px] text-ink-muted">{location}</p>
                </div>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="tap inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full bg-accent px-4 text-sm font-semibold text-white"
                >
                  <MapPin aria-hidden size={15} />
                  นำทาง
                </a>
              </div>
            </section>
            <section className={`${card} grid gap-3 p-4`}>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[15px] font-semibold">จุดคืนของ</h3>
                <span className="rounded-full bg-sunken px-2.5 py-1 text-xs font-semibold text-ink-muted">
                  ชมรมกำหนดไว้
                </span>
              </div>
              <div className="grid h-[150px] place-items-center rounded-[18px] bg-sunken px-4 text-center text-[13px] text-ink-muted">
                ยังไม่มีรูปจุดคืนจาก Staff
              </div>
              <p className="font-semibold">{location}</p>
            </section>
            <StaffContactCard />
            <ol className="grid gap-3 rounded-[22px] bg-frost-soft p-4">
              {[
                ['เก็บของให้ครบทุกชิ้น', 'รวมอุปกรณ์เสริมที่ยืมไปด้วย ใส่กล่องหรือกระเป๋าเดิม (ถ้ามี)'],
                ['วางที่จุดคืน', 'โดยจัดวางอุปกรณ์ให้เรียบร้อยค่ะ'],
                ['ถ่ายรูป แล้วกดยืนยัน', 'ให้เห็นของวางอยู่ที่จุดคืน'],
              ].map(([title, note], index) => (
                <li key={title} className="flex items-start gap-3">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-accent text-sm font-semibold text-white">
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="text-[15px] font-semibold">{title}</h3>
                    <p className="text-[13px] leading-5 text-ink-muted">{note}</p>
                  </div>
                </li>
              ))}
            </ol>
            <PlacementGallery
              photos={placementPhotos}
              onAdd={(files) => setPlacementPhotos((previous) => [...previous, ...files])}
            />
            {error && (
              <p role="alert" className="text-sm text-tone-danger">
                {error}
              </p>
            )}
          </>
        )}
      </div>
      <ReturnFooter>
        {step === 0 ? (
          <button type="button" className={`group ${action}`} onClick={() => moveToStep(1)}>
            ไปจุดคืน
            <ActionArrow />
          </button>
        ) : (
          <button
            type="button"
            className={`group ${action}`}
            disabled={!ready || !placementPhotos.length || busy}
            onClick={confirm}
          >
            {busy ? 'กำลังบันทึก' : 'ยืนยันว่าคืนแล้ว'}
            <ActionArrow />
          </button>
        )}
      </ReturnFooter>
    </>
  )
}
