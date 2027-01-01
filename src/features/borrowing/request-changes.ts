import { getEquipment } from '../equipment/catalog'
import { isPickupPhoto } from './pickup'

export const cancellationReasons = [
  'กิจกรรมถูกยกเลิก',
  'วันหรือเวลาของกิจกรรมเปลี่ยนแปลง',
  'ไม่จำเป็นต้องใช้อุปกรณ์แล้ว',
  'ส่งคำขอผิดรายการ',
  'อื่น ๆ',
] as const

export type StaffAction =
  | { kind: 'approve'; quantities: Record<string, number>; location: string }
  | { kind: 'reject'; reason: string; reasons?: string[]; at?: number }
  | { kind: 'handover'; photos: string[] }
  | { kind: 'return'; quantities: Record<string, number>; inspection: string; issue: boolean }

export type RequestChange =
  | Extract<StaffAction, { kind: 'approve' | 'reject' }>
  | (Extract<StaffAction, { kind: 'return' }> & { at: number })
  | {
      kind: 'evidence'
      quantities: Record<string, number>
      photos: string[]
      unreceived?: 'voluntary' | 'missing'
    }
  | {
      kind: 'edit'
      day: number
      start: string
      returnDay: number
      end: string
      quantities?: Record<string, number>
      purpose?: string
    }
  | { kind: 'reduce'; quantities: Record<string, number> }
  | { kind: 'accept'; at: number }
  | { kind: 'cancel'; reason: string; demoVerifiedAt?: number; pendingCancelledAt?: number }
  | {
      kind: 'pickup'
      quantities: Record<string, number>
      photos: string[]
      confirmedAt?: number
      unreceived?: 'voluntary' | 'missing'
    }
  | { kind: 'pickup-remainder-cancellation'; reason: string }
  | { kind: 'pickup-issue'; reason: string; note: string; photos: string[] }
  | { kind: 'damage-report'; equipmentId: string; note: string; photos: string[] }
  | { kind: 'clarification'; note: string; photos: string[] }

const changesKey = 'eqmate-member-request-changes'

function isChange(value: unknown): value is RequestChange {
  if (typeof value !== 'object' || !value || !('kind' in value)) return false
  switch (value.kind) {
    case 'approve':
      return (
        hasQuantities(value) &&
        'location' in value &&
        typeof value.location === 'string' &&
        Boolean(value.location.trim())
      )
    case 'reject':
      return (
        'reason' in value &&
        typeof value.reason === 'string' &&
        Boolean(value.reason.trim()) &&
        (!('reasons' in value) ||
          value.reasons === undefined ||
          (Array.isArray(value.reasons) &&
            value.reasons.every(
              (reason) => typeof reason === 'string' && Boolean(reason.trim()),
            ))) &&
        (!('at' in value) ||
          value.at === undefined ||
          (typeof value.at === 'number' &&
            Number.isSafeInteger(value.at) &&
            value.at > 0 &&
            value.at <= 8.64e15))
      )
    case 'return':
      return (
        hasQuantities(value) &&
        'at' in value &&
        typeof value.at === 'number' &&
        Number.isSafeInteger(value.at) &&
        'inspection' in value &&
        typeof value.inspection === 'string' &&
        Boolean(value.inspection.trim()) &&
        'issue' in value &&
        typeof value.issue === 'boolean'
      )
    case 'edit':
      return (
        'day' in value &&
        Number.isInteger(value.day) &&
        'returnDay' in value &&
        Number.isInteger(value.returnDay) &&
        'start' in value &&
        typeof value.start === 'string' &&
        'end' in value &&
        typeof value.end === 'string' &&
        (!('quantities' in value) ||
          value.quantities === undefined ||
          isRequestedQuantities(value.quantities)) &&
        (!('purpose' in value) ||
          value.purpose === undefined ||
          (typeof value.purpose === 'string' && value.purpose.trim().length >= 10))
      )
    case 'damage-report':
      return (
        'equipmentId' in value && typeof value.equipmentId === 'string' && hasIssueEvidence(value)
      )
    case 'clarification':
      return hasIssueEvidence(value)
    case 'pickup-issue':
      return (
        'reason' in value &&
        typeof value.reason === 'string' &&
        value.reason.trim().length > 0 &&
        'note' in value &&
        typeof value.note === 'string' &&
        'photos' in value &&
        Array.isArray(value.photos) &&
        value.photos.every(isPickupPhoto)
      )
    case 'evidence':
    case 'pickup':
      if (
        !('photos' in value) ||
        !Array.isArray(value.photos) ||
        !value.photos.length ||
        !value.photos.every(isPickupPhoto)
      )
        return false
      if (
        'confirmedAt' in value &&
        (typeof value.confirmedAt !== 'number' ||
          !Number.isSafeInteger(value.confirmedAt) ||
          value.confirmedAt <= 0 ||
          value.confirmedAt > 8.64e15)
      )
        return false
      if (
        'unreceived' in value &&
        value.unreceived !== undefined &&
        value.unreceived !== 'voluntary' &&
        value.unreceived !== 'missing'
      )
        return false
      return hasQuantities(value)
    case 'reduce':
      return hasQuantities(value)
    case 'accept':
      return 'at' in value && typeof value.at === 'number' && Number.isSafeInteger(value.at)
    case 'pickup-remainder-cancellation':
      return 'reason' in value && typeof value.reason === 'string' && Boolean(value.reason.trim())
    case 'cancel':
      return (
        'reason' in value &&
        typeof value.reason === 'string' &&
        (!('demoVerifiedAt' in value) ||
          value.demoVerifiedAt === undefined ||
          (typeof value.demoVerifiedAt === 'number' &&
            Number.isSafeInteger(value.demoVerifiedAt) &&
            value.demoVerifiedAt > 0)) &&
        (!('pendingCancelledAt' in value) ||
          value.pendingCancelledAt === undefined ||
          (typeof value.pendingCancelledAt === 'number' &&
            Number.isSafeInteger(value.pendingCancelledAt) &&
            value.pendingCancelledAt > 0 &&
            value.pendingCancelledAt <= 8.64e15))
      )
    default:
      return false
  }
}

function hasIssueEvidence(value: object) {
  return (
    'note' in value &&
    typeof value.note === 'string' &&
    Boolean(value.note.trim()) &&
    'photos' in value &&
    Array.isArray(value.photos) &&
    value.photos.every(isPickupPhoto)
  )
}

function isRequestedQuantities(value: unknown) {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    Object.entries(value).every(
      ([id, quantity]: [string, unknown]) =>
        Boolean(getEquipment(id)) &&
        typeof quantity === 'number' &&
        Number.isInteger(quantity) &&
        quantity > 0,
    )
  )
}

function hasQuantities(value: object) {
  return (
    'quantities' in value &&
    typeof value.quantities === 'object' &&
    value.quantities !== null &&
    Object.values(value.quantities).every(
      (quantity: unknown) =>
        typeof quantity === 'number' && Number.isInteger(quantity) && quantity >= 0,
    )
  )
}

export function readRequestChanges(): Record<string, RequestChange[]> {
  try {
    const stored: unknown = JSON.parse(sessionStorage.getItem(changesKey) ?? '{}')
    if (typeof stored !== 'object' || !stored || Array.isArray(stored)) return {}
    return Object.fromEntries(
      Object.entries(stored).filter(
        ([, entries]) => Array.isArray(entries) && entries.every(isChange),
      ),
    )
  } catch {
    return {}
  }
}

export class RequestStateChangedError extends Error {}

export const pendingUndoWindow = 10_000

export function cancelPendingRequest(id: string, revision: number, reason: string) {
  const trimmedReason = reason.trim()
  if (!trimmedReason) throw new Error('กรุณาระบุเหตุผลที่ยกเลิก')
  const pendingCancelledAt = Date.now()
  saveRequestChange(id, { kind: 'cancel', reason: trimmedReason, pendingCancelledAt }, revision)
  return pendingCancelledAt
}

export function undoPendingCancellation(id: string, revision: number, cancelledAt: number) {
  const changesByRequest = readRequestChanges()
  const changes = changesByRequest[id] ?? []
  const last = changes.at(-1)
  if (
    changes.length !== revision ||
    last?.kind !== 'cancel' ||
    last.pendingCancelledAt !== cancelledAt
  ) {
    throw new RequestStateChangedError('Request already updated')
  }
  sessionStorage.setItem(
    changesKey,
    JSON.stringify({ ...changesByRequest, [id]: changes.slice(0, -1) }),
  )
}

export function saveRequestChange(id: string, change: RequestChange, expectedRevision?: number) {
  if (!isChange(change)) throw Error('ข้อมูลคำขอไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง')
  const all = readRequestChanges()
  const changes = all[id] ?? []
  if (expectedRevision !== undefined && changes.length !== expectedRevision) {
    throw new RequestStateChangedError('Request already updated')
  }
  if (changes.some((entry) => entry.kind === 'cancel' || entry.kind === 'pickup-issue'))
    throw Error('Request already updated')
  const pickup = changes.find((entry) => entry.kind === 'pickup')
  const hasDamageReport = changes.some((entry) => entry.kind === 'damage-report')
  if (
    change.kind === 'return'
      ? !pickup
      : change.kind === 'pickup-remainder-cancellation'
        ? pickup?.unreceived !== 'missing' ||
          changes.some((entry) => entry.kind === 'pickup-remainder-cancellation')
        : change.kind === 'damage-report'
          ? !pickup || hasDamageReport
          : change.kind === 'clarification'
            ? !hasDamageReport || changes.some((entry) => entry.kind === 'clarification')
            : pickup
  )
    throw Error('Request already updated')
  sessionStorage.setItem(changesKey, JSON.stringify({ ...all, [id]: [...changes, change] }))
}
