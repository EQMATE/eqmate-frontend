import { useRef, useState } from 'react'
import { ArrowRight, Check, ChevronDown, Package, TriangleAlert } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { cn } from '../../../utils/cn'
import { EvidencePhotoGrid } from '../../returns/components/ReturnEvidencePhotos'
import { getEquipment } from '../../equipment/catalog'
import { pickupIssues, readPickupPhoto } from '../pickup'
import { RequestStateChangedError, saveRequestChange } from '../request-changes'
import type { TrackedRequest } from '../tracking'
import { PickupTicket } from './PickupArrival'

type Props = {
  request: TrackedRequest
  activityTitle: string
  backTo: string
  doneTo: string
}

type UnitInspection = {
  checked?: boolean
  defect?: boolean
  defectPhotos?: string[]
}

const checks = ['ครบตามรายการ', 'เปิดเครื่องได้', 'ไม่มีรอยแตกหรือบุบ']
const issueReasons = ['ได้รับอุปกรณ์ไม่ครบ', ...pickupIssues]
const minPickupPhotos = 3
const maxPickupPhotos = 8
const photoFormats = 'image/png,image/jpeg,image/webp'

export default function PickupInspection({ request, activityTitle, backTo, doneTo }: Props) {
  const navigate = useNavigate()
  const [inspections, setInspections] = useState<Record<string, UnitInspection>>({})
  const [overviewPhotos, setOverviewPhotos] = useState<string[]>([])
  const [reporting, setReporting] = useState(false)
  const [reason, setReason] = useState('')
  const [note, setNote] = useState('')
  const [issuePhotos, setIssuePhotos] = useState<string[]>([])
  const [reading, setReading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [stale, setStale] = useState(false)
  const [error, setError] = useState('')
  const revision = useRef(request.revision ?? 0)
  const savingLock = useRef(false)
  const unitGroups = request.items.map((item) => {
    const quantity = request.approved?.[item.equipmentId] ?? (request.approved ? 0 : item.quantity)
    const equipment = getEquipment(item.equipmentId)
    const codes = request.pickupAssetCodes?.[item.equipmentId]
      ?.split(',')
      .map((code) => code.trim())
      .filter(Boolean)
    return { item, quantity, equipment, codes }
  })
  const units = unitGroups.flatMap(({ item, quantity, equipment, codes }, group) =>
    Array.from({ length: quantity }, (_, number) => ({
      key: `${group}-${number}`,
      name: equipment?.name ?? item.equipmentId,
      code:
        (codes?.length === quantity && codes[number]) || `${item.equipmentId} · ชิ้นที่ ${number + 1}`,
      image: equipment?.image,
    })),
  )
  const remaining = units.filter((unit) => !inspections[unit.key]?.checked).length
  const defectPhotoGroups = units.flatMap(({ key }) =>
    inspections[key]?.defect ? [inspections[key].defectPhotos ?? []] : [],
  )
  const working = reading || saving
  const inspected =
    units.length > 0 &&
    !remaining &&
    defectPhotoGroups.every((photos) => photos.length >= minPickupPhotos)
  const activePhotos = reporting ? issuePhotos : overviewPhotos
  const setActivePhotos = reporting ? setIssuePhotos : setOverviewPhotos
  const valid =
    !working &&
    !stale &&
    activePhotos.length >= minPickupPhotos &&
    (reporting ? Boolean(reason) : inspected)

  function photoGridProps(photos: string[], onChange: (photos: string[]) => void) {
    return {
      photos,
      minimum: minPickupPhotos,
      accept: photoFormats,
      disabled: working || stale,
      onRemove: (index: number) => {
        setError('')
        onChange(photos.filter((_, i) => i !== index))
      },
      onFiles: (files: File[]) => {
        if (photos.length + files.length > maxPickupPhotos) {
          setError(`แนบได้สูงสุด ${maxPickupPhotos} รูป กรุณาเลือกรูปให้น้อยลง`)
          return
        }
        void attachPhotos(files, (added) => onChange([...photos, ...added]))
      },
    }
  }

  function toggleReport() {
    setError('')
    setReporting(!reporting)
  }

  function update(key: string, change: Partial<UnitInspection>) {
    setInspections((current) => ({ ...current, [key]: { ...current[key], ...change } }))
  }

  async function attachPhotos(files: File[], onRead: (photos: string[]) => void) {
    setReading(true)
    setError('')
    try {
      onRead(await Promise.all(files.map(readPickupPhoto)))
    } catch {
      setError('อ่านรูปไม่ได้ กรุณาเลือกรูป PNG, JPEG หรือ WebP')
    } finally {
      setReading(false)
    }
  }

  function save() {
    if (!valid || savingLock.current) return
    savingLock.current = true
    setSaving(true)
    setError('')
    try {
      if (reporting) {
        saveRequestChange(
          request.id,
          { kind: 'pickup-issue', reason, note: note.trim(), photos: issuePhotos },
          revision.current,
        )
        navigate(`/member/borrowings/${request.id}/pickup?mode=reported`, { replace: true })
      } else if (overviewPhotos.length) {
        const quantities = Object.fromEntries(
          unitGroups.map(({ item, quantity }) => [item.equipmentId, quantity]),
        )
        const photos = [...overviewPhotos, ...defectPhotoGroups.flat()]
        saveRequestChange(request.id, { kind: 'evidence', quantities, photos }, revision.current)
        navigate(doneTo, { replace: true })
      }
    } catch (failure) {
      savingLock.current = false
      setSaving(false)
      if (failure instanceof RequestStateChangedError) {
        setStale(true)
        setError('สถานะคำขอเปลี่ยนแล้ว กรุณากลับไปเปิดข้อมูลล่าสุด')
      } else {
        setError('บันทึกไม่สำเร็จ ข้อมูลยังอยู่ กรุณาลองอีกครั้ง')
      }
    }
  }

  const footer = (
    <>
      {error && (
        <p role="alert" className="rounded-xl bg-white px-3 py-2 text-sm text-[#a8231e]">
          {error}
        </p>
      )}
      {stale && (
        <Link
          to={backTo}
          className="text-center text-sm font-semibold text-accent-strong underline"
        >
          กลับไปเปิดข้อมูลล่าสุด
        </Link>
      )}
      <button
        type="button"
        disabled={!valid}
        onClick={save}
        className="tap flex h-[60px] items-center rounded-full bg-accent px-1.5 font-semibold text-white shadow-[0_10px_22px_#4f46e54d] disabled:bg-[#e3e7f1] disabled:text-ink-muted disabled:shadow-none"
      >
        <span className="flex-1 pl-12 text-center">
          {saving ? 'กำลังบันทึก…' : reporting ? 'ส่งปัญหาให้ Staff' : 'ยืนยันรับอุปกรณ์'}
        </span>
        <span
          className={cn(
            'grid size-12 shrink-0 place-items-center rounded-full',
            valid ? 'bg-white text-accent' : 'bg-[#d4d9ee]',
          )}
        >
          <ArrowRight size={18} aria-hidden />
        </span>
      </button>
    </>
  )

  return (
    <PickupTicket
      request={request}
      activityTitle={activityTitle}
      backTo={backTo}
      step={2}
      footer={footer}
    >
      <section className="grid gap-3">
        <div className="px-1 pt-0.5">
          <h2 className="text-[26px] leading-[34px] font-semibold tracking-[-.01em]">
            ตรวจของ<span className="font-normal text-[#7b8499]"> ทีละชิ้น</span>
          </h2>
          <p className="mt-1 text-sm leading-[21px] text-ink-muted">
            ถ่ายภาพรวม {minPickupPhotos}–{maxPickupPhotos} รูปก่อนรับ ถ้าพบตำหนิให้แนบรูปตำหนิอย่างน้อย{' '}
            {minPickupPhotos} รูปต่อชิ้น
          </p>
        </div>
        {units.map((unit, index) => {
          const inspection = inspections[unit.key]
          return (
            <article key={unit.key} className="grid gap-3 rounded-[26px] bg-white p-3.5">
              <div className="flex items-center gap-3">
                <span className="grid size-12 shrink-0 place-items-center rounded-[14px] bg-[#f2f4fa]">
                  {unit.image ? (
                    <img src={unit.image} alt="" className="size-10 object-contain" />
                  ) : (
                    <Package size={22} aria-hidden />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-ink-muted">
                    ชิ้นที่ {index + 1} จาก {units.length}
                  </p>
                  <h3 className="text-[17px] leading-6 font-semibold">{unit.name}</h3>
                  <p className="text-xs text-ink-muted">{unit.code}</p>
                </div>
                <span
                  className={cn(
                    'shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold',
                    inspection?.checked
                      ? 'bg-[#e2f3e6] text-[#1c6b36]'
                      : 'bg-[#f2f4fa] text-ink-muted',
                  )}
                >
                  {inspection?.checked ? '✓ ตรวจแล้ว' : 'ยังไม่ตรวจ'}
                </span>
              </div>
              <div className="rounded-2xl bg-[#f2f4fa] px-3 py-2.5">
                <p className="mb-1.5 text-[13px] font-semibold">ตอนรับควรเช็ก</p>
                <ul className="flex flex-wrap gap-1.5">
                  {checks.map((check) => (
                    <li
                      key={check}
                      className="inline-flex min-h-7 items-center rounded-full bg-white px-2.5 text-[13px]"
                    >
                      {check}
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                disabled={working || stale}
                aria-pressed={Boolean(inspection?.checked)}
                onClick={() => update(unit.key, { checked: !inspection?.checked })}
                className={cn(
                  'tap flex h-12 items-center justify-center gap-1.5 rounded-full text-[15px] font-semibold',
                  inspection?.checked
                    ? 'bg-[#e2f3e6] text-[#1c6b36]'
                    : 'bg-white text-accent-strong ring-[1.5px] ring-inset ring-[#a5b4fc]',
                )}
              >
                <Check size={16} aria-hidden />
                {inspection?.checked ? 'ตรวจแล้ว' : 'ตรวจชิ้นนี้แล้ว'}
              </button>
              <button
                type="button"
                role="switch"
                disabled={working || stale}
                aria-checked={Boolean(inspection?.defect)}
                onClick={() => update(unit.key, { defect: !inspection?.defect })}
                className="tap flex min-h-11 items-center justify-between gap-2.5 px-0.5 text-left text-sm"
              >
                <span>พบตำหนิก่อนรับ</span>
                <span
                  aria-hidden
                  className={cn(
                    'flex h-[26px] w-11 shrink-0 items-center rounded-full p-[3px]',
                    inspection?.defect ? 'justify-end bg-[#e08a00]' : 'bg-[#e3e7f1]',
                  )}
                >
                  <span className="size-5 rounded-full bg-white shadow-sm" />
                </span>
              </button>
              {inspection?.defect && (
                <div className="grid gap-2 rounded-2xl bg-[#fff0d4] px-3 py-2.5 text-[#8a5300]">
                  <EvidencePhotoGrid
                    {...photoGridProps(inspection.defectPhotos ?? [], (defectPhotos) =>
                      update(unit.key, { defectPhotos }),
                    )}
                    title="รูปตำหนิก่อนรับ *"
                    label={`เพิ่มรูปตำหนิ ${unit.code}`}
                    removeLabel={(index) => `ลบรูปตำหนิ ${unit.code} รูปที่ ${index + 1}`}
                  />
                </div>
              )}
            </article>
          )
        })}
        <section className="rounded-[26px] bg-white p-3.5">
          <button
            type="button"
            disabled={working || stale}
            aria-expanded={reporting}
            onClick={toggleReport}
            className="tap flex min-h-11 w-full items-center gap-3 text-left"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-[#fff0d4] text-[#8a5300]">
              <TriangleAlert size={19} aria-hidden />
            </span>
            <span className="flex-1">
              <span className="block text-[15px] font-semibold">ของไม่ครบหรือรับไม่ได้?</span>
              <span className="block text-[13px] text-ink-muted">แจ้ง Staff ก่อนยืนยันรับของ</span>
            </span>
            <ChevronDown
              size={18}
              aria-hidden
              className={cn('text-ink-muted', reporting && 'rotate-180')}
            />
          </button>
          {reporting && (
            <div className="mt-3 grid gap-3 rounded-2xl bg-[#fff0d4] p-3 text-sm text-[#8a5300]">
              <fieldset className="grid gap-1.5" disabled={working || stale}>
                <legend className="mb-2 font-semibold">เลือกปัญหาที่พบ *</legend>
                {issueReasons.map((option) => (
                  <label
                    key={option}
                    className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-white px-3 text-ink"
                  >
                    <input
                      type="radio"
                      name="pickup-issue"
                      value={option}
                      checked={reason === option}
                      onChange={() => setReason(option)}
                      className="size-4 accent-accent"
                    />
                    {option}
                  </label>
                ))}
              </fieldset>
              <label className="grid gap-1.5 font-semibold">
                รายละเอียดเพิ่มเติม (ถ้ามี)
                <textarea
                  rows={2}
                  className="rounded-xl bg-white px-3 py-2 font-normal text-ink"
                  placeholder="เช่น ขาดสายชาร์จ 1 เส้น"
                  disabled={working || stale}
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                />
              </label>
              <div className="grid gap-2">
                <EvidencePhotoGrid
                  {...photoGridProps(activePhotos, setActivePhotos)}
                  title="รูปประกอบปัญหา (บังคับ)"
                  label="เพิ่มรูปประกอบปัญหา"
                  removeLabel={(index) => `ลบรูปประกอบปัญหาที่ ${index + 1}`}
                />
              </div>
              <p>เมื่อส่งปัญหาแล้ว ระบบจะยังไม่ยืนยันการรับของ</p>
              {units.length > 1 && (
                <Link
                  to={`/member/borrowings/${request.id}/pickup?mode=issue`}
                  className="tap flex min-h-11 items-center justify-center rounded-full bg-white font-semibold text-accent-strong"
                >
                  รับเฉพาะชิ้นที่ได้
                </Link>
              )}
              <button
                type="button"
                disabled={working || stale}
                onClick={toggleReport}
                className="tap min-h-11 rounded-full bg-white font-semibold"
              >
                กลับไปตรวจของ
              </button>
            </div>
          )}
        </section>
        {!reporting && (
          <section aria-label="ภาพหลักฐานการรับ" className="grid gap-3 rounded-[26px] bg-white p-3.5">
            <EvidencePhotoGrid
              {...photoGridProps(activePhotos, setActivePhotos)}
              title="ภาพรวมอุปกรณ์ที่รับ"
              label="เพิ่มภาพหลักฐานการรับ"
              removeLabel={(index) => `ลบภาพรวมรูปที่ ${index + 1}`}
            />
          </section>
        )}
      </section>
    </PickupTicket>
  )
}
