import { hasAppBackEntry } from '../../../utils/useMemberBack'
import { useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import BackHeader from '../../../components/common/BackHeader'
import DiscardDialog from '../../../components/common/DiscardDialog'
import { ErrorState, LoadingState } from '../../../components/common/States'
import UnsavedNotice from '../../../components/common/UnsavedNotice'
import Button from '../../../components/ui/Button'
import Icon from '../../../components/ui/Icon'
import type { IconName } from '../../../assets/staff-icons'
import { cardClass } from '../../../components/ui/card'
import { showToast } from '../../../components/ui/toastStore'
import { useOnlineStatus } from '../../../hooks/useOnlineStatus'
import { useUnsavedWarning } from '../../../hooks/useUnsavedWarning'
import { cn } from '../../../utils/cn'
import {
  MAX_RETURN_POINT_PHOTOS,
  useReturnPoint,
  useSaveReturnPoint,
  type ReturnPoint,
} from '../returnPoint'
import { RETURNS_LIST } from '../returns'
import ReturnPointMap, { type LatLng } from './ReturnPointMap'
import ReturnPointPhotos from './ReturnPointPhotos'

/** Add / edit the return point (`80:538`). */
export default function ReturnPointForm() {
  const query = useReturnPoint()

  if (query.data !== undefined) return <Form point={query.data} />
  return (
    <>
      <BackHeader title="จุดรับคืน" fallback={RETURNS_LIST} />
      <main className="page-box pt-4 pb-6">
        {query.isError ? (
          <ErrorState onRetry={() => query.refetch()} />
        ) : (
          <LoadingState count={3} itemClassName="h-[160px] w-full" />
        )}
      </main>
    </>
  )
}

function Form({ point }: { point: ReturnPoint | null }) {
  const navigate = useNavigate()
  const online = useOnlineStatus()
  const save = useSaveReturnPoint()

  // The values the form opened with; `point` changes under the form while saving.
  const [initial] = useState(() => ({
    isNew: point === null,
    name: point?.name ?? '',
    note: point?.note ?? '',
    hours: point?.hours ?? '',
    position: point ? { lat: point.lat, lng: point.lng } : null,
    photos: point?.photos ?? [],
  }))
  const [name, setName] = useState(initial.name)
  const [note, setNote] = useState(initial.note)
  const [hours, setHours] = useState(initial.hours)
  const [position, setPosition] = useState<LatLng | null>(initial.position)
  const [photos, setPhotos] = useState(initial.photos)
  const [submitted, setSubmitted] = useState(false)
  const [saved, setSaved] = useState(false)
  const [confirmLeave, setConfirmLeave] = useState(false)
  const [locating, setLocating] = useState(false)
  const [locationError, setLocationError] = useState('')
  const nameInput = useRef<HTMLInputElement>(null)
  const mapSection = useRef<HTMLElement>(null)

  const dirty =
    !saved &&
    (name !== initial.name ||
      note !== initial.note ||
      hours !== initial.hours ||
      position?.lat !== initial.position?.lat ||
      position?.lng !== initial.position?.lng ||
      photos.join() !== initial.photos.join())
  useUnsavedWarning(dirty)

  const nameError = submitted && !name.trim() ? 'กรุณากรอกชื่อจุดคืน' : undefined
  const positionError = submitted && !position ? 'กรุณาปักหมุดบนแผนที่' : undefined

  // Going back takes a moment, so a double tap would otherwise go back twice.
  const left = useRef(false)
  const leave = () => {
    if (left.current) return
    left.current = true
    if (hasAppBackEntry()) navigate(-1)
    else navigate(RETURNS_LIST, { replace: true })
  }
  const requestLeave = () => (dirty ? setConfirmLeave(true) : leave())

  const locate = () => {
    setLocationError('')
    if (!navigator.geolocation) {
      setLocationError('อุปกรณ์นี้ระบุตำแหน่งไม่ได้ กรุณาแตะบนแผนที่แทน')
      return
    }
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocating(false)
        setPosition({ lat: coords.latitude, lng: coords.longitude })
      },
      (error) => {
        setLocating(false)
        setLocationError(
          error.code === error.PERMISSION_DENIED
            ? 'ไม่ได้รับอนุญาตให้ใช้ตำแหน่ง กรุณาแตะบนแผนที่แทน'
            : 'หาตำแหน่งปัจจุบันไม่ได้ กรุณาลองใหม่หรือแตะบนแผนที่',
        )
      },
      { enableHighAccuracy: true, timeout: 10000 },
    )
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setSubmitted(true)
    if (!position) {
      mapSection.current?.scrollIntoView?.({ block: 'start' })
      return
    }
    if (!name.trim()) {
      nameInput.current?.focus()
      return
    }
    if (!online || save.isPending) return
    save.mutate(
      { name: name.trim(), note: note.trim(), hours: hours.trim(), ...position, photos },
      {
        onSuccess: () => {
          setSaved(true)
          showToast('บันทึกจุดรับคืนแล้ว')
          leave()
        },
      },
    )
  }

  return (
    <>
      <BackHeader
        title={initial.isNew ? 'เพิ่มจุดรับคืน' : 'แก้ไขจุดรับคืน'}
        subtitle="ปักหมุดบนแผนที่ และเพิ่มรูปจุดวางของ"
        fallback={RETURNS_LIST}
        onBack={requestLeave}
      />
      <main className="page-box pt-4 pb-6">
        <form noValidate onSubmit={submit} className="flex flex-col gap-3.5">
          <Section title="1. ตำแหน่งบนแผนที่" ref={mapSection}>
            <div className="relative h-[200px] w-full overflow-hidden rounded-xl bg-surface-photo-soft">
              <ReturnPointMap value={position} onChange={setPosition} />
              <p className="pointer-events-none absolute top-3 left-1/2 w-max max-w-[calc(100%-16px)] -translate-x-1/2 rounded-md bg-text-primary/90 px-2.5 py-[5px] text-center text-[9.5px] font-medium text-white">
                ลากหมุดหรือแตะแผนที่เพื่อปรับตำแหน่ง
              </p>
            </div>
            {!online && <p className="text-meta text-text-muted">ออฟไลน์อยู่ แผนที่อาจแสดงไม่ครบ</p>}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={locate}
                disabled={locating}
                className="hit-area flex items-center gap-1.5 rounded-stat bg-brand-tint px-3 py-[7px] text-[10.5px] font-semibold text-brand-primary focus-visible:outline-2 focus-visible:outline-brand-primary disabled:opacity-60"
              >
                <Icon name="gps" className="size-3.5" />
                {locating ? 'กำลังหาตำแหน่ง…' : 'ใช้ตำแหน่งปัจจุบัน'}
              </button>
              <output aria-label="พิกัด" className="text-[10.5px] font-medium text-text-muted">
                {position
                  ? `${position.lat.toFixed(4)}, ${position.lng.toFixed(4)}`
                  : 'ยังไม่ได้ปักหมุด'}
              </output>
            </div>
            <Message text={positionError || locationError} />
          </Section>

          <Section title="2. รายละเอียด">
            <Field
              label="ชื่อจุดคืน"
              required
              value={name}
              onChange={setName}
              inputRef={nameInput}
              error={nameError}
              placeholder="เช่น เคาน์เตอร์ชั้น 1"
            />
            <Field
              label="จุดวาง"
              value={note}
              onChange={setNote}
              placeholder="เช่น ชั้นวางสีน้ำเงิน ฝั่งซ้ายมือ"
            />
          </Section>

          <Section title="3. รูปถ่ายจุดวางของ" count={`${photos.length}/${MAX_RETURN_POINT_PHOTOS}`}>
            <ReturnPointPhotos
              photos={photos}
              onChange={setPhotos}
              onRemove={(photo) => {
                if (!initial.photos.includes(photo)) URL.revokeObjectURL(photo)
              }}
            />
          </Section>

          <Section title="4. เวลาทำการ">
            <Field
              label="เวลาเปิด-ปิด"
              icon="clock16"
              value={hours}
              onChange={setHours}
              placeholder="เช่น จันทร์–ศุกร์ 09:00–17:00"
            />
          </Section>

          {dirty && <UnsavedNotice />}
          {!online && <Message text="ออฟไลน์อยู่ บันทึกได้เมื่อเชื่อมต่ออินเทอร์เน็ต" />}
          {save.isError && <Message text="บันทึกไม่สำเร็จ กรุณาลองใหม่" />}
          <div className="flex gap-2">
            <Button variant="outline" className="min-h-11 flex-1" onClick={requestLeave}>
              ยกเลิก
            </Button>
            <Button
              type="submit"
              className="min-h-11 flex-1"
              loading={save.isPending}
              disabled={!online}
            >
              บันทึกจุดรับคืน
            </Button>
          </div>
        </form>
      </main>
      <DiscardDialog open={confirmLeave} onKeep={() => setConfirmLeave(false)} onDiscard={leave} />
    </>
  )
}

type SectionProps = {
  title: string
  count?: string
  children: ReactNode
  ref?: React.Ref<HTMLElement>
}

function Section({ title, count, children, ref }: SectionProps) {
  return (
    <section ref={ref} className={cardClass('elevated', 'flex flex-col gap-3 rounded-ticket p-4')}>
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[13px] font-bold text-text-primary">{title}</h2>
        {count && <span className="text-meta text-text-muted">{count}</span>}
      </div>
      {children}
    </section>
  )
}

function Message({ text }: { text?: string }) {
  if (!text) return null
  return (
    <p role="alert" className="text-meta text-status-danger-text">
      {text}
    </p>
  )
}

type FieldProps = {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder: string
  required?: boolean
  error?: string
  icon?: IconName
  inputRef?: React.Ref<HTMLInputElement>
}

/** The frame's field (`80:589`): 11 px muted label over a 14 px-radius box. */
function Field({
  label,
  value,
  onChange,
  placeholder,
  required,
  error,
  icon,
  inputRef,
}: FieldProps) {
  const id = useId()
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-meta text-text-muted">
        {label}
        {required && (
          <span aria-hidden="true" className="text-status-danger-text">
            {' '}
            *
          </span>
        )}
      </label>
      <div
        className={cn(
          'flex h-[41px] items-center gap-2 overflow-hidden rounded-stat border bg-white px-3.5 focus-within:outline-2 focus-within:outline-brand-primary',
          error ? 'border-status-danger-text' : 'border-border-chip',
        )}
      >
        {icon && <Icon name={icon} className="size-4 text-text-muted" />}
        <div className="relative h-full min-w-0 flex-1">
          <input
            ref={inputRef}
            id={id}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            required={required}
            placeholder={placeholder}
            aria-invalid={Boolean(error)}
            autoComplete="off"
            enterKeyHint="done"
            className="absolute top-0 left-0 bg-transparent font-medium text-text-card-title outline-none input-scale-75 placeholder:font-normal placeholder:text-status-neutral"
          />
        </div>
      </div>
      <Message text={error} />
    </div>
  )
}
