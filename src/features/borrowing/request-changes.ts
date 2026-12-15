import { getEquipment } from '../equipment/catalog'
import { isPickupPhoto } from './pickup'

export const cancellationReasons = [
  'กิจกรรมถูกยกเลิก',
  'วันหรือเวลาของกิจกรรมเปลี่ยนแปลง',
  'ไม่จำเป็นต้องใช้อุปกรณ์แล้ว',
  'ส่งคำขอผิดรายการ',
  'อื่น ๆ',
] as const

export type RequestChange =
  | { kind: 'edit'; day: number; start: string; returnDay: number; end: string; quantities?: Record<string, number>; purpose?: string }
  | { kind: 'reduce'; quantities: Record<string, number> }
  | { kind: 'cancel'; reason: string; demoVerifiedAt?: number }
  | { kind: 'pickup'; quantities: Record<string, number>; photos: string[]; confirmedAt?: number; unreceived?: 'voluntary' | 'missing' }
  | { kind: 'pickup-remainder-cancellation'; reason: string }
  | { kind: 'pickup-issue'; reason: string; note: string; photos: string[] }
  | { kind: 'damage-report'; equipmentId: string; note: string; photos: string[] }
  | { kind: 'clarification'; note: string; photos: string[] }

const changesKey = 'eqmate-member-request-changes'

function isChange(value: unknown): value is RequestChange {
  if (typeof value !== 'object' || !value || !('kind' in value)) return false
  switch (value.kind) {
    case 'edit':
      return 'day' in value && Number.isInteger(value.day) && 'returnDay' in value && Number.isInteger(value.returnDay)
        && 'start' in value && typeof value.start === 'string' && 'end' in value && typeof value.end === 'string'
        && (!('quantities' in value) || value.quantities === undefined || isRequestedQuantities(value.quantities))
        && (!('purpose' in value) || value.purpose === undefined || (typeof value.purpose === 'string' && value.purpose.trim().length >= 10))
    case 'damage-report':
      return 'equipmentId' in value && typeof value.equipmentId === 'string' && hasIssueEvidence(value)
    case 'clarification':
      return hasIssueEvidence(value)
    case 'pickup-issue':
      return 'reason' in value && typeof value.reason === 'string' && value.reason.trim().length > 0
        && 'note' in value && typeof value.note === 'string'
        && 'photos' in value && Array.isArray(value.photos) && value.photos.every(isPickupPhoto)
    case 'pickup':
      if (!('photos' in value) || !Array.isArray(value.photos) || !value.photos.length || !value.photos.every(isPickupPhoto)) return false
      if ('confirmedAt' in value && (typeof value.confirmedAt !== 'number' || !Number.isSafeInteger(value.confirmedAt) || value.confirmedAt <= 0 || value.confirmedAt > 8.64e15)) return false
      if ('unreceived' in value && value.unreceived !== 'voluntary' && value.unreceived !== 'missing') return false
      return hasQuantities(value)
    case 'reduce':
      return hasQuantities(value)
    case 'pickup-remainder-cancellation':
      return 'reason' in value && typeof value.reason === 'string' && Boolean(value.reason.trim())
    case 'cancel':
      return 'reason' in value && typeof value.reason === 'string'
        && (!('demoVerifiedAt' in value) || (typeof value.demoVerifiedAt === 'number' && Number.isSafeInteger(value.demoVerifiedAt) && value.demoVerifiedAt > 0))
    default:
      return false
  }
}

function hasIssueEvidence(value: object) {
  return 'note' in value && typeof value.note === 'string' && Boolean(value.note.trim())
    && 'photos' in value && Array.isArray(value.photos) && value.photos.every(isPickupPhoto)
}

function isRequestedQuantities(value: unknown) {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    && Object.entries(value).every(([id, quantity]: [string, unknown]) =>
      Boolean(getEquipment(id)) && typeof quantity === 'number' && Number.isInteger(quantity) && quantity > 0,
    )
}

function hasQuantities(value: object) {
  return 'quantities' in value && typeof value.quantities === 'object' && value.quantities !== null
    && Object.values(value.quantities).every((quantity: unknown) => typeof quantity === 'number' && Number.isInteger(quantity) && quantity >= 0)
}

export function readRequestChanges(): Record<string, RequestChange[]> {
  try {
    const stored: unknown = JSON.parse(sessionStorage.getItem(changesKey) ?? '{}')
    if (typeof stored !== 'object' || !stored || Array.isArray(stored)) return {}
    return Object.fromEntries(Object.entries(stored).filter(([, entries]) => Array.isArray(entries) && entries.every(isChange)))
  } catch {
    return {}
  }
}

export class RequestStateChangedError extends Error {}

export function saveRequestChange(id: string, change: RequestChange, expectedRevision?: number) {
  if (change.kind === 'edit' && !isChange(change)) throw Error('Invalid request edit')
  if (change.kind === 'pickup-issue' && !isChange(change)) throw Error('Invalid pickup issue report')
  const all = readRequestChanges()
  const changes = all[id] ?? []
  if (expectedRevision !== undefined && changes.length !== expectedRevision) {
    throw new RequestStateChangedError('Request already updated')
  }
  if (changes.some((entry) => entry.kind === 'cancel' || entry.kind === 'pickup-issue')) throw Error('Request already updated')
  const pickup = changes.find((entry) => entry.kind === 'pickup')
  const hasDamageReport = changes.some((entry) => entry.kind === 'damage-report')
  if (change.kind === 'pickup-remainder-cancellation' ? pickup?.unreceived !== 'missing' || changes.some((entry) => entry.kind === 'pickup-remainder-cancellation')
    : change.kind === 'damage-report' ? !pickup || hasDamageReport
    : change.kind === 'clarification' ? !hasDamageReport || changes.some((entry) => entry.kind === 'clarification')
      : pickup) throw Error('Request already updated')
  sessionStorage.setItem(changesKey, JSON.stringify({ ...all, [id]: [...changes, change] }))
}
