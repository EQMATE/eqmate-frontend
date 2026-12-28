import { useRef, useState } from 'react'
import Button from '../../../components/ui/Button'
import Icon from '../../../components/ui/Icon'
import { cn } from '../../../utils/cn'
import { CATEGORY_OPTIONS } from '../filters'
import {
  MAX_DAYS,
  MAX_IMAGE_BYTES,
  MAX_POOL_QUANTITY,
  MAX_UNIT_COUNT,
  SOURCE_OPTIONS,
  withBlank,
  type CreateDraft,
  type InfoStepErrors,
} from '../intake'
import type { EquipmentCategory, EquipmentDetail, TrackingType } from '../types'
import { FieldError, SelectField, TextField } from './FormFields'
import { Note, SectionTitle, StepperRow } from './WizardParts'
import { wizardCard } from './wizardStyles'

const TYPES = [
  {
    value: 'trackable',
    title: 'Trackable',
    icon: 'tag',
    text: 'มี ID แยกทุกชิ้น ติดตามได้ว่าใครถือชิ้นไหน',
    example: 'เช่น กล้อง / วิทยุ / ไมค์',
  },
  {
    value: 'pool',
    title: 'Pool',
    icon: 'layers',
    text: 'นับเป็นจำนวนรวม แยกตาม Lot ที่รับเข้า',
    example: 'เช่น เก้าอี้ / โต๊ะ / สายไฟ',
  },
] as const

type CreateStepInfoProps = {
  draft: CreateDraft
  type: TrackingType
  errors: InfoStepErrors
  /** Adding units to an existing item: everything on this step is read-only. */
  locked: boolean
  /** An existing item with the same name. */
  duplicate?: EquipmentDetail
  onType: (type: TrackingType) => void
  onChange: (change: Partial<CreateDraft>) => void
  onNameBlur: () => void
  onOpenDuplicate: () => void
  onReceive: () => void
}

/** Step 1 (`1:4640`): tracking method, general info and borrowing rules. */
export default function CreateStepInfo(props: CreateStepInfoProps) {
  const { draft, type, errors, locked, duplicate, onType, onChange } = props
  const sources = SOURCE_OPTIONS.includes(draft.source)
    ? SOURCE_OPTIONS
    : [draft.source, ...SOURCE_OPTIONS]

  return (
    <>
      <SectionTitle>เลือกวิธีติดตามอุปกรณ์</SectionTitle>
      <fieldset disabled={locked} className="contents">
        <div
          role="radiogroup"
          aria-label="วิธีติดตามอุปกรณ์"
          className="flex w-full items-stretch gap-2.5"
        >
          {TYPES.map((option) => (
            <TypeCard
              key={option.value}
              option={option}
              selected={type === option.value}
              onSelect={onType}
            />
          ))}
        </div>

        <div className={wizardCard}>
          <ImageUpload
            value={draft.imageUrl}
            locked={locked}
            onChange={(imageUrl) => onChange({ imageUrl })}
          />
          <TextField
            name="name"
            label="ชื่ออุปกรณ์"
            required
            value={draft.name}
            onChange={(name) => onChange({ name })}
            onBlur={props.onNameBlur}
            error={errors.name}
          />
          {duplicate && (
            <p className="text-meta text-status-warning-deep">
              มีอุปกรณ์ชื่อนี้อยู่แล้ว ({duplicate.code}){' '}
              <button
                type="button"
                onClick={props.onOpenDuplicate}
                className="hit-area font-bold underline"
              >
                ดูรายการ
              </button>
            </p>
          )}
          <div className="flex items-start gap-2.5">
            <SelectField
              name="category"
              label="หมวดหมู่"
              className="flex-1"
              placeholder="เลือกหมวดหมู่"
              value={draft.category}
              options={CATEGORY_OPTIONS}
              // The asset prefix typed for another category does not carry over.
              onChange={(category) =>
                onChange({ category: category as EquipmentCategory, assetPrefix: null })
              }
              error={errors.category}
            />
            <SelectField
              label="แหล่งที่มา"
              className="flex-1"
              value={draft.source}
              options={sources.map((value) => ({ value, label: value }))}
              onChange={(source) => onChange({ source })}
            />
          </div>
          <TextField
            label="รายละเอียด"
            value={draft.description}
            onChange={(description) => onChange({ description })}
          />
        </div>

        <SectionTitle>กติกาการยืม</SectionTitle>
        <div className={wizardCard}>
          <StepperRow
            label="ยืมได้สูงสุดต่อคำขอ"
            hint={`${type === 'pool' ? 'ตัว' : 'ชิ้น'} / คำขอ`}
            limitUnit={type === 'pool' ? 'ตัว' : 'ชิ้น'}
            min={1}
            max={type === 'pool' ? MAX_POOL_QUANTITY : MAX_UNIT_COUNT}
            value={draft.maxPerRequest}
            onChange={(maxPerRequest) => onChange({ maxPerRequest })}
            name="maxPerRequest"
            blank={draft.blank.maxPerRequest}
            onBlankChange={(blank) => onChange(withBlank(draft, 'maxPerRequest', blank))}
            error={errors.maxPerRequest}
          />
          <StepperRow
            label="ยืมได้นานสุด"
            hint="วัน (ค่าเริ่มต้นจากนโยบายชมรม 7)"
            limitUnit="วัน"
            min={1}
            max={MAX_DAYS}
            value={draft.maxDays}
            onChange={(maxDays) => onChange({ maxDays })}
            name="maxDays"
            blank={draft.blank.maxDays}
            onBlankChange={(blank) => onChange(withBlank(draft, 'maxDays', blank))}
            error={errors.maxDays}
          />
        </div>
      </fieldset>

      {type === 'pool' && (
        <Note tone="info" action={{ label: 'ไป >', onClick: props.onReceive }}>
          มีรุ่นนี้อยู่แล้ว? ใช้ “รับของเพิ่ม” แทน เพื่อไม่ให้รายการซ้ำ
        </Note>
      )}
      <Button type="submit" className="w-full">
        ถัดไป
      </Button>
    </>
  )
}

type TypeCardProps = {
  option: (typeof TYPES)[number]
  selected: boolean
  onSelect: (type: TrackingType) => void
}

function TypeCard({ option, selected, onSelect }: TypeCardProps) {
  return (
    <label
      className={cn(
        'relative flex min-w-0 flex-1 cursor-pointer flex-col gap-1.5 rounded-xl px-3 py-3.5 has-focus-visible:outline-2 has-focus-visible:outline-brand-primary has-disabled:cursor-default',
        selected
          ? 'border-2 border-brand-primary bg-surface-summary'
          : 'border border-border-chip bg-white/80 has-disabled:opacity-50',
      )}
    >
      <input
        type="radio"
        name="tracking-type"
        aria-label={option.title}
        checked={selected}
        onChange={() => onSelect(option.value)}
        className="sr-only"
      />
      <span className="flex items-center justify-between">
        <span
          className={cn(
            'flex size-9 items-center justify-center rounded-sm',
            selected
              ? 'bg-(image:--gradient-avatar-brand) text-text-on-brand'
              : 'bg-surface-icon-soft text-brand-primary',
          )}
        >
          <Icon name={option.icon} className="size-[17px]" />
        </span>
        <span
          aria-hidden="true"
          className={cn(
            'size-[18px] rounded-full bg-white',
            selected ? 'border-5 border-brand-primary' : 'border-[1.5px] border-border-chip',
          )}
        />
      </span>
      <span
        className={cn('text-body-strong', selected ? 'text-brand-primary' : 'text-text-card-title')}
      >
        {option.title}
      </span>
      <span className="text-micro font-normal text-text-muted">{option.text}</span>
      <span className={cn('text-micro', selected ? 'text-brand-primary' : 'text-text-muted')}>
        {option.example}
      </span>
    </label>
  )
}

type ImageUploadProps = {
  value: string | null
  locked: boolean
  onChange: (url: string | null) => void
}

/** Dashed upload box (`1:4684`). The picture stays on the device (mock). */
function ImageUpload({ value, locked, onChange }: ImageUploadProps) {
  const input = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<string>()

  const choose = (file: File | undefined) => {
    if (!file) return
    if (!['image/jpeg', 'image/png'].includes(file.type))
      return setError('รองรับเฉพาะไฟล์ JPG หรือ PNG')
    if (file.size > MAX_IMAGE_BYTES) return setError('ไฟล์ต้องมีขนาดไม่เกิน 5MB')
    setError(undefined)
    if (value) URL.revokeObjectURL(value)
    onChange(URL.createObjectURL(file))
  }

  return (
    <div className="flex w-full flex-col gap-1.5">
      <div className="flex w-full items-center rounded-md border-[1.5px] border-dashed border-brand-primary-light bg-surface-field">
        <button
          type="button"
          onClick={() => input.current?.click()}
          className="flex min-w-0 flex-1 items-center gap-2.5 rounded-md p-3.5 text-left focus-visible:outline-2 focus-visible:outline-brand-primary"
        >
          {value ? (
            <img
              src={value}
              alt="รูปอุปกรณ์ที่เลือก"
              className="size-10 shrink-0 rounded-sm object-cover"
            />
          ) : (
            <Icon name="image" className="size-[22px] text-brand-primary" />
          )}
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="text-caption font-bold text-brand-primary">
              {locked ? 'รูปอุปกรณ์' : value ? 'เปลี่ยนรูปอุปกรณ์' : 'อัปโหลดรูปอุปกรณ์'}
            </span>
            <span className="text-micro font-normal text-text-muted">JPG, PNG ไม่เกิน 5MB</span>
          </span>
        </button>
        {value && !locked && (
          <button
            type="button"
            aria-label="ลบรูปอุปกรณ์"
            onClick={() => {
              URL.revokeObjectURL(value)
              onChange(null)
            }}
            className="flex size-11 shrink-0 items-center justify-center rounded-sm text-text-muted focus-visible:outline-2 focus-visible:outline-brand-primary"
          >
            <Icon name="x" className="size-3.5" />
          </button>
        )}
      </div>
      <FieldError message={error} />
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png"
        aria-label="รูปอุปกรณ์"
        tabIndex={-1}
        className="sr-only"
        onChange={(event) => {
          choose(event.target.files?.[0])
          // Allow picking the same file again.
          event.target.value = ''
        }}
      />
    </div>
  )
}
