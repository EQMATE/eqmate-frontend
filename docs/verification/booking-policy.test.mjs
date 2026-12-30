import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { createServer } from 'vite'

const storage = new Map()
Object.defineProperty(globalThis, 'sessionStorage', {
  value: { getItem: (key) => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value) },
  configurable: true,
})
const vite = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false } })
after(() => vite.close())
const load = name => vite.ssrLoadModule('/src/features/borrowing/' + name + '.ts')
const { canChangeRequest, getTrackedRequest } = await load('tracking')
const { reservationCapacity, durationError, currentBookingLimit } = await load('booking-policy')
const { validGuarantor } = await load('guest-policy')
const booking = { equipmentId: 'EQ-CAM-442', quantity: 1, day: 28, start: '09:00', end: '15:00' }
const request = { status: 'รออนุมัติ', items: [booking] }

test('Bangkok cutoff includes exactly 24 hours and excludes later changes', () => {
  const cutoff = Date.parse('2026-11-27T09:00:00+07:00')
  assert.equal(canChangeRequest(request, cutoff), true)
  assert.equal(canChangeRequest(request, cutoff + 1), false)
  assert.equal(canChangeRequest({ ...request, status: 'คืนแล้ว' }, cutoff), false)
})

test('only overlapping reservations reduce capacity, including overnight bookings', () => {
  const initial = reservationCapacity(booking, [])
  assert.equal(initial, 3)
  const earlier = { ...booking, day: 27, returnDay: 28, end: '09:00' }
  assert.equal(reservationCapacity(booking, [earlier]), initial)
  assert.equal(reservationCapacity(booking, [{ ...earlier, end: '10:00' }]), initial - 1)
  assert.equal(reservationCapacity(booking, [{ ...earlier, returnDay: 29, quantity: 4 }]), 0)
})

test('formerly special equipment can be requested without a guarantor and waits for the owning club', async () => {
  const { submitMockRequest } = await load('submission')
  const music = { ...booking, equipmentId: 'EQ-AUD-122', quantity: 2 }
  const lens = { ...booking, equipmentId: 'EQ-LEN-205' }
  const previousLens = { ...lens, returnDay: lens.day }
  assert.equal(currentBookingLimit(music, undefined, false, [previousLens]), 2)
  assert.equal(currentBookingLimit(lens, undefined, false, [previousLens]), 1)
  const content = {
    items: [music, lens],
    title: 'ทดสอบยืมอุปกรณ์',
    reason: 'ใช้บันทึกเสียงและถ่ายวิดีโอสำหรับกิจกรรมแนะนำชมรมให้นักศึกษาใหม่',
  }
  assert.throws(
    () => submitMockRequest({ ...content, items: [{ ...music, quantity: 3 }, lens] }),
    /สูงสุด 2 ชิ้นต่อคำขอ/,
  )
  const { requests } = submitMockRequest(content)
  assert.equal(requests.length, 1)
  assert.equal(requests[0].club, 'ชมรมดนตรี')
  assert.equal(requests[0].guarantor, undefined)
  assert.equal(getTrackedRequest(requests[0].id).status, 'รออนุมัติ')
  assert.match(durationError(music, 29), /ภายในวันเดียวกัน/)
  assert.equal(durationError(music, 28), undefined)
})

test('guarantor must supply a CMU email', () => {
  assert.equal(validGuarantor('sponsor@cmu.ac.th'), true)
  for (const email of ['', 'x@cmu.ac.th.invalid', 'x@@cmu.ac.th', 'x@example.org']) {
    assert.equal(validGuarantor(email), false)
  }
})

test('return deadline colors and point deductions use exact time boundaries', async () => {
  const { returnDeadline } = await vite.ssrLoadModule('/src/features/returns/dropoff-display.ts')
  const dueAt = Date.parse('2026-11-25T15:00:00+07:00')
  const minute = 60_000

  for (const [offset, tone, penalty] of [
    [-120 * minute, 'accent', 0],
    [-60 * minute - 1, 'accent', 0],
    [-60 * minute, 'warning', 0],
    [-45 * minute, 'warning', 0],
    [0, 'warning', 0],
    [1, 'danger', 0],
    [15 * minute, 'danger', 0],
    [15 * minute + 1, 'danger', 0.1],
    [60 * minute, 'danger', 0.1],
    [60 * minute + 1, 'danger', 0.2],
    [24 * 60 * minute, 'danger', 0.2],
    [24 * 60 * minute + 1, 'danger', 0.5],
    [72 * 60 * minute, 'danger', 0.5],
    [72 * 60 * minute + 1, 'danger', 1],
  ]) {
    const deadline = returnDeadline(dueAt, dueAt + offset)
    assert.deepEqual([deadline.tone, deadline.penalty], [tone, penalty], `Offset: ${offset} ms`)
  }

  assert.equal(returnDeadline(dueAt, dueAt - 45 * minute).label, 'เหลือ 45 นาที')
  assert.match(returnDeadline(dueAt, dueAt + 1).note, /ยังไม่หักคะแนน/)
  assert.equal(returnDeadline(dueAt, dueAt + 135 * minute).note, 'เลยมา 2 ชม. 15 นาที · หัก 0.2 คะแนน')
})
