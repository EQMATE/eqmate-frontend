import StatusBadge from '../../../components/member/StatusBadge'
import { awaitingInspection } from '../../borrowing/status-labels'
import ReturnUnitEvidence from './ReturnUnitEvidence'
import { Capture, Photo } from './ReturnEvidencePhotos'
import {
  multiClubDropoffKey,
  pendingDropoffReceipt,
  submitDropoff,
  type UnitEvidence,
} from '../dropoff'
import StaffCallDialog from '../../../components/member/StaffCallDialog'
import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeftRight,
  Camera,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleX,
  Clock,
  Lock,
  MapPin,
  Phone,
  Search,
  X,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import placementImage from '../../../assets/member/transactions/demo-placement.svg'
import { useReturnClock } from '../useReturnClock'
import { returnDeadline, returnDeadlineTones } from '../dropoff-display'
import { getMultiClubDemo, type DemoClub, type DemoScenario } from '../multi-club-demo'
import { ReturnHeader } from './ReturnDropoffLayout'
import './multi-club-dropoff.css'

type DemoClubProgress = ReturnType<typeof getMultiClubDemo>['clubs'][number]
type ClubProgress = Omit<DemoClubProgress, 'units' | 'placement'> & {
  units: (DemoClubProgress['units'][number] & {
    evidence?: Pick<UnitEvidence, 'photos' | 'issue'>
  })[]
  placement: (number | File)[]
}
type GalleryView = { club: number; tab: 'mine' | 'staff'; photo: number }

const zoom = ['', 'scale(1.7)', 'scale(1.35)']
const ready = (club: ClubProgress) =>
  club.units.every(
    ({ photos, evidence }) =>
      photos + (evidence?.photos.length ?? 0) >= 3 &&
      (!evidence?.issue || (evidence.issue.photo && evidence.issue.note.trim().length >= 50)),
  )
const title = 'ค่ายอาสาดอยสุเทพ · TX-HK-002'

function DropoffPoint({ club, onContact }: { club: DemoClub; onContact: () => void }) {
  return (
    <div className="mc-point">
      <div>
        <small>จุดคืน</small>
        <strong>ห้องชมรม{club.name}</strong>
        <small>{club.place}</small>
      </div>
      <button
        className="mc-icon mc-soft"
        aria-label={`ติดต่อ Staff ชมรม${club.name}`}
        onClick={onContact}
      >
        <Phone size={15} />
      </button>
      <a
        className="mc-soft mc-directions"
        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('ห้องชมรม' + club.name + ' ' + club.place)}`}
        target="_blank"
        rel="noreferrer"
      >
        <MapPin size={15} /> นำทาง
      </a>
    </div>
  )
}

function PlacementPhoto({ photo }: { photo: number | File }) {
  if (typeof photo !== 'number') return <Photo file={photo} className="size-full object-cover" />
  return (
    <img
      className="mc-placement-photo"
      src={placementImage}
      alt=""
      style={{ transform: zoom[photo], transformOrigin: photo === 1 ? '52% 45%' : '30% 60%' }}
    />
  )
}

export default function MultiClubDropoffDemo({ scenario }: { scenario: DemoScenario }) {
  const [clubs, setClubs] = useState<ClubProgress[]>(() =>
    getMultiClubDemo(scenario).clubs.map((club) => ({
      ...club,
      returned:
        club.returned ||
        (scenario === 'empty' &&
          Boolean(pendingDropoffReceipt(multiClubDropoffKey(`ชมรม${club.name}`)))),
    })),
  )
  const [step, setStep] = useState(() => (getMultiClubDemo(scenario).placementStep ? 1 : 0))
  const [open, setOpen] = useState<number | null>(() => clubs.findIndex((club) => !club.returned))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [view, setView] = useState<GalleryView | null>(() =>
    scenario === 'gallery' ? { club: 0, tab: 'mine', photo: 0 } : null,
  )
  const gallery = useRef<HTMLDialogElement>(null)
  const call = useRef<HTMLDialogElement>(null)
  const [contact, setContact] = useState('')
  const [showCompleted, setShowCompleted] = useState(false)
  const viewedClub = view && clubs[view.club]
  const remaining = clubs.filter((club) => !club.returned).length
  const completed = clubs.length - remaining
  const count = clubs.reduce((sum, club) => sum + club.units.length, 0)
  const dueAt = Date.parse('2026-11-25T15:00:00+07:00')
  const minutesLeft = scenario === 'due-soon' ? 45 : scenario === 'overdue' ? -135 : 120
  const { now, timeOfSubmission } = useReturnClock(dueAt - minutesLeft * 60_000)
  const deadline = returnDeadline(dueAt, now)

  useEffect(() => {
    if (view && !gallery.current?.open) {
      gallery.current?.showModal()
      gallery.current?.querySelector<HTMLElement>('header')?.focus()
    }
  }, [view])

  function updateClub(index: number, update: (club: ClubProgress) => ClubProgress) {
    setClubs((previous) =>
      previous.map((club, i) => (i === index && !club.returned ? update(club) : club)),
    )
  }

  function updateUnit(
    index: number,
    unitIndex: number,
    patch: Partial<ClubProgress['units'][number]>,
  ) {
    updateClub(index, (club) => ({
      ...club,
      units: club.units.map((unit, i) => (i === unitIndex ? { ...unit, ...patch } : unit)),
    }))
  }

  function addPlacement(index: number, file: File) {
    updateClub(index, (club) => ({
      ...club,
      placement: [...club.placement, file].slice(0, 3),
    }))
  }

  function move(next: number) {
    setStep(next)
    window.scrollTo(0, 0)
  }

  async function confirm(index: number) {
    const club = clubs[index]
    if (saving || !ready(club) || club.returned || !club.placement.length) return
    if (scenario === 'empty') {
      const [placement, ...additionalPlacementPhotos] = club.placement.filter(
        (photo): photo is File => typeof photo !== 'number',
      )
      if (!placement) return
      const name = `ชมรม${club.name}`
      const key = multiClubDropoffKey(name)
      setSaving(true)
      setError('')
      try {
        await submitDropoff(
          {
            id: `drop-hk-002-${index}`,
            requestId: 'TX-HK-002',
            title: 'ค่ายอาสาดอยสุเทพ',
            location: `ห้องชมรม${club.name} · ${club.place}`,
            club: name,
            submittedAt: timeOfSubmission(),
            dueAt,
            placement,
            additionalPlacementPhotos,
            units: club.units.map((unit) => ({
              name: unit.name,
              code: unit.code,
              photos: [],
              ...unit.evidence,
            })),
          },
          key,
        )
      } catch {
        setError('บันทึกหลักฐานการคืนไม่ได้ กรุณาลองอีกครั้ง')
        return
      } finally {
        setSaving(false)
      }
    }
    updateClub(index, (current) => ({ ...current, returned: true }))
    setOpen(clubs.findIndex((current, i) => i !== index && !current.returned))
  }

  function openEvidence(index: number) {
    setView({ club: index, tab: 'mine', photo: 0 })
  }

  function openContact(name: string) {
    setContact(name)
    call.current?.showModal()
  }

  const finish = (
    <button className="mc-action mc-finish" disabled={remaining > 0} onClick={() => move(2)}>
      {remaining ? `อีก ${remaining} ชมรมก็เสร็จ` : 'ดูสรุปการคืน'}
    </button>
  )

  return (
    <div className="multi-club-dropoff" data-step={step}>
      <ReturnHeader backTo="/member/borrowings" onBack={step === 1 ? () => move(0) : undefined} />
      <div className="mc-flow">
        <section className="mc-ticket" aria-label="สรุปการยืม">
          <div className="mc-ticket-row">
            <small>{title}</small>
            <b>สมาชิก</b>
          </div>
          <div className="mc-dates">
            <div>
              <small>ยืมเมื่อ</small>
              <strong>24 พ.ย.</strong>
            </div>
            <div className="mc-days">
              <span />
              <b>2 วัน</b>
              <span />
            </div>
            <div>
              <small>คืนภายในวันนี้</small>
              <strong
                className={
                  remaining > 0 && deadline.tone === 'danger' ? 'text-tone-danger' : undefined
                }
              >
                15:00
              </strong>
            </div>
          </div>
          {remaining > 0 && (
            <p className="mc-late" data-overdue={deadline.tone === 'danger'}>
              <Clock aria-hidden size={13} /> {deadline.note}
            </p>
          )}
          <div className="mc-perforation" />
          <div className="mc-ticket-row">
            <span>
              {count} ชิ้น · {clubs.length} ชมรม
            </span>
            <b className={returnDeadlineTones[remaining ? deadline.tone : 'success']}>
              {remaining ? <Clock aria-hidden size={13} /> : <Check aria-hidden size={13} />}
              {remaining ? `${deadline.label} · คืนแล้ว ${completed}/${clubs.length}` : 'คืนครบแล้ว'}
            </b>
          </div>
        </section>

        <nav className="mc-steps" aria-label="ขั้นตอนคืนของ">
          <button aria-current={step === 0 ? 'step' : undefined} onClick={() => move(0)}>
            <i>
              <Camera size={18} />
            </i>
            ถ่ายรูป
          </button>
          <div className="mc-step-line">
            <button
              aria-label={step === 0 ? 'สลับไปวางของ' : 'สลับไปถ่ายรูป'}
              onClick={() => move(step === 0 ? 1 : 0)}
            >
              <ArrowLeftRight size={15} />
            </button>
          </div>
          <button aria-current={step === 1 ? 'step' : undefined} onClick={() => move(1)}>
            <i>
              <MapPin size={19} />
            </i>
            วางของ
          </button>
          <div className="mc-step-line" />
          <button
            aria-current={step === 2 ? 'step' : undefined}
            disabled={remaining > 0}
            onClick={() => move(2)}
          >
            <i>{remaining ? <Lock size={18} /> : <Check size={18} />}</i>เสร็จ
          </button>
        </nav>

        {step === 0 && (
          <>
            <div className="mc-intro">
              <h2>
                ถ่ายรูป <span>ทีละชิ้น</span>
              </h2>
              <p>
                <strong className="mc-required">*</strong> ถ่ายชิ้นละ 3–8 รูป ให้เห็นสภาพของชัด ๆ
              </p>
              <ul>
                {['ครบทุกด้าน', 'ชิ้นส่วนแยก', 'อุปกรณ์เสริม'].map((label) => (
                  <li key={label}>
                    <Check size={14} />
                    {label}
                  </li>
                ))}
              </ul>
            </div>
            {clubs.map((club, index) => (
              <article key={club.name} className="mc-unit-card" aria-label={`ชมรม${club.name}`}>
                <div className="mc-club-title">
                  <div>
                    <small>
                      ชมรมที่ {index + 1} จาก {clubs.length}
                    </small>
                    <h3>ชมรม{club.name}</h3>
                  </div>
                  <StatusBadge size="md" label={club.returned ? awaitingInspection : 'ยังไม่คืน'} />
                </div>
                {club.units.map((unit, unitIndex) => (
                  <div className="mc-unit" key={unit.code}>
                    <div className="mc-item">
                      <span>
                        {unit.image ? <img src={unit.image} alt="" /> : <Camera size={20} />}
                      </span>
                      <div>
                        <strong>{unit.name}</strong>
                        <small>{unit.code}</small>
                      </div>
                      <b>×1</b>
                    </div>
                    {unitIndex === 0 && (
                      <DropoffPoint club={club} onContact={() => openContact(club.name)} />
                    )}
                    {!club.returned && (
                      <ReturnUnitEvidence
                        index={unitIndex}
                        unit={unit.evidence ?? { photos: [] }}
                        onChange={(patch) =>
                          updateUnit(index, unitIndex, {
                            evidence: { photos: [], ...unit.evidence, ...patch },
                          })
                        }
                        seededCount={unit.photos}
                        seededPreviews={Array.from({ length: unit.photos }, (_, photo) => (
                          <div key={photo} className="mc-unit-photo">
                            {unit.image ? <img src={unit.image} alt="" /> : <Camera size={24} />}
                            <button
                              aria-label={`ลบรูปตัวอย่างที่ ${photo + 1} ของ ${unit.name}`}
                              onClick={() =>
                                updateUnit(index, unitIndex, { photos: unit.photos - 1 })
                              }
                            >
                              <CircleX size={12} />
                            </button>
                          </div>
                        ))}
                      />
                    )}
                  </div>
                ))}
              </article>
            ))}
            {finish}
          </>
        )}

        {step === 1 && (
          <>
            <div className="mc-intro">
              <h2>
                วางของ <span>ที่จุดคืน</span>
              </h2>
              <p>หากไม่มี staff ที่ประจำจุด สามารถวางอุปกรณ์ไว้ในบริเวณที่กำหนดได้เลย</p>
            </div>
            <div className="mc-progress">
              <div>
                <strong aria-live="polite">
                  คืนแล้ว {completed}/{clubs.length} ชมรม
                </strong>
                <small>คืนชมรมไหนก่อนก็ได้</small>
              </div>
              <div aria-hidden="true">
                {clubs.map((club, index) => (
                  <i key={club.name} data-done={index < completed} />
                ))}
              </div>
            </div>
            {clubs.map((club, index) => {
              if (club.returned) return null
              const expanded = open === index
              return (
                <article className="mc-placement" data-open={expanded} key={club.name}>
                  <button
                    className="mc-accordion"
                    aria-expanded={expanded}
                    onClick={() => setOpen(expanded ? null : index)}
                  >
                    <i>
                      <MapPin size={19} />
                    </i>
                    <span>
                      <strong>ชมรม{club.name}</strong>
                      <small>{club.place}</small>
                    </span>
                    <ChevronDown size={19} />
                  </button>
                  {expanded && (
                    <div className="mc-placement-body">
                      <div className="mc-items">
                        {club.units.map((unit) => (
                          <b key={unit.code}>{unit.name} ×1</b>
                        ))}
                      </div>
                      <button
                        className="mc-spot"
                        data-compact={club.placement.length > 0}
                        aria-label="ดูรูปจุดวางจาก Staff"
                        onClick={() => setView({ club: index, tab: 'staff', photo: 0 })}
                      >
                        {club.placement.length ? 'รูปจุดวาง' : `รูปจุดวางจาก Staff · ${club.spot}`}
                        <i>
                          <Search size={15} />
                        </i>
                      </button>
                      {club.placement.length ? (
                        <>
                          <p className="mc-caption">จุดวางจาก Staff · {club.spot}</p>
                          <div className="mc-photos mc-placement-thumbs">
                            {club.placement.map((variant, photo) => (
                              <button
                                className="mc-placement-thumb"
                                key={photo}
                                aria-label={`ดูรูปของที่คุณวาง รูปที่ ${photo + 1}`}
                                onClick={() => setView({ club: index, tab: 'mine', photo })}
                              >
                                <PlacementPhoto photo={variant} />
                              </button>
                            ))}
                            {club.placement.length < 3 && (
                              <Capture
                                label="เพิ่มรูปที่จุดคืน"
                                onFiles={([file]) => addPlacement(index, file)}
                              />
                            )}
                            <small>
                              <strong>รูปของคุณ</strong>สูงสุด 3 รูป
                            </small>
                          </div>
                        </>
                      ) : (
                        <DropoffPoint club={club} onContact={() => openContact(club.name)} />
                      )}
                      {club.placement.length > 0 && !ready(club) && (
                        <button
                          className="mc-issue bg-tone-danger-bg! text-tone-danger!"
                          onClick={() => move(0)}
                        >
                          เพิ่มรูปสภาพอุปกรณ์ของชมรมนี้ให้ครบก่อนยืนยัน
                        </button>
                      )}
                      {club.placement.length ? (
                        <button
                          className="mc-action"
                          disabled={!ready(club) || saving}
                          onClick={() => confirm(index)}
                        >
                          {saving ? 'กำลังบันทึก…' : 'ยืนยันการคืน'}
                        </button>
                      ) : (
                        <Capture
                          placement
                          label="ถ่ายรูปตอนวางที่จุดคืน"
                          onFiles={([file]) => addPlacement(index, file)}
                        />
                      )}
                    </div>
                  )}
                </article>
              )
            })}
            {completed > 0 && (
              <section className="mc-completed">
                <button
                  aria-expanded={showCompleted}
                  onClick={() => setShowCompleted(!showCompleted)}
                >
                  <Check size={18} /> คืนแล้ว {completed} ชมรม <ChevronDown size={18} />
                </button>
                {showCompleted && (
                  <ul>
                    {clubs.map(
                      (club, index) =>
                        club.returned && (
                          <li key={club.name}>
                            <span>ชมรม{club.name}</span>
                            {scenario === 'empty' ? (
                              <Link to={`/member/returns/drop-hk-002-${index}`}>ดูหลักฐาน</Link>
                            ) : (
                              <button onClick={() => openEvidence(index)}>ดูหลักฐาน</button>
                            )}
                          </li>
                        ),
                    )}
                  </ul>
                )}
              </section>
            )}
            {remaining === 0 && finish}
          </>
        )}

        {error && (
          <p role="alert" className="text-center text-tone-danger">
            {error}
          </p>
        )}

        {step === 2 && (
          <section className="mc-unit-card mc-summary">
            <Check size={28} />
            <h2>คืนของครบแล้ว</h2>
            <p>
              คืนแล้ว {completed}/{clubs.length} ชมรม · {count} ชิ้น
            </p>
            <ul>
              {clubs.map((club, index) => (
                <li key={club.name}>
                  <span>ชมรม{club.name}</span>
                  {scenario === 'empty' ? (
                    <Link to={`/member/returns/drop-hk-002-${index}`}>ดูหลักฐาน</Link>
                  ) : (
                    <button onClick={() => openEvidence(index)}>ดูหลักฐาน</button>
                  )}
                </li>
              ))}
            </ul>
            <Link
              className="mc-action"
              to={scenario === 'empty' ? '/member/borrowings/TX-HK-002' : '/member/borrowings'}
            >
              {scenario === 'empty' ? 'ดูรายละเอียดการยืม' : 'กลับรายการยืม'}
            </Link>
          </section>
        )}
      </div>

      <dialog
        className="mc-dialog"
        ref={gallery}
        aria-label="ดูรูป"
        onClose={() => setView(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) gallery.current?.close()
        }}
      >
        {view && viewedClub && (
          <div className="mc-dialog-content">
            <header tabIndex={-1}>
              <div>
                <strong>ชมรม{viewedClub.name}</strong>
                <small>{viewedClub.spot}</small>
              </div>
              <button className="mc-icon" aria-label="ปิด" onClick={() => gallery.current?.close()}>
                <X size={20} />
              </button>
            </header>
            <div className="mc-tabs" role="group" aria-label="แหล่งของรูป">
              <button
                disabled={!viewedClub.placement.length}
                aria-pressed={view.tab === 'mine'}
                onClick={() => setView({ ...view, tab: 'mine' })}
              >
                ของที่คุณวาง
              </button>
              <button
                aria-pressed={view.tab === 'staff'}
                onClick={() => setView({ ...view, tab: 'staff' })}
              >
                จุดวางจาก Staff
              </button>
            </div>
            <div className="mc-gallery-main">
              {view.tab === 'mine' ? (
                <>
                  <PlacementPhoto photo={viewedClub.placement[view.photo]} />
                  {viewedClub.placement.length > 1 && (
                    <>
                      <button
                        className="mc-icon"
                        aria-label="รูปก่อนหน้า"
                        onClick={() =>
                          setView({
                            ...view,
                            photo:
                              (view.photo + viewedClub.placement.length - 1) %
                              viewedClub.placement.length,
                          })
                        }
                      >
                        <ChevronLeft size={18} />
                      </button>
                      <button
                        className="mc-icon"
                        aria-label="รูปถัดไป"
                        onClick={() =>
                          setView({
                            ...view,
                            photo: (view.photo + 1) % viewedClub.placement.length,
                          })
                        }
                      >
                        <ChevronRight size={18} />
                      </button>
                    </>
                  )}
                  <b>
                    {view.photo + 1}/{viewedClub.placement.length}
                  </b>
                </>
              ) : (
                'รูปจุดวางจาก Staff'
              )}
            </div>
            {view.tab === 'mine' && (
              <>
                <div className="mc-gallery-thumbs">
                  {viewedClub.placement.map((variant, photo) => (
                    <button
                      key={photo}
                      aria-label={`รูปที่ ${photo + 1}`}
                      aria-pressed={view.photo === photo}
                      onClick={() => setView({ ...view, photo })}
                    >
                      <PlacementPhoto photo={variant} />
                    </button>
                  ))}
                </div>
                {!viewedClub.returned && (
                  <Capture
                    label="ถ่ายรูปจุดคืนใหม่"
                    onFiles={([file]) =>
                      updateClub(view.club, (club) => ({
                        ...club,
                        placement: club.placement.map((photo, index) =>
                          index === view.photo ? file : photo,
                        ),
                      }))
                    }
                  />
                )}
              </>
            )}
          </div>
        )}
      </dialog>

      <StaffCallDialog
        dialogRef={call}
        club={`ชมรม${contact}`}
        staffName={contact === 'เดินป่า' ? 'ธนกร' : contact === 'ถ่ายภาพ' ? 'พิมพ์ชนก' : undefined}
      />
    </div>
  )
}
