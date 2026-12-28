// Rules of the "สภาพอุปกรณ์" card (`1:5744`, `1:6235`): which buckets a condition may take from,
// the resulting counts and the movement-log wording. Pure functions.
import type {
  Condition,
  ConditionChange,
  ConditionSource,
  EquipmentDetail,
  EquipmentInfo,
  Movement,
} from './types'

export const CONDITION_LABELS: Record<Condition, string> = {
  good: 'ดี',
  damaged: 'ชำรุด',
  repair: 'ส่งซ่อม',
  lost: 'สูญหาย',
}

export const SOURCE_LABELS: Record<ConditionSource, string> = {
  available: 'พร้อมใช้',
  damaged: 'ชำรุด',
  repair: 'ส่งซ่อม',
}

/** Allowed sources per target, in default-choice order. Reserved / borrowed units never move. */
const SOURCES: Record<Condition, ConditionSource[]> = {
  good: ['damaged', 'repair'],
  damaged: ['available'],
  repair: ['damaged', 'available'],
  lost: ['available', 'damaged', 'repair'],
}

export const CONDITION_ERRORS = {
  reason: 'กรุณาระบุเหตุผล',
  limit: 'จำนวนที่ย้ายเกินจำนวนที่มี',
  unit: 'เปลี่ยนสภาพชิ้นนี้ไม่ได้',
}

type Counts = Pick<
  EquipmentDetail,
  'totalUnits' | 'availableUnits' | 'damagedUnits' | 'repairUnits'
>

const bucket = {
  available: 'availableUnits',
  damaged: 'damagedUnits',
  repair: 'repairUnits',
} as const

export function countOf(item: Counts, source: ConditionSource): number {
  return item[bucket[source]]
}

function isSource(status: string): status is ConditionSource {
  return status === 'available' || status === 'damaged' || status === 'repair'
}

/** Sources that currently have stock for `condition`; for trackables only the unit's own status. */
export function sourcesFor(
  item: EquipmentDetail,
  condition: Condition,
  unitId?: string,
): ConditionSource[] {
  if (item.trackingType === 'trackable') {
    const status = item.units?.find((unit) => unit.id === unitId)?.status
    return status && isSource(status) && SOURCES[condition].includes(status) ? [status] : []
  }
  return SOURCES[condition].filter((source) => countOf(item, source) > 0)
}

type Move = Pick<ConditionChange, 'condition' | 'from' | 'quantity'>

function moveCounts(item: Counts, change: Move): Counts {
  const next: Counts = {
    totalUnits: item.totalUnits,
    availableUnits: item.availableUnits,
    damagedUnits: item.damagedUnits,
    repairUnits: item.repairUnits,
  }
  next[bucket[change.from]] -= change.quantity
  if (change.condition === 'lost') next.totalUnits -= change.quantity
  else next[bucket[change.condition === 'good' ? 'available' : change.condition]] += change.quantity
  return next
}

export type PreviewRow = { key: keyof Counts; label: string; before: number; after: number }

const ROWS: Array<[keyof Counts, string]> = [
  ['totalUnits', 'ทั้งหมด'],
  ['availableUnits', 'พร้อมใช้'],
  ['damagedUnits', 'ชำรุด'],
  ['repairUnits', 'ส่งซ่อม'],
]

/** The counts the change would modify, for the "before → after" lines. */
export function previewRows(item: Counts, change: Move): PreviewRow[] {
  const next = moveCounts(item, change)
  return ROWS.filter(([key]) => item[key] !== next[key]).map(([key, label]) => ({
    key,
    label,
    before: item[key],
    after: next[key],
  }))
}

type ConditionResult = {
  item: EquipmentDetail
  movement: Pick<Movement, 'type' | 'title' | 'detail' | 'quantity' | 'delta'>
}

/**
 * Applies a condition change. Lost units leave the total; pool lots stay as receipt records.
 * Throws when the source or quantity is not allowed.
 */
export function applyCondition(item: EquipmentDetail, change: ConditionChange): ConditionResult {
  const { condition, from, unitId } = change
  const trackable = item.trackingType === 'trackable'
  const quantity = trackable ? 1 : change.quantity
  if (!sourcesFor(item, condition, unitId).includes(from)) throw new Error(CONDITION_ERRORS.unit)
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > countOf(item, from)) {
    throw new Error(CONDITION_ERRORS.limit)
  }

  const move = { condition, from, quantity }
  const next: EquipmentDetail = { ...item, ...moveCounts(item, move) }
  if (trackable) {
    next.units =
      condition === 'lost'
        ? item.units?.filter((unit) => unit.id !== unitId)
        : item.units?.map((unit) =>
            unit.id === unitId
              ? {
                  ...unit,
                  status: condition === 'good' ? 'available' : condition,
                  note: condition === 'good' ? undefined : 'ยังไม่ทราบ',
                }
              : unit,
          )
    next.quantity = next.totalUnits
  }

  const reason = change.reason.trim()
  const counts = previewRows(item, move)
    .map((row) => `${row.label} ${row.before}→${row.after}`)
    .join(' · ')

  return {
    item: next,
    movement: {
      type: condition === 'damaged' ? 'damage' : condition === 'lost' ? 'lost' : 'repair',
      title:
        condition === 'good'
          ? `ซ่อมเสร็จ คืนเข้าพร้อมใช้ · ${reason}`
          : `${CONDITION_LABELS[condition]} · ${reason}`,
      detail: trackable ? `${unitId} · ${counts}` : counts,
      quantity,
      // Change of the available count; lost units are shown as the change of the total.
      delta: condition === 'lost' ? -quantity : next.availableUnits - item.availableUnits,
    },
  }
}

export type InfoErrors = { name?: string; code?: string }

export function validateInfo(
  info: Pick<EquipmentInfo, 'name' | 'code'>,
  items: Array<Pick<EquipmentDetail, 'id' | 'code'>>,
  id: string,
): InfoErrors {
  const code = info.code.trim().toUpperCase()
  return {
    name: info.name.trim() ? undefined : 'กรุณากรอกชื่ออุปกรณ์',
    code: !code
      ? 'กรุณากรอกรหัส'
      : items.some((item) => item.id !== id && item.code.toUpperCase() === code)
        ? 'รหัสนี้ถูกใช้แล้ว'
        : undefined,
  }
}
