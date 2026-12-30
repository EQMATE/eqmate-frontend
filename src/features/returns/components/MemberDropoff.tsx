import { useEffect, useRef, useState } from 'react'
import { Check, ChevronRight, Copy, Info, MapPin, Phone, X } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import EquipmentThumb from '../../../components/member/EquipmentThumb'
import Button from '../../../components/ui/Button'
import returnSpotPhoto from '../../../assets/member/transactions/photography-return-spot.webp'
import cameraArtwork from '../../../assets/member/account/club-camera.svg'
import { borrowingAccess } from '../../borrowing/guest-policy'
import { demoNow } from '../../borrowing/tracking'
import { getEquipment, photographyClub } from '../../equipment/catalog'
import { scoreCaseQuery } from '../../reliability-score/score-data'
import { findDropoff, submitDropoff, type UnitEvidence } from '../dropoff'
import type { currentLoans } from '../return-history'
import { receiptPath } from '../dropoff-display'
import {
  action,
  card,
  frame,
  ReturnFooter,
  ReturnHeader,
  ReturnTicket,
  Steps,
} from './ReturnDropoffLayout'
import { Capture, Photo } from './ReturnEvidencePhotos'

type Loan = ReturnType<typeof currentLoans>[number]
const savingLabel = 'กำลังบันทึกการคืน…'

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
        equipmentId: item.id,
        name: item.name,
        code: request.pickupAssetCodes?.[item.id]?.split(', ')[index] ?? item.id,
        photos: [],
      })),
    ),
  )
  const contact = useRef<HTMLDialogElement>(null)
  const checklist = useRef<HTMLDialogElement>(null)
  const [focusTarget, setFocusTarget] = useState<{ id: string }>()
  const [contactMessage, setContactMessage] = useState('')
  const staffName =
    request.club === photographyClub ? 'พิมพ์ชนก' : request.club === 'ชมรมเดินป่า' ? 'ธนกร' : ''
  const contactNumber = '08X-XXX-XXXX'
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
  const missingByUnit = units.map((unit, index) => {
    const missing: { target: string; reason: string; action: string }[] = []
    if (unit.photos.length < 3)
      missing.push({
        target: `return-photos-${index}`,
        reason: `เพิ่มรูปอุปกรณ์อีก ${3 - unit.photos.length} รูป`,
        action: 'ไปเพิ่มรูป',
      })
    if (unit.issue && !unit.issue.photo)
      missing.push({
        target: `return-issue-photos-${index}`,
        reason: 'เพิ่มรูปจุดที่เสียหายอย่างน้อย 1 รูป',
        action: 'ไปเพิ่มรูป',
      })
    if (unit.issue && unit.issue.note.trim().length < 50)
      missing.push({
        target: `return-issue-${index}`,
        reason: `เพิ่มรายละเอียดอีก ${50 - unit.issue.note.trim().length} ตัวอักษร`,
        action: 'ไปเขียนรายละเอียด',
      })
    return missing
  })
  const incomplete = missingByUnit.filter((missing) => missing.length > 0).length
  const ready = incomplete === 0
  const placementReady = placementPhotos.length > 0
  useEffect(() => {
    if (!focusTarget) return
    const target = document.getElementById(focusTarget.id)
    target?.focus({ preventScroll: true })
    target?.scrollIntoView({ block: 'center' })
  }, [focusTarget])

  function showRequirement(nextStep: number, target: string) {
    checklist.current?.close()
    setStep(nextStep)
    setFocusTarget({ id: target })
  }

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
        submittedAt: request.id.startsWith('TX-HK-') ? dueAt - 28 * 60_000 : demoNow,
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
  const moveToStep = (next: number) => {
    setStep(next)
    window.scrollTo(0, 0)
  }
  const [, returnRoom = location, returnBuilding] = location.match(/^(.+?)\s+(อาคาร.+)$/) ?? []
  const returnPoint = (
    <div className="grid gap-3 min-[360px]:grid-cols-[minmax(0,1fr)_auto] min-[360px]:items-center">
      <div className="grid min-w-0 gap-0.5">
        <p className="text-xs leading-4 text-ink-muted">จุดคืน</p>
        <p className="text-sm leading-5 font-semibold wrap-break-word">{returnRoom}</p>
        {returnBuilding && <p className="text-xs leading-4 text-ink-muted">{returnBuilding}</p>}
      </div>
      <div className="flex justify-self-end gap-2.5">
        <button
          type="button"
          aria-label="ติดต่อ Staff"
          aria-haspopup="dialog"
          onClick={() => {
            setContactMessage('')
            contact.current?.showModal()
          }}
          className="tap grid size-11 place-items-center rounded-full bg-accent-soft text-accent"
        >
          <Phone aria-hidden size={16} />
        </button>
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`}
          target="_blank"
          rel="noreferrer"
          className="tap flex min-h-11 items-center gap-1.5 rounded-full bg-accent-soft px-3.5 text-sm font-semibold whitespace-nowrap text-accent-strong"
        >
          <MapPin aria-hidden size={15} />
          นำทาง
        </a>
      </div>
    </div>
  )
  const itemImages = units.map((unit) =>
    unit.equipmentId === 'EQ-CAM-110' ? cameraArtwork : getEquipment(unit.equipmentId)?.image,
  )
  const itemRows = units.map((unit, index) => (
    <div key={unit.code + index} className="flex items-center gap-3 rounded-2xl bg-sunken p-2.5">
      <EquipmentThumb image={itemImages[index]} alt="" className="size-14! bg-white" />
      <div className="min-w-0 flex-1">
        <h3 className="text-[15px] leading-5 font-semibold">{unit.name}</h3>
        <span className="block font-code text-xs text-ink-muted">{unit.code}</span>
      </div>
      <span className="text-sm font-semibold text-ink-muted">×1</span>
    </div>
  ))
  return (
    <>
      <ReturnHeader
        backTo={backTo}
        detailsTo={detailsTo}
        onBack={step === 1 ? () => moveToStep(0) : undefined}
      />
      <div className={frame}>
        <ReturnTicket
          title={`${loan.loan.title} · ${request.id}`}
          dueAt={dueAt}
          startDay={request.items[0]?.day}
          count={units.length}
          progress={step === 0 ? `ครบแล้ว ${units.length - incomplete}/${units.length}` : 'รอวางของ'}
          member={borrowingAccess(outstanding[0]?.id ?? '') === 'member'}
        />
        <Steps
          current={step}
          photosReady={ready}
          placementReady={placementReady}
          onChange={busy ? undefined : moveToStep}
          onFinish={confirm}
        />
        {step === 0 ? (
          <>
            <div className="mt-0.5 px-1">
              <h2 className="text-2xl leading-8 font-bold">
                ถ่ายรูป{' '}
                <span className="font-medium text-[#7b8499]">
                  {units.length === 1 ? 'ก่อนคืน' : 'ทีละชิ้น'}
                </span>
              </h2>
              <p className="mt-1 text-sm text-ink-muted">
                <strong className="text-tone-danger">*</strong> ถ่ายชิ้นละ 3–8 รูป ให้เห็นสภาพของชัด ๆ
              </p>
              <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[13px] font-semibold">
                {['ครบทุกด้าน', 'ชิ้นส่วนแยก', 'อุปกรณ์เสริม'].map((label) => (
                  <li key={label} className="flex items-center gap-1">
                    <Check aria-hidden size={13} className="text-accent" />
                    {label}
                  </li>
                ))}
              </ul>
            </div>
            <section className={`${card} grid gap-3 p-3.5`}>
              <h3 className="font-bold">{request.club}</h3>
              {returnPoint}
            </section>
            {units.map((unit, index) => {
              const complete = missingByUnit[index].length === 0
              return (
                <section
                  id={`return-unit-${index}`}
                  tabIndex={-1}
                  className={`${card} grid scroll-mt-4 gap-3 p-3.5`}
                  key={unit.code + index}
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                    <span className="text-ink-muted">
                      {units.length === 1 ? request.club : `ชิ้นที่ ${index + 1} จาก ${units.length}`}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-1 ${complete ? 'bg-tone-success-bg text-tone-success' : 'bg-tone-warning-bg text-tone-warning'}`}
                    >
                      {complete ? 'ครบแล้ว' : 'ยังไม่ครบ'}
                    </span>
                  </div>
                  {itemRows[index]}
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold">รูปอุปกรณ์ก่อนคืน</h3>
                    <span
                      className={`text-xs font-semibold ${unit.photos.length < 3 ? 'text-tone-warning' : 'text-tone-success'}`}
                    >
                      {unit.photos.length < 3
                        ? `${unit.photos.length}/3 รูป`
                        : `${unit.photos.length} รูป · ครบแล้ว`}
                    </span>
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
                    {unit.photos.length < 8 && (
                      <Capture
                        multiple
                        inputId={`return-photos-${index}`}
                        needsPhoto={unit.photos.length < 3}
                        label={`ถ่ายรูปชิ้นที่ ${index + 1}`}
                        onFiles={(files) =>
                          update(index, { photos: [...unit.photos, ...files].slice(0, 8) })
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
                    <div className="grid gap-2 rounded-2xl bg-tone-warning-bg p-3 text-sm text-tone-warning">
                      <h3 className="font-semibold">รูปจุดที่มีปัญหา *</h3>
                      <p className="text-xs">แนบอย่างน้อย 1 รูป แยกจากรูปอุปกรณ์ก่อนคืน</p>
                      <div className="grid grid-cols-4 gap-2 [&>label]:aspect-square [&>label]:size-full [&>label]:gap-1">
                        {[unit.issue.photo, ...(unit.issue.additionalPhotos ?? [])]
                          .filter((file): file is File => Boolean(file))
                          .map((file, photoIndex, files) => (
                            <div key={photoIndex} className="relative aspect-square min-w-0">
                              <Photo file={file} className="size-full rounded-2xl object-cover" />
                              <button
                                type="button"
                                aria-label={`ลบรูปปัญหาที่ ${photoIndex + 1}`}
                                className="absolute top-1 right-1 grid size-5 place-items-center rounded-full bg-[#4b4b56] text-white"
                                onClick={() => {
                                  const [photo, ...additionalPhotos] = files.filter(
                                    (_, i) => i !== photoIndex,
                                  )
                                  update(index, {
                                    issue: { ...unit.issue!, photo, additionalPhotos },
                                  })
                                }}
                              >
                                <X aria-hidden size={13} />
                              </button>
                            </div>
                          ))}
                        {(unit.issue.additionalPhotos?.length ?? 0) < 5 && (
                          <Capture
                            multiple
                            inputId={`return-issue-photos-${index}`}
                            needsPhoto={!unit.issue.photo}
                            label={`ถ่ายรูปจุดที่มีปัญหาชิ้นที่ ${index + 1}`}
                            onFiles={(files) => {
                              const issue = unit.issue!
                              const [photo, ...additionalPhotos] = [
                                ...(issue.photo ? [issue.photo] : []),
                                ...(issue.additionalPhotos ?? []),
                                ...files,
                              ].slice(0, 6)
                              update(index, { issue: { ...issue, photo, additionalPhotos } })
                            }}
                          />
                        )}
                      </div>
                      <label htmlFor={`return-issue-${index}`} className="font-semibold">
                        รายละเอียดปัญหา *
                      </label>
                      <textarea
                        id={`return-issue-${index}`}
                        className="min-h-16 rounded-xl bg-white p-2.5 text-ink"
                        value={unit.issue.note}
                        placeholder="เช่น ชิ้นส่วนหาย / มีรอยแตก"
                        onChange={(e) =>
                          update(index, { issue: { ...unit.issue!, note: e.target.value } })
                        }
                      />
                      <p className="text-right text-xs font-semibold">
                        {unit.issue.note.trim().length}/50 ตัวอักษรขั้นต่ำ
                      </p>
                    </div>
                  )}
                </section>
              )
            })}
          </>
        ) : (
          <>
            <div className="mt-0.5 px-1">
              <h2 className="text-2xl leading-8 font-semibold">
                วางของ<span className="font-medium text-[#7b8499]">ที่จุดคืน</span>
              </h2>
              <p className="mt-1 text-sm leading-[21px] text-ink-muted">
                หากไม่มี Staff ที่ประจำจุด สามารถวางอุปกรณ์ไว้ในบริเวณที่กำหนดได้เลย
              </p>
            </div>
            <section className={`${card} grid gap-3 p-3.5`}>
              <h3 className="font-bold">{request.club}</h3>
              {request.club === photographyClub && returnRoom === 'ห้องชมรมถ่ายภาพ' ? (
                <figure className="overflow-hidden rounded-2xl bg-sunken">
                  <img
                    src={returnSpotPhoto}
                    alt="โต๊ะสำหรับวางอุปกรณ์คืน อยู่ข้างประตูห้องชมรม"
                    className="aspect-[2/1] w-full object-cover"
                  />
                  <figcaption className="px-3.5 py-2.5">
                    <p className="text-xs font-semibold text-ink-muted">ภาพตัวอย่างจุดวางอุปกรณ์</p>
                    <p className="text-sm font-semibold">โต๊ะคืนของหน้าห้องชมรมถ่ายภาพ</p>
                  </figcaption>
                </figure>
              ) : (
                <p className="rounded-2xl bg-sunken p-3.5 text-sm text-ink-muted">
                  ติดต่อ Staff เพื่อยืนยันตำแหน่งวางอุปกรณ์
                </p>
              )}
              {returnPoint}
            </section>
            <section className={`${card} grid gap-2 p-3.5`}>
              <h3 className="text-sm font-semibold text-ink-muted">ของที่ต้องวาง {units.length} ชิ้น</h3>
              {itemRows}
            </section>
            <section
              id="return-placement"
              tabIndex={-1}
              className={`${card} grid scroll-mt-4 gap-3 p-3.5`}
            >
              <h3 className="text-sm font-bold">
                รูปตอนวาง <span className="text-tone-danger">*</span>{' '}
                <span className="text-xs font-normal text-ink-muted">
                  สูงสุด 3 รูป · ถ่ายให้เห็นครบทุกชิ้น
                </span>
              </h3>
              <div className="flex flex-wrap gap-2">
                {placementPhotos.map((file, index) => (
                  <div key={index} className="relative size-[72px]">
                    <Photo file={file} className="size-full rounded-2xl object-cover" />
                    <button
                      type="button"
                      aria-label={`ลบรูปตอนวางที่ ${index + 1}`}
                      className="absolute top-1 right-1 grid size-5 place-items-center rounded-full bg-[#4b4b56] text-white"
                      onClick={() =>
                        setPlacementPhotos((previous) => previous.filter((_, i) => i !== index))
                      }
                    >
                      <X aria-hidden size={13} />
                    </button>
                  </div>
                ))}
                {placementPhotos.length < 3 && (
                  <Capture
                    multiple
                    label="ถ่ายรูปตอนวางที่จุดคืน"
                    inputId="return-placement-photo"
                    needsPhoto={!placementPhotos.length}
                    onFiles={(files) =>
                      setPlacementPhotos((previous) => [...previous, ...files].slice(0, 3))
                    }
                  />
                )}
              </div>
            </section>
          </>
        )}
        {error && (
          <p role="alert" className="text-sm text-tone-danger">
            {error}
          </p>
        )}
      </div>
      <dialog
        ref={contact}
        aria-labelledby="return-staff-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close()
        }}
        className="fixed inset-x-0 top-auto bottom-[max(16px,env(safe-area-inset-bottom))] mx-auto max-h-[calc(100dvh-32px)] w-[calc(100%-32px)] max-w-[420px] overflow-y-auto rounded-[32px] bg-white p-0 text-ink backdrop:bg-black/50"
      >
        <div className="grid gap-[18px] px-4 py-5 text-center">
          <header className="grid justify-items-center gap-1.5">
            <span
              aria-hidden
              className="grid size-16 place-items-center rounded-full bg-accent-soft text-[25px] font-semibold text-accent"
            >
              {staffName ? staffName[0] : <Phone size={23} />}
            </span>
            <h2 id="return-staff-title" className="text-lg font-semibold">
              {staffName ? `${staffName} · Staff` : 'Staff'}
            </h2>
            <p className="text-[13px] text-ink-muted">{request.club}</p>
            <p className="text-[22px] font-semibold tracking-[.02em]">{contactNumber}</p>
          </header>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setContactMessage('เบอร์ตัวอย่างสำหรับแสดงผล โทรออกไม่ได้')}
              className="tap grid justify-items-center gap-1.5 text-[13px] font-semibold"
            >
              <span className="grid size-[60px] place-items-center rounded-full bg-accent text-white">
                <Phone aria-hidden size={19} />
              </span>
              โทร
            </button>
            <button
              type="button"
              className="tap grid justify-items-center gap-1.5 text-[13px] font-semibold"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(contactNumber)
                  setContactMessage('คัดลอกแล้ว')
                } catch {
                  setContactMessage('คัดลอกไม่ได้')
                }
              }}
            >
              <span className="grid size-[60px] place-items-center rounded-full bg-accent-soft text-accent">
                <Copy aria-hidden size={19} />
              </span>
              คัดลอก
            </button>
            <form method="dialog">
              <button
                type="submit"
                className="tap grid w-full justify-items-center gap-1.5 text-[13px] font-semibold"
              >
                <span className="grid size-[60px] place-items-center rounded-full bg-accent-soft text-accent">
                  <X aria-hidden size={21} />
                </span>
                ปิด
              </button>
            </form>
          </div>
          {contactMessage && (
            <p role="status" className="text-xs text-ink-muted">
              {contactMessage}
            </p>
          )}
        </div>
      </dialog>
      <dialog
        ref={checklist}
        aria-labelledby="return-checklist-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close()
        }}
        className="fixed inset-x-0 top-auto bottom-0 mx-auto max-h-[85dvh] w-full max-w-[560px] overflow-hidden rounded-t-[28px] bg-(image:--gradient-member) p-0 text-ink backdrop:bg-[#152339]/50"
      >
        <div className="flex max-h-[85dvh] flex-col">
          <header className="shrink-0 px-4 pt-2.5 pb-3">
            <div aria-hidden className="mx-auto mb-2 h-1 w-10 rounded-full bg-ink/15" />
            <div className="flex items-center justify-between gap-2 pl-1">
              <h2 id="return-checklist-title" className="text-lg leading-6 font-bold">
                สิ่งที่ต้องทำก่อนยืนยันคืน
              </h2>
              <form method="dialog">
                <button
                  type="submit"
                  aria-label="ปิดรายการที่ต้องทำ"
                  className="tap grid size-11 place-items-center rounded-full bg-frost text-ink-muted"
                >
                  <X aria-hidden size={18} />
                </button>
              </form>
            </div>
          </header>
          <ul className="grid gap-3 overflow-y-auto overscroll-contain px-4 pb-[max(20px,env(safe-area-inset-bottom))]">
            {missingByUnit.map(
              (missing, index) =>
                missing.length > 0 && (
                  <li
                    key={units[index].code + index}
                    className="rounded-[22px] bg-frost px-3.5 pt-3 pb-1.5"
                  >
                    <div className="mb-1 flex items-center gap-3">
                      <EquipmentThumb
                        image={itemImages[index]}
                        alt=""
                        className="size-11! rounded-2xl bg-white"
                      />
                      <div className="min-w-0">
                        <p className="text-xs text-ink-muted">
                          ชิ้นที่ {index + 1} · {units[index].code}
                        </p>
                        <h3 className="text-sm font-bold">{units[index].name}</h3>
                      </div>
                    </div>
                    {missing.map(({ target, reason, action: fixLabel }) => (
                      <button
                        key={target}
                        type="button"
                        className="tap flex min-h-12 w-full items-center justify-between gap-2 border-t border-ink/10 py-2 text-left text-[13px] font-medium"
                        onClick={() => showRequirement(0, target)}
                      >
                        <span>{reason}</span>
                        <span className="sr-only">{fixLabel}</span>
                        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-periwinkle-soft/60 text-accent">
                          <ChevronRight aria-hidden size={16} />
                        </span>
                      </button>
                    ))}
                  </li>
                ),
            )}
            {!placementReady && (
              <li>
                <button
                  type="button"
                  className="tap flex w-full items-center gap-3 rounded-[22px] bg-frost px-3.5 py-3 text-left"
                  onClick={() => showRequirement(1, 'return-placement-photo')}
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-white text-ink-muted">
                    <MapPin aria-hidden size={20} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold">วางของที่จุดคืน</span>
                    <span className="block text-[13px] text-ink-muted">
                      เพิ่มรูปตอนวางอย่างน้อย 1 รูป
                    </span>
                  </span>
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-periwinkle-soft/60 text-accent">
                    <ChevronRight aria-hidden size={16} />
                  </span>
                </button>
              </li>
            )}
          </ul>
        </div>
      </dialog>
      <ReturnFooter>
        <span role="status" className="sr-only">
          {busy && savingLabel}
        </span>
        {busy ? (
          <Button
            loading
            className="h-14 w-full gap-2! rounded-full! border-0! bg-accent! text-sm! font-semibold! text-white! disabled:opacity-100! motion-reduce:[&>.animate-spin]:animate-none"
          >
            {savingLabel}
          </Button>
        ) : !ready || (step === 1 && !placementReady) ? (
          <button
            type="button"
            aria-haspopup="dialog"
            className="tap flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-[#e8ebf2] px-4 text-sm font-semibold text-[#4b5468]"
            onClick={() => checklist.current?.showModal()}
          >
            <Info aria-hidden size={17} />
            ดูสิ่งที่ยังไม่ครบ
          </button>
        ) : (
          <button
            type="button"
            className={action}
            onClick={step === 0 ? () => moveToStep(1) : confirm}
          >
            {step === 0 ? 'ไปจุดคืน' : 'ยืนยันว่าจัดวางแล้ว'}
          </button>
        )}
      </ReturnFooter>
    </>
  )
}
