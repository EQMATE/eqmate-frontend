import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { createServer } from 'vite'

Object.defineProperty(globalThis, 'sessionStorage', { value: { getItem: () => null }, configurable: true })
const vite = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false } })
after(() => vite.close())
const load = name => vite.ssrLoadModule('/src/features/borrowing/' + name + '.ts')
const { canChangeRequest } = await load('tracking')
const { reservationCapacity, durationError, guestQuotaError } = await load('booking-policy')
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

test('guest limits include existing approvals in the same club on the same day', () => {
  const music = { ...booking, equipmentId: 'EQ-AUD-122' }
  const lens = { ...booking, equipmentId: 'EQ-LEN-205', returnDay: 28, quantity: 2 }
  assert.match(guestQuotaError([music], [lens]), /เกินโควตา/)
  assert.equal(guestQuotaError([{ ...music, day: 29 }], [lens]), undefined)
  assert.match(durationError(music, 29), /ภายในวันเดียวกัน/)
  assert.equal(durationError(music, 28), undefined)
})

test('guarantor must supply a CMU email', () => {
  assert.equal(validGuarantor('sponsor@cmu.ac.th'), true)
  for (const email of ['', 'x@cmu.ac.th.invalid', 'x@@cmu.ac.th', 'x@example.org']) {
    assert.equal(validGuarantor(email), false)
  }
})
