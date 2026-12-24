import Chip from '../../../components/ui/Chip'
import { cardClass } from '../../../components/ui/card'
import Icon from '../../../components/ui/Icon'
import PhotoUpload from '../../../components/ui/PhotoUpload'
import QuantityStepper from '../../../components/ui/QuantityStepper'
import { cn } from '../../../utils/cn'
import {
  CONDITION_LABELS,
  previewRows,
  SOURCE_LABELS,
  sourcesFor,
  type PreviewRow,
} from '../condition'
import type { AssetUnit, Condition, ConditionSource, EquipmentDetail, UnitStatus } from '../types'
import { TextField } from './FormFields'

const OPTIONS: Array<{ value: Condition; idle: string; selected: string }> = [
  {
    value: 'good',
    idle: 'text-status-success-deep',
    selected: 'bg-status-success text-text-on-brand',
  },
  {
    value: 'damaged',
    idle: 'text-status-danger-text',
    selected: 'bg-status-danger-text text-text-on-brand',
  },
  {
    value: 'repair',
    idle: 'text-status-warning-deep',
    selected: 'bg-status-warning-deep text-text-on-brand',
  },
  {
    value: 'lost',
    idle: 'text-text-card-title',
    selected: 'bg-text-card-title text-text-on-brand',
  },
]

const UNIT_STATUS_LABELS: Record<UnitStatus, string> = {
  available: 'พร้อมใช้',
  reserved: 'จองไว้',
  borrowed: 'ถูกยืม',
  damaged: 'ชำรุด',
  repair: 'ส่งซ่อม',
}

const AFTER_CLASS: Record<PreviewRow['key'], string> = {
  totalUnits: 'text-text-card-title',
  availableUnits: 'text-status-success-deep',
  damagedUnits: 'text-status-danger-text',
  repairUnits: 'text-status-warning-deep',
}

function unitNotice(unitId: string, condition: Condition, from: ConditionSource): string {
  if (condition === 'good') return `ระบบจะนำ ${unitId} กลับเข้ายอดพร้อมใช้ทันที`
  if (from === 'available') return `ระบบจะแยก ${unitId} ออกจากยอดพร้อมใช้ทันที`
  if (condition === 'lost') return `ระบบจะตัด ${unitId} ออกจากยอดทั้งหมดทันที`
  return `ระบบจะย้าย ${unitId} จาก${SOURCE_LABELS[from]}ไป${CONDITION_LABELS[condition]}`
}

type ConditionCardProps = {
  item: EquipmentDetail
  /** Trackable only: the unit being edited. */
  unit?: AssetUnit
  onSelectUnit: (unitId: string | null) => void
  condition: Condition | null
  onConditionChange: (condition: Condition) => void
  sources: ConditionSource[]
  from?: ConditionSource
  onFromChange: (source: ConditionSource) => void
  quantity: number
  max: number
  onQuantityChange: (quantity: number) => void
  reason: string
  onReasonChange: (reason: string) => void
  onReasonBlur: () => void
  reasonError?: string
  photos: string[]
  onPhotosChange: (photos: string[]) => void
}

/** "สภาพอุปกรณ์": pool counts and move (`1:5744`) or one unit's condition (`1:6235`). */
export default function ConditionCard(props: ConditionCardProps) {
  const { item, unit, condition, from, quantity } = props
  const isPool = item.trackingType === 'pool'

  if (!isPool && !unit) {
    return <UnitChooser item={item} onSelect={props.onSelectUnit} />
  }

  const locked = unit && (unit.status === 'reserved' || unit.status === 'borrowed')
  const nothingToMove =
    isPool && OPTIONS.every((option) => sourcesFor(item, option.value).length === 0)

  return (
    <div
      className={cardClass(
        'frosted',
        cn('flex flex-col gap-2.5 p-3.5', !isPool && 'bg-surface-card-near'),
      )}
    >
      {isPool ? (
        <>
          <PoolTiles item={item} />
          <p className="text-meta text-text-card-title">ย้ายจำนวนระหว่างสถานะ</p>
        </>
      ) : (
        <div className="flex items-center justify-between gap-2">
          <p className="text-card-title text-text-card-title">เปลี่ยนสภาพ {unit?.id}</p>
          <button
            type="button"
            onClick={() => props.onSelectUnit(null)}
            // The 44 px target grows mostly upwards: the condition buttons' own targets sit just below.
            className="hit-area shrink-0 rounded-sm text-meta text-brand-primary before:top-[-21px]! before:bottom-[-6px]! focus-visible:outline-2 focus-visible:outline-brand-primary"
          >
            เปลี่ยนชิ้น
          </button>
        </div>
      )}

      <div role="group" aria-label="สภาพใหม่" className="flex rounded-sm bg-surface-segment p-[3px]">
        {OPTIONS.map((option) => {
          const selected = condition === option.value
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={selected}
              disabled={sourcesFor(item, option.value, unit?.id).length === 0}
              onClick={() => props.onConditionChange(option.value)}
              className={cn(
                'hit-area flex-1 rounded-[8px] px-1 py-2 text-meta focus-visible:outline-2 focus-visible:outline-brand-primary disabled:opacity-40',
                selected ? option.selected : option.idle,
              )}
            >
              {CONDITION_LABELS[option.value]}
            </button>
          )
        })}
      </div>

      {locked && (
        <p className="text-meta text-text-muted">
          {unit.id} {UNIT_STATUS_LABELS[unit.status]}อยู่ จึงเปลี่ยนสภาพไม่ได้
        </p>
      )}

      {nothingToMove && (
        <p className="text-meta text-text-muted">
          {item.reservedUnits + item.borrowedUnits > 0
            ? 'จองไว้หรือถูกยืมอยู่ทั้งหมด จึงเปลี่ยนสภาพไม่ได้'
            : 'ไม่มีจำนวนที่เปลี่ยนสภาพได้'}
        </p>
      )}

      {condition && from && (
        <>
          {props.sources.length > 1 && (
            <div role="group" aria-label="จาก" className="flex flex-wrap items-center gap-1.5">
              <span className="text-meta text-text-card-title">จาก</span>
              {props.sources.map((source) => (
                <Chip
                  key={source}
                  label={SOURCE_LABELS[source]}
                  selected={source === from}
                  onClick={() => props.onFromChange(source)}
                />
              ))}
            </div>
          )}
          {isPool && (
            <div className="flex items-center justify-between">
              <span className="text-meta text-text-card-title">จำนวนที่ย้าย</span>
              <QuantityStepper
                label="จำนวนที่ย้าย"
                value={quantity}
                min={1}
                max={props.max}
                onChange={props.onQuantityChange}
              />
            </div>
          )}
          <TextField
            name="reason"
            label="เหตุผล"
            required
            value={props.reason}
            onChange={props.onReasonChange}
            onBlur={props.onReasonBlur}
            error={props.reasonError}
          />
          {!isPool && (
            <PhotoUpload
              compact
              label="รูปประกอบ"
              photos={props.photos}
              onChange={props.onPhotosChange}
            />
          )}
          <ul aria-label="ยอดหลังบันทึก" className="flex flex-col gap-2.5">
            {previewRows(item, { condition, from, quantity }).map((row) => (
              <li key={row.key} className="flex items-center justify-between">
                <span className="text-meta font-medium text-text-muted">{row.label}</span>
                <span className="flex items-center gap-1.5">
                  <span className="text-caption text-text-muted">{row.before}</span>
                  <Icon name="arrowRight" className="size-3 text-text-muted" />
                  <span className="sr-only">เป็น</span>
                  <span className={cn('text-toggle-label', AFTER_CLASS[row.key])}>{row.after}</span>
                </span>
              </li>
            ))}
          </ul>
          {unit && (
            <p className="flex items-center gap-1.5 rounded-sm bg-brand-tint px-3 py-[9px] text-meta font-medium text-brand-primary">
              <Icon name="circleAlert" className="size-3.5 rotate-180" />
              <span className="min-w-0 flex-1">{unitNotice(unit.id, condition, from)}</span>
            </p>
          )}
        </>
      )}
    </div>
  )
}

/** Not designed: shown when the edit page is opened without `?unit=`. */
function UnitChooser({
  item,
  onSelect,
}: {
  item: EquipmentDetail
  onSelect: (unitId: string) => void
}) {
  return (
    <div className={cardClass('frosted', 'flex flex-col gap-2.5 p-3.5')}>
      <p className="text-card-title text-text-card-title">เลือกชิ้นที่ต้องการเปลี่ยนสภาพ</p>
      <ul className="flex flex-col gap-2">
        {item.units?.map((unit) => (
          <li key={unit.id}>
            <button
              type="button"
              onClick={() => onSelect(unit.id)}
              className="flex min-h-11 w-full items-center justify-between rounded-sm border border-border-chip bg-white px-3 text-caption text-text-card-title focus-visible:outline-2 focus-visible:outline-brand-primary"
            >
              <span>{unit.id}</span>
              <span className="text-meta text-text-muted">{UNIT_STATUS_LABELS[unit.status]}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

function PoolTiles({ item }: { item: EquipmentDetail }) {
  const tiles: Array<[number, string, string]> = [
    [item.totalUnits, 'ทั้งหมด', 'bg-surface-stat-alt text-brand-primary'],
    [item.availableUnits, 'พร้อมใช้', 'bg-status-success-tint text-status-success-deep'],
    [item.reservedUnits, 'จองไว้', 'bg-status-warning-tint text-status-warning-deep'],
    [item.damagedUnits, 'ชำรุด', 'bg-status-danger-tint text-status-danger-text'],
  ]
  if (item.repairUnits > 0) {
    tiles.push([item.repairUnits, 'ส่งซ่อม', 'bg-status-warning-tint text-status-warning-deep'])
  }

  return (
    <dl className="flex gap-1.5">
      {tiles.map(([value, label, tone]) => (
        <div
          key={label}
          className={cn(
            'flex min-w-0 flex-1 flex-col-reverse items-center rounded-sm px-1 py-1.5',
            tone,
          )}
        >
          <dt className="text-micro-xs font-medium text-text-muted">{label}</dt>
          <dd className="text-stat-sm">{value}</dd>
        </div>
      ))}
    </dl>
  )
}
