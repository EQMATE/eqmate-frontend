import {
  guestQuotaError,
  readReservations,
  reservationCapacity,
  durationError,
} from './booking-policy'
import type { Booking } from './booking'
import { getTrackedRequest, type TrackedRequest } from './tracking'
import { saveRequestChange, type RequestChange, type StaffAction } from './request-changes'

export function staffDecision(request: TrackedRequest, action: StaffAction) {
  const current = getTrackedRequest(request.id)
  if (!current || current.revision !== request.revision) throw Error('คำขอเปลี่ยนแล้ว กรุณาเปิดข้อมูลล่าสุด')
  const save = (change: RequestChange) => saveRequestChange(current.id, change, current.revision)
  const pending = current.status === 'รออนุมัติ' || current.status === 'รอพิจารณาการแก้ไข'
  if (action.kind === 'reject') {
    if (!pending) throw Error('คำขอนี้พิจารณาแล้ว')
    return save({ ...action, at: Date.now() })
  }
  if (action.kind === 'handover') {
    if (!current.approved || (current.status !== 'รอรับอุปกรณ์' && current.status !== 'อนุมัติบางส่วน'))
      throw Error('คำขอนี้ไม่อยู่ในช่วงรอรับ')
    const evidence = current.evidence
    return save({
      kind: 'pickup',
      quantities: evidence?.quantities ?? current.approved,
      unreceived: evidence?.unreceived,
      photos: [...new Set([...(evidence?.photos ?? []), ...action.photos])],
      confirmedAt: Date.now(),
    })
  }
  const approval = action.kind === 'approve'
  if (approval ? !pending : !current.pickup) throw Error('สถานะคำขอเปลี่ยนแล้ว')
  const quantities = action.quantities
  if (
    !Object.values(quantities).some((quantity) => quantity > 0) ||
    Object.keys(quantities).some((id) => !current.items.some((item) => item.equipmentId === id))
  ) {
    throw Error('กรุณาตรวจสอบรายการและจำนวนอุปกรณ์')
  }
  const reservations = approval ? readReservations(current.id) : []
  const approvedItems: Booking[] = []
  for (const item of current.items) {
    const id = item.equipmentId
    const count = quantities[id] ?? 0
    const limit = approval
      ? item.quantity
      : (current.pickup?.quantities[id] ?? 0) - (current.returned?.[id] ?? 0)
    if (!Number.isInteger(count) || count < 0 || count > limit)
      throw Error('จำนวนเกินยอดที่ขอหรือค้างคืน')
    if (!approval || !count) continue
    const booking = { ...item, ...current.proposedPeriod }
    const lastDay = current.proposedPeriod?.returnDay ?? current.returnDay ?? booking.day
    const reason = durationError(booking, lastDay)
    if (reason) throw Error(reason)
    for (let day = booking.day; day <= lastDay; day++) {
      const line = {
        ...booking,
        day,
        quantity: count,
        start: day === booking.day ? booking.start : '00:00',
        end: day === lastDay ? booking.end : '24:00',
      }
      approvedItems.push(line)
      const available = reservationCapacity(line, reservations)
      if (count > available) throw Error(`จำนวนว่างไม่พอ · ${id} ว่าง ${available} ชิ้น`)
    }
  }
  if (approval) {
    const quota = guestQuotaError(approvedItems, reservations)
    if (quota) throw Error(quota)
    return save({
      ...action,
      quantities: Object.fromEntries(
        current.items.map(({ equipmentId }) => [equipmentId, quantities[equipmentId] ?? 0]),
      ),
    })
  }
  save({ ...action, at: Date.now() })
}
