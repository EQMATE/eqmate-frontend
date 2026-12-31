import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test } from 'vitest'
import { signIn } from '../features/auth/session'
import {
  bangkok,
  formatDate,
  fullReason,
  suspensionEnd,
  transferDaysLeft,
} from '../features/super-admin/rules'
import {
  approveTransfer,
  liftSuspension,
  readSnapshot,
  rejectTransfer,
  suspendUser,
} from '../features/super-admin/store'
import AppRoutes from '../routes/AppRoutes'
import { renderWithProviders } from './renderWithProviders'

const userById = (id: string) => readSnapshot().users.find((user) => user.id === id)!
const caseById = (id: string) => readSnapshot().cases.find((entry) => entry.id === id)!

beforeEach(() => {
  sessionStorage.clear()
  signIn('SUPER_ADMIN', '')
})

// ---------- Transfers ----------

test('approving a transfer warns about Staff, then swaps the two people', async () => {
  const user = userEvent.setup()
  renderWithProviders(<AppRoutes />, '/super-admin/transfers?open=TR-69012')
  await user.click(await screen.findByRole('button', { name: 'อนุมัติ' }))
  const dialog = screen.getByRole('dialog', { name: 'อนุมัติประธานชมรมถ่ายภาพ?' })
  expect(within(dialog).getByText(/ต้องแต่งตั้ง Staff ใหม่/)).toBeVisible()
  await user.click(within(dialog).getByRole('button', { name: 'อนุมัติ' }))
  expect(await screen.findByText('พชรพล ใจงาม เป็นประธานชมรมถ่ายภาพแล้ว')).toBeVisible()

  expect(userById('u02').roles).toEqual([{ role: 'Group Admin', club: 'ชมรมถ่ายภาพ' }])
  expect(userById('u01').roles).toEqual([{ role: 'Member', club: 'ชมรมถ่ายภาพ' }])
  const { clubs, audit } = readSnapshot()
  expect(clubs.find((club) => club.name === 'ชมรมถ่ายภาพ')?.adminId).toBe('u02')
  expect(audit[0]).toMatchObject({ who: 'พี่บี', action: 'อนุมัติโอนประธาน' })
  expect(() => approveTransfer('TR-69012')).toThrow('พิจารณาไปแล้ว')
})

test('a club without a president only gains the new one', () => {
  const before = readSnapshot().users
  approveTransfer('TR-69013')
  const changed = readSnapshot().users.filter(
    (user, index) => JSON.stringify(user) !== JSON.stringify(before[index]),
  )
  expect(changed.map((user) => user.id)).toEqual(['u04'])
  expect(changed[0].roles).toEqual([{ role: 'Group Admin', club: 'ชมรมดนตรี' }])
})

test('refusing a transfer needs a reason and changes no role', () => {
  expect(() => rejectTransfer({ id: 'TR-69012', reason: '' })).toThrow('กรุณาระบุเหตุผล')
  const before = readSnapshot().users
  rejectTransfer({ id: 'TR-69012', reason: 'เอกสารไม่ครบ' })
  expect(readSnapshot().users).toEqual(before)
  expect(readSnapshot().audit[0]).toMatchObject({ action: 'ไม่อนุมัติโอนประธาน' })
})

test('a transfer lasts exactly 7 days', () => {
  const transfer = { submittedAt: bangkok('2026-12-14T10:00') }
  expect(transferDaysLeft(transfer, bangkok('2026-12-21T09:59'))).toBe(1)
  expect(transferDaysLeft(transfer, bangkok('2026-12-21T10:00'))).toBe(0)
})

// ---------- Cases ----------

test('a guilty verdict needs a reason and suspends until the right day', async () => {
  const user = userEvent.setup()
  renderWithProviders(<AppRoutes />, '/super-admin/cases?open=CS-014')
  expect(await screen.findByRole('button', { name: 'เลือกผลตัดสิน' })).toBeDisabled()
  await user.click(screen.getByRole('button', { name: 'ผิด · ระงับสิทธิ์' }))
  expect(screen.getByText('ถึง 20 ม.ค. 2570')).toBeVisible()
  expect(screen.getByRole('button', { name: 'ระงับ 30 วัน' })).toBeDisabled()
  await user.type(screen.getByRole('textbox', { name: 'เหตุผล' }), '  ')
  expect(screen.getByRole('button', { name: 'ระงับ 30 วัน' })).toBeDisabled()

  await user.click(screen.getByRole('button', { name: '7 วัน' }))
  await user.type(screen.getByRole('textbox', { name: 'เหตุผล' }), 'รูปซ้ำ')
  await user.click(screen.getByRole('button', { name: 'ระงับ 7 วัน' }))
  expect(userById('u12').suspendedUntil).toBeNull()
  await user.click(screen.getByRole('button', { name: 'ยืนยันระงับ 7 วัน' }))
  expect(await screen.findByText('ระงับ กันต์ธีร์ มีสุข 7 วันแล้ว')).toBeVisible()

  const until = bangkok('2026-12-28T10:00')
  expect(userById('u12').suspendedUntil).toBe(until)
  expect(caseById('CS-014')).toMatchObject({
    status: 'suspended',
    suspendedUntil: until,
    reason: 'รูปซ้ำ',
  })
  expect(readSnapshot().audit[0]).toMatchObject({ type: 'เคส', action: 'ระงับสิทธิ์ 7 วัน' })
})

test.each([
  [7, '28 ธ.ค. 2569'],
  [30, '20 ม.ค. 2570'],
  [90, '21 มี.ค. 2570'],
])('%i days end on %s', (days, date) => {
  expect(formatDate(suspensionEnd(days))).toBe(date)
})

test('not guilty closes the case and suspends nobody', async () => {
  const user = userEvent.setup()
  renderWithProviders(<AppRoutes />, '/super-admin/cases?open=CS-013')
  await user.click(await screen.findByRole('button', { name: 'ไม่ผิด' }))
  expect(screen.getByRole('button', { name: 'ปิดเคส ไม่ผิด' })).toBeDisabled()
  await user.type(screen.getByRole('textbox', { name: 'เหตุผล' }), 'ผ้าใบเก่า')
  await user.click(screen.getByRole('button', { name: 'ปิดเคส ไม่ผิด' }))
  await user.click(screen.getByRole('button', { name: 'ยืนยันปิดเคส' }))
  expect(await screen.findByText('ปิดเคส CS-013 แล้ว')).toBeVisible()
  expect(caseById('CS-013').status).toBe('cleared')
  expect(userById('u13').suspendedUntil).toBeNull()
  expect(readSnapshot().audit[0]).toMatchObject({ action: 'ปิดเคส ไม่ผิด' })
})

test('lifting a suspension early keeps the verdict reason and needs its own', () => {
  expect(() => liftSuspension({ id: 'CS-011', reason: '' })).toThrow('กรุณาระบุเหตุผล')
  liftSuspension({ id: 'CS-011', reason: 'ชดใช้แล้ว' })
  expect(caseById('CS-011')).toMatchObject({
    status: 'lifted',
    reason: 'ใช้รูปของคนอื่นเป็นหลักฐานคืนของ',
    liftReason: 'ชดใช้แล้ว',
  })
  expect(userById('u14').suspendedUntil).toBeNull()
  expect(readSnapshot().audit[0]).toMatchObject({ action: 'ปลดระงับสิทธิ์' })
})

test('the store refuses a verdict without a reason', () => {
  expect(() => suspendUser({ id: 'CS-014', days: 7, reason: ' ' })).toThrow('กรุณาระบุเหตุผล')
  expect(caseById('CS-014').status).toBe('waiting')
})

test('"อื่น ๆ" alone is not a reason', () => {
  expect(fullReason('อื่น ๆ', ' ')).toBe('')
  expect(fullReason('', 'มีแต่รายละเอียด')).toBe('')
  expect(fullReason('เอกสารไม่ครบ', 'ขาดหน้า 2')).toBe('เอกสารไม่ครบ · ขาดหน้า 2')
})
