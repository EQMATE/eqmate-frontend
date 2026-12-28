// Rules of the create wizard and the receive form (implementation-plan §2.7): codes, asset IDs,
// lot names, drafts and their validation. Pure functions.
import { MOCK_TODAY } from '../../services/mockToday'
import { isReservedCode } from '../../services/reservedCodes'
import { formatThaiDate } from '../../utils/date'
import { CATEGORY_OPTIONS } from './filters'
import type { EquipmentCategory, EquipmentDetail, PoolLot, TrackingType } from './types'

const currentBudgetYear = Number(MOCK_TODAY.slice(0, 4)) + 543

export const SOURCE_OPTIONS = [
  `งบสโมสร ${currentBudgetYear}`,
  `งบสโมสร ${currentBudgetYear - 1}`,
  'บริจาค',
  'อื่น ๆ',
]

/** Technical bounds; only the first two are approved limits (1–50 units, 1–30 days). */
export const MAX_UNIT_COUNT = 50
export const MAX_DAYS = 30
export const MAX_POOL_QUANTITY = 9999
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024

const CODE_PATTERN = /^([A-Z]+)-(\d+)$/

export function categoryLabel(category: EquipmentCategory | ''): string {
  return CATEGORY_OPTIONS.find((option) => option.value === category)?.label ?? ''
}

/** Prefixes decided by the user where the seed codes give none (§2.7, round B follow-up 1). */
const DECIDED_CODE_PREFIXES: Partial<Record<EquipmentCategory, string>> = { audio: 'AU' }

/**
 * Item-code prefix per category, read from codes shaped "XX-001", plus the decided ones. A category
 * without either gets none (it is not invented).
 */
export function codePrefixes(
  items: Array<Pick<EquipmentDetail, 'code' | 'category'>>,
): Partial<Record<EquipmentCategory, string>> {
  const prefixes: Partial<Record<EquipmentCategory, string>> = {}
  for (const item of items) {
    const prefix = CODE_PATTERN.exec(item.code)?.[1]
    if (prefix) prefixes[item.category] ??= prefix
  }
  return { ...prefixes, ...DECIDED_CODE_PREFIXES }
}

/** Default asset-ID prefix per category, from the trackable items that have one. */
export function assetPrefixes(
  items: Array<Pick<EquipmentDetail, 'assetPrefix' | 'category'>>,
): Partial<Record<EquipmentCategory, string>> {
  const prefixes: Partial<Record<EquipmentCategory, string>> = {}
  for (const item of items) if (item.assetPrefix) prefixes[item.category] ??= item.assetPrefix
  return prefixes
}

const pad = (value: number) => String(value).padStart(3, '0')

/**
 * The number after the highest used one, moved up until `count` consecutive codes are free of the
 * codes that other data (borrowing, handover) already uses.
 */
function nextNumber(ids: string[], prefix: string, count = 1): number {
  const wanted = prefix.toUpperCase()
  const numbers = ids
    .map((id) => id.toUpperCase())
    .filter((id) => id.startsWith(wanted))
    .map((id) => id.slice(wanted.length))
    .filter((rest) => /^\d+$/.test(rest))
    .map(Number)
  let next = Math.max(0, ...numbers) + 1
  while (
    Array.from({ length: Math.max(1, count) }, (_, index) => `${prefix}${pad(next + index)}`).some(
      isReservedCode,
    )
  )
    next++
  return next
}

export function nextItemCode(prefix: string, items: Array<Pick<EquipmentDetail, 'code'>>): string {
  return `${prefix}-${pad(
    nextNumber(
      items.map((item) => item.code),
      `${prefix}-`,
    ),
  )}`
}

type WithUnits = Array<Pick<EquipmentDetail, 'units'>>

const allUnitIds = (items: WithUnits) =>
  items.flatMap((item) => item.units?.map((unit) => unit.id) ?? [])

export function nextUnitNumber(prefix: string, items: WithUnits, count = 1): number {
  return nextNumber(allUnitIds(items), prefix, count)
}

export function unitIds(prefix: string, start: number, count: number): string[] {
  return Array.from({ length: count }, (_, index) => `${prefix}${pad(start + index)}`)
}

/** Asset IDs are unique club-wide, also against the codes other data already uses. */
export function takenUnitIds(ids: string[], items: WithUnits): string[] {
  const used = new Set(allUnitIds(items).map((id) => id.toUpperCase()))
  return ids.filter((id) => used.has(id.toUpperCase()) || isReservedCode(id))
}

/** "Lot C-2569" after A and B; the year is the mock "today" in Buddhist years. */
export function nextLotName(lots: Array<Pick<PoolLot, 'name'>>): string {
  const letters = lots
    .map((lot) => /^Lot ([A-Z])-/.exec(lot.name)?.[1])
    .filter((letter) => letter !== undefined)
  const last = letters.sort().at(-1)
  const next = !last ? 'A' : last === 'Z' ? 'Z' : String.fromCharCode(last.charCodeAt(0) + 1)
  return `Lot ${next}-${currentBudgetYear}`
}

export function lotNameTaken(name: string, lots: Array<Pick<PoolLot, 'name'>>): boolean {
  const wanted = name.trim().toLowerCase()
  return lots.some((lot) => lot.name.toLowerCase() === wanted)
}

/** "รับ 10 มี.ค. 2569 · งบสโมสร" (the budget year is not repeated, as in the existing lots). */
export function receivedLabel(date: string, source: string): string {
  return `รับ ${formatThaiDate(date)} · ${source.startsWith('งบสโมสร') ? 'งบสโมสร' : source}`
}

/** "" → null (no price); 0 is a price; NaN when the text is not a price (including a negative one). */
export function parsePrice(text: string): number | null {
  const value = text.trim()
  if (!value) return null
  return /^\d+(\.\d{1,2})?$/.test(value) ? Number(value) : Number.NaN
}

const isNegative = (text: string) => /^-\s*\d/.test(text.trim())

export const formatBaht = (value: number) =>
  `${value.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} บาท`

export const INTAKE_ERRORS = {
  name: 'กรุณากรอกชื่ออุปกรณ์',
  category: 'กรุณาเลือกหมวดหมู่',
  noPrefix: 'หมวดนี้ยังไม่มีรหัสนำหน้าอุปกรณ์ จึงยังสร้างรายการใหม่ไม่ได้',
  assetPrefix: 'กรุณากรอกรหัสนำหน้า',
  startNumber: 'กรุณากรอกเลขเริ่มต้นเป็นตัวเลขตั้งแต่ 1',
  taken: 'ID นี้ถูกใช้แล้ว',
  lotName: 'กรุณากรอกชื่อ Lot',
  lotTaken: 'ชื่อ Lot นี้มีอยู่แล้วในอุปกรณ์นี้',
  price: 'กรอกราคาเป็นตัวเลข ทศนิยมไม่เกิน 2 ตำแหน่ง',
  priceNegative: 'ราคาต้องไม่ติดลบ',
  date: 'กรุณาเลือกวันที่',
  futureDate: 'วันที่รับเข้าต้องไม่เกินวันนี้',
  item: 'กรุณาเลือกอุปกรณ์',
  number: 'กรุณากรอกจำนวนเป็นตัวเลข',
}

export type LotInput = {
  name: string
  quantity: number
  price: string
  date: string
  quantityBlank?: boolean
}

export type LotErrors = { lotName?: string; quantity?: string; price?: string; date?: string }

export function validateLot(lot: LotInput, existing: Array<Pick<PoolLot, 'name'>>): LotErrors {
  return {
    lotName: !lot.name.trim()
      ? INTAKE_ERRORS.lotName
      : lotNameTaken(lot.name, existing)
        ? INTAKE_ERRORS.lotTaken
        : undefined,
    quantity: lot.quantityBlank ? INTAKE_ERRORS.number : undefined,
    price: Number.isNaN(parsePrice(lot.price))
      ? isNegative(lot.price)
        ? INTAKE_ERRORS.priceNegative
        : INTAKE_ERRORS.price
      : undefined,
    date: !lot.date
      ? INTAKE_ERRORS.date
      : lot.date > MOCK_TODAY
        ? INTAKE_ERRORS.futureDate
        : undefined,
  }
}

export type UnitCondition = 'available' | 'damaged'

export type UnitRow = { serial: string; condition: UnitCondition }

export const DEFAULT_UNIT_ROW: UnitRow = { serial: '', condition: 'available' }

/** Number fields that can be typed; one that is empty or not a number is listed in `CreateDraft.blank`. */
export type NumberField = 'maxPerRequest' | 'maxDays' | 'count' | 'quantity' | 'good' | 'damaged'

/** The draft change that marks a number field blank (or no longer blank). */
export function withBlank(
  draft: Pick<CreateDraft, 'blank'>,
  field: NumberField,
  blank: boolean,
): Pick<CreateDraft, 'blank'> {
  const next = { ...draft.blank }
  if (blank) next[field] = true
  else delete next[field]
  return { blank: next }
}

/** Everything the wizard collects; kept in memory only. `null` means "use the suggested value". */
export type CreateDraft = {
  name: string
  category: EquipmentCategory | ''
  source: string
  description: string
  imageUrl: string | null
  maxPerRequest: number
  maxDays: number
  // Trackable
  assetPrefix: string | null
  startNumber: string | null
  count: number
  rows: Record<number, UnitRow>
  // Pool
  lotName: string | null
  quantity: number
  price: string
  date: string
  good: number | null
  damaged: number
  blank: Partial<Record<NumberField, true>>
}

export const EMPTY_DRAFT: CreateDraft = {
  name: '',
  category: '',
  source: SOURCE_OPTIONS[0],
  description: '',
  imageUrl: null,
  maxPerRequest: 1,
  maxDays: 7,
  assetPrefix: null,
  startNumber: null,
  count: 1,
  rows: {},
  lotName: null,
  quantity: 1,
  price: '',
  date: MOCK_TODAY,
  good: null,
  damaged: 0,
  blank: {},
}

/** The draft with every suggested value filled in. */
export function resolveDraft(
  draft: CreateDraft,
  type: TrackingType,
  items: EquipmentDetail[],
  codes: Partial<Record<EquipmentCategory, string>>,
  assets: Partial<Record<EquipmentCategory, string>>,
  /** The existing item when adding units to it. */
  target?: EquipmentDetail,
) {
  const assetPrefix =
    target?.assetPrefix ??
    draft.assetPrefix ??
    (draft.category ? (assets[draft.category] ?? '') : '')
  const startText =
    draft.startNumber ??
    (assetPrefix ? String(nextUnitNumber(assetPrefix, items, draft.count)).padStart(3, '0') : '001')
  const start = /^\d{1,5}$/.test(startText) ? Number(startText) : 0
  const ids = assetPrefix.trim() && start > 0 ? unitIds(assetPrefix.trim(), start, draft.count) : []
  const prefix = draft.category ? codes[draft.category] : undefined
  const good = draft.good ?? Math.max(0, draft.quantity - draft.damaged)
  return {
    type,
    assetPrefix,
    startText,
    start,
    ids,
    rows: Array.from({ length: draft.count }, (_, index) => draft.rows[index] ?? DEFAULT_UNIT_ROW),
    code: target ? target.code : prefix ? nextItemCode(prefix, items) : '',
    lotName: draft.lotName ?? nextLotName([]),
    good,
  }
}

export type ResolvedDraft = ReturnType<typeof resolveDraft>

export type InfoStepErrors = {
  name?: string
  category?: string
  maxPerRequest?: string
  maxDays?: string
}

export function validateInfoStep(draft: CreateDraft, resolved: ResolvedDraft): InfoStepErrors {
  return {
    name: draft.name.trim() ? undefined : INTAKE_ERRORS.name,
    category: !draft.category
      ? INTAKE_ERRORS.category
      : resolved.code
        ? undefined
        : INTAKE_ERRORS.noPrefix,
    maxPerRequest: draft.blank.maxPerRequest ? INTAKE_ERRORS.number : undefined,
    maxDays: draft.blank.maxDays ? INTAKE_ERRORS.number : undefined,
  }
}

export type DetailStepErrors = LotErrors & {
  count?: string
  good?: string
  damaged?: string
  assetPrefix?: string
  startNumber?: string
  ids?: string
  split?: string
  rules?: string
}

export function validateDetailStep(
  draft: CreateDraft,
  resolved: ResolvedDraft,
  items: EquipmentDetail[],
  /** False when adding units to an existing item: its borrowing rules stay as they are. */
  checkRules = true,
): DetailStepErrors {
  const pool = resolved.type === 'pool'
  const total = pool ? draft.quantity : draft.count
  const rules =
    checkRules &&
    !draft.blank.maxPerRequest &&
    !draft.blank.count &&
    !draft.blank.quantity &&
    draft.maxPerRequest > total
      ? `ยืมได้สูงสุดต่อคำขอ (${draft.maxPerRequest}) ต้องไม่เกินจำนวนทั้งหมด (${total})`
      : undefined
  if (pool) {
    return {
      ...validateLot(
        {
          name: resolved.lotName,
          quantity: draft.quantity,
          price: draft.price,
          date: draft.date,
          quantityBlank: draft.blank.quantity,
        },
        [],
      ),
      good: draft.blank.good ? INTAKE_ERRORS.number : undefined,
      damaged: draft.blank.damaged ? INTAKE_ERRORS.number : undefined,
      split:
        resolved.good + draft.damaged === draft.quantity ||
        draft.blank.quantity ||
        draft.blank.good ||
        draft.blank.damaged
          ? undefined
          : `${resolved.good} + ${draft.damaged} = ${resolved.good + draft.damaged} ไม่ตรงกับจำนวนตั้งต้น ${draft.quantity}`,
      rules,
    }
  }
  const taken = takenUnitIds(resolved.ids, items)
  return {
    count: draft.blank.count ? INTAKE_ERRORS.number : undefined,
    assetPrefix: resolved.assetPrefix.trim() ? undefined : INTAKE_ERRORS.assetPrefix,
    startNumber: resolved.start > 0 ? undefined : INTAKE_ERRORS.startNumber,
    ids: taken.length > 0 ? `${INTAKE_ERRORS.taken}: ${taken.join(', ')}` : undefined,
    rules,
  }
}

export const hasErrors = (errors: object) => Object.values(errors).some(Boolean)
