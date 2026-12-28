import { useRef, useState } from 'react'
import { ArrowRight, Camera, Check, Package } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { cn } from '../../../utils/cn'
import { getEquipment } from '../../equipment/catalog'
import { readPickupPhoto } from '../pickup'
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
  photo?: string
}

const checks = ['ครบตามรายการ', 'เปิดเครื่องได้', 'ไม่มีรอยแตกหรือบุบ']
const photoFormats = 'image/png,image/jpeg,image/webp'

function PhotoPicker({
  label,
  photo,
  disabled,
  onSelect,
  onRemove,
}: {
  label: string
  photo?: string
  disabled: boolean
  onSelect: (file: File) => void
  onRemove: () => void
}) {
  return (
    <div className="flex items-center gap-2">
      <label className="relative flex size-16 shrink-0 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-[14px] border-2 border-dashed border-current/35 bg-white text-[11px] font-semibold focus-within:ring-2">
        <Camera size={18} aria-hidden />
        {photo ? 'เปลี่ยนรูป' : 'ถ่ายรูป'}
        <input
          type="file"
          aria-label={label}
          accept={photoFormats}
          disabled={disabled}
          className="absolute inset-0 cursor-pointer opacity-0"
          onChange={(event) => {
            const file = event.currentTarget.files?.[0]
            if (file) onSelect(file)
            event.currentTarget.value = ''
          }}
        />
      </label>
      {photo && (
        <>
          <img src={photo} alt={label} className="size-16 rounded-[14px] object-cover" />
          <button
            type="button"
            disabled={disabled}
            onClick={onRemove}
            className="tap min-h-11 px-2 text-xs font-semibold"
          >
            ลบรูป
          </button>
        </>
      )}
    </div>
  )
}

export default function PickupInspection({ request, activityTitle, backTo, doneTo }: Props) {
  const navigate = useNavigate()
  const [inspections, setInspections] = useState<Record<string, UnitInspection>>({})
  const [commonPhoto, setCommonPhoto] = useState<string>()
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
  const defects = units.filter((unit) => inspections[unit.key]?.defect)
  const defectPhotos = defects
    .map((unit) => inspections[unit.key]?.photo)
    .filter((photo) => photo !== undefined)
  const photos = commonPhoto ? [...defectPhotos, commonPhoto] : defectPhotos
  const working = reading || saving
  const valid =
    units.length > 0 &&
    !remaining &&
    defects.length === defectPhotos.length &&
    photos.length > 0 &&
    !working &&
    !stale

  function update(key: string, change: Partial<UnitInspection>) {
    setInspections((current) => ({ ...current, [key]: { ...current[key], ...change } }))
  }

  async function attachPhoto(file: File, key?: string) {
    setReading(true)
    setError('')
    try {
      const photo = await readPickupPhoto(file)
      if (key === undefined) setCommonPhoto(photo)
      else update(key, { photo })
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
    const quantities = Object.fromEntries(
      unitGroups.map(({ item, quantity }) => [item.equipmentId, quantity]),
    )
    try {
      saveRequestChange(request.id, { kind: 'evidence', quantities, photos }, revision.current)
      navigate(doneTo, { replace: true })
    } catch (failure) {
      savingLock.current = false
      setSaving(false)
      if (failure instanceof RequestStateChangedError) {
        setStale(true)
        setError('สถานะคำขอเปลี่ยนแล้ว กรุณากลับไปเปิดข้อมูลล่าสุด')
      } else {
        setError('บันทึกหลักฐานไม่สำเร็จ รูปที่เลือกยังอยู่ กรุณาลองอีกครั้ง')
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
        <span className="flex-1 pl-12 text-center">{saving ? 'กำลังบันทึก…' : 'ตรวจครบ รับของ'}</span>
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
            เจอตำหนิ ถ่ายรูปไว้ก่อนรับ เพื่อใช้เป็นหลักฐานตอนคืน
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
                {inspection?.checked ? 'ตรวจแล้ว' : 'ตรวจแล้ว กดยืนยัน'}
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
                  <p className="text-[13px] font-semibold">ถ่ายรูปตำหนิไว้ก่อนรับไป</p>
                  <PhotoPicker
                    label={`เพิ่มรูปตำหนิ ${unit.code}`}
                    photo={inspection.photo}
                    disabled={working || stale}
                    onSelect={(file) => void attachPhoto(file, unit.key)}
                    onRemove={() => update(unit.key, { photo: undefined })}
                  />
                </div>
              )}
            </article>
          )
        })}
        <Link
          to={`/member/borrowings/${request.id}/pickup?mode=issue`}
          className="tap justify-self-start px-1 py-1 text-sm font-semibold text-accent-strong underline"
        >
          แจ้งปัญหาหากได้รับอุปกรณ์ไม่ครบ
        </Link>
        {(!defects.length || commonPhoto) && (
          <section
            aria-label="ภาพหลักฐานการรับ"
            className="grid gap-2 rounded-[26px] bg-white p-3.5 text-accent-strong"
          >
            <h3 className="text-[15px] font-semibold text-ink">ภาพหลักฐานการรับ</h3>
            <PhotoPicker
              label="เพิ่มภาพหลักฐานการรับ"
              photo={commonPhoto}
              disabled={working || stale}
              onSelect={(file) => void attachPhoto(file)}
              onRemove={() => setCommonPhoto(undefined)}
            />
          </section>
        )}
      </section>
    </PickupTicket>
  )
}
