import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test } from 'vitest'
import { signIn } from '../features/auth/session'
import { bangkok, DEFAULT_RULES, rulesAt } from '../features/super-admin/rules'
import {
  approveClubRequest,
  approveTransfer,
  cancelNextRules,
  clearCase,
  correctLoan,
  grantSuperAdmin,
  liftSuspension,
  readSnapshot,
  rejectClubRequest,
  rejectTransfer,
  reopenClub,
  restoreEquipment,
  revokeSuperAdmin,
  saveRules,
  suspendClub,
  suspendUser,
} from '../features/super-admin/store'
import AppRoutes from '../routes/AppRoutes'
import { renderWithProviders } from './renderWithProviders'

const open = (path: string) => renderWithProviders(<AppRoutes />, `/super-admin/${path}`)
const today = bangkok('2026-12-21T00:00')
const newYear = bangkok('2027-01-01T00:00')
const stricter = { ...DEFAULT_RULES, lateUpTo24h: 0.4 }

beforeEach(() => {
  sessionStorage.clear()
  signIn('SUPER_ADMIN', '')
})

// ---------- Central rules ----------

test('new rules wait for their start day, and can be cancelled before it', async () => {
  const user = userEvent.setup()
  open('rules')
  const save = await screen.findByRole('button', { name: 'บันทึกกติกา' })
  expect(save).toBeDisabled()
  await user.click(screen.getByRole('button', { name: 'เพิ่ม ยืมได้สูงสุดต่อคน' }))
  await user.click(screen.getByRole('switch', { name: 'คนนอกชมรมยืมได้' }))
  expect(screen.getAllByText('แก้แล้ว')).toHaveLength(2)

  const date = screen.getByLabelText('เริ่มใช้')
  fireEvent.change(date, { target: { value: '' } })
  expect(save).toBeDisabled()
  fireEvent.change(date, { target: { value: '2026-12-20' } })
  expect(screen.getByRole('alert')).toHaveTextContent('ต้องเป็นวันนี้หรือหลังจากนี้')
  expect(save).toBeDisabled()
  fireEvent.change(date, { target: { value: '2027-01-01' } })

  await user.click(save)
  const box = screen.getByRole('dialog', { name: 'บันทึกกติกาใหม่?' })
  expect(within(box).getByText('3 → 4')).toBeVisible()
  expect(within(box).getByText('เปิด → ปิด')).toBeVisible()
  expect(within(box).getByText('1 ม.ค. 2570')).toBeVisible()
  await user.click(within(box).getByRole('button', { name: 'บันทึก' }))
  expect(await screen.findByText('ตั้งกติกาใหม่แล้ว เริ่ม 1 ม.ค. 2570')).toBeVisible()
  expect(await screen.findByText('กติกาใหม่เริ่มใช้ 1 ม.ค. 2570')).toBeVisible()

  // Nothing changes before that day.
  expect(readSnapshot()).toMatchObject({
    rules: DEFAULT_RULES,
    nextRules: { from: newYear, values: { maxItems: 4, guestAllowed: false } },
  })
  expect(screen.getByRole('status', { name: 'ยืมได้สูงสุดต่อคน' })).toHaveTextContent('3 ชิ้น')

  await user.click(screen.getByRole('button', { name: 'ยกเลิก' }))
  await user.click(screen.getByRole('button', { name: 'ยกเลิกกติกาใหม่' }))
  expect(await screen.findByText('ยกเลิกแล้ว ใช้กติกาเดิมต่อ')).toBeVisible()
  await waitFor(() => expect(readSnapshot().nextRules).toBeNull())
})

test('values stop at their limits, and edits can be undone', async () => {
  const user = userEvent.setup()
  open('rules')
  const less = await screen.findByRole('button', { name: 'ลด ช้าไม่เกิน 1 ชม.' })
  await user.click(less)
  expect(less).toBeDisabled()
  await user.click(screen.getByRole('button', { name: 'ยกเลิกที่แก้' }))
  expect(less).toBeEnabled()
  expect(screen.getByRole('button', { name: 'บันทึกกติกา' })).toBeDisabled()
})

test('rules that start today do not touch returns from before today', () => {
  saveRules({ values: stricter, from: today })
  expect(readSnapshot().rules).toEqual(stricter)
  expect(rulesAt(readSnapshot(), today - 1)).toEqual(DEFAULT_RULES)
  expect(rulesAt(readSnapshot(), today)).toEqual(stricter)

  correctLoan({
    id: 'TX-SM-019',
    status: 'returned',
    returnedAt: bangkok('2026-12-18T17:30'),
    reason: 'Staff ลืมกดรับคืน',
  })
  expect(readSnapshot().users.find((user) => user.id === 'u09')?.score).toBe(4.3)
})

test('waiting rules count from their first moment', () => {
  saveRules({ values: stricter, from: newYear })
  expect(rulesAt(readSnapshot(), newYear - 1)).toEqual(DEFAULT_RULES)
  expect(rulesAt(readSnapshot(), newYear)).toEqual(stricter)
})

test('the store refuses a past or unreadable day, and rules without a change', () => {
  expect(() => saveRules({ values: stricter, from: today - 1 })).toThrow('วันเริ่มใช้')
  expect(() => saveRules({ values: stricter, from: Number.NaN })).toThrow('วันเริ่มใช้')
  expect(() => saveRules({ values: DEFAULT_RULES, from: newYear })).toThrow('ยังไม่ได้เปลี่ยนอะไร')
  expect(() => cancelNextRules()).toThrow('ไม่มีกติกาที่ตั้งไว้')
})

test('data saved before the rules had a history still opens', async () => {
  const old: Record<string, unknown> = { ...readSnapshot() }
  delete old.pastRules
  delete old.nextRules
  sessionStorage.setItem('eqmate-super-admin', JSON.stringify(old))
  open('rules')
  expect(await screen.findByRole('button', { name: 'บันทึกกติกา' })).toBeVisible()
  expect(readSnapshot().pastRules).toEqual([])
})

// ---------- Audit log ----------

test('the audit log can be searched and filtered', async () => {
  const user = userEvent.setup()
  open('audit')
  expect(await screen.findByText('1–8 จาก 8')).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'เคส' }))
  expect(await screen.findByText('1–3 จาก 3')).toBeVisible()
  await user.type(screen.getByRole('searchbox', { name: 'ค้นหาชื่อหรือรายการ' }), 'cs-014')
  expect(await screen.findByText('1–1 จาก 1')).toBeVisible()
  // Its rows have nothing to open.
  expect(within(screen.getByRole('table')).queryByRole('link')).toBeNull()
})

test('the link in the result message shows the new entry on top of the log', async () => {
  const user = userEvent.setup()
  open('clubs?open=CL-10')
  await user.click(await screen.findByRole('button', { name: 'เปิดใช้อีกครั้ง' }))
  await user.click(
    within(screen.getAllByRole('dialog').at(-1)!).getByRole('button', { name: /^เปิดใช้/ }),
  )
  await user.click(await screen.findByRole('button', { name: 'ดูประวัติ' }))
  const table = await screen.findByRole('table', { name: 'ประวัติการทำงาน' })
  const newest = within(table).getAllByRole('row')[1]
  expect(newest).toHaveTextContent('21 ธ.ค. · 10:00')
  expect(newest).toHaveTextContent('พี่บี')
  expect(newest).toHaveTextContent('เปิดใช้ชมรม')
  expect(newest).toHaveTextContent('ชมรมแบดมินตัน')
})

const suspend = () => suspendUser({ id: 'CS-014', days: 7, reason: 'รูปซ้ำ' })
const waitingId = (list: 'clubRequests' | 'transfers') =>
  readSnapshot()[list].find((entry) => entry.status === 'waiting')!.id

// One line for every change that a Super Admin can make: [action, type, change, needed before].
test.each<[string, string, () => void, (() => void)?]>([
  ['อนุมัติเปิดชมรม', 'ชมรม', () => approveClubRequest(waitingId('clubRequests'))],
  [
    'ไม่อนุมัติเปิดชมรม',
    'ชมรม',
    () => rejectClubRequest({ id: waitingId('clubRequests'), reason: 'ชื่อซ้ำ' }),
  ],
  ['อนุมัติโอนประธาน', 'โอนประธาน', () => approveTransfer(waitingId('transfers'))],
  [
    'ไม่อนุมัติโอนประธาน',
    'โอนประธาน',
    () => rejectTransfer({ id: waitingId('transfers'), reason: 'เอกสารไม่ครบ' }),
  ],
  ['ปิดเคส ไม่ผิด', 'เคส', () => clearCase({ id: 'CS-014', reason: 'หลักฐานไม่พอ' })],
  ['ระงับสิทธิ์ 7 วัน', 'เคส', suspend],
  ['ปลดระงับสิทธิ์', 'เคส', () => liftSuspension({ id: 'CS-014', reason: 'ตรวจใหม่' }), suspend],
  ['ระงับชมรม', 'ชมรม', () => suspendClub({ id: 'CL-02', reason: 'ไม่มีกิจกรรม' })],
  ['เปิดใช้ชมรม', 'ชมรม', () => reopenClub('CL-10')],
  [
    'แก้สถานะเป็นยกเลิก',
    'ยืม–คืน',
    () => correctLoan({ id: 'TX-SM-019', status: 'cancelled', returnedAt: null, reason: 'ผิด' }),
  ],
  ['ให้สิทธิ์ Super Admin', 'สิทธิ์', () => grantSuperAdmin('u12')],
  ['ถอนสิทธิ์ Super Admin', 'สิทธิ์', () => revokeSuperAdmin('u12'), () => grantSuperAdmin('u12')],
  ['กู้คืนอุปกรณ์', 'อุปกรณ์', () => restoreEquipment('EQ-TNT-009')],
  ['แก้กติกากลาง', 'กติกา', () => saveRules({ values: stricter, from: newYear })],
  ['ยกเลิกกติกาที่ตั้งไว้', 'กติกา', cancelNextRules, () => saveRules({ values: stricter, from: newYear })],
])('"%s" adds one entry to the audit log', (action, type, run, prepare) => {
  prepare?.()
  const before = readSnapshot().audit
  run()
  const [entry, ...rest] = readSnapshot().audit
  expect(rest).toEqual(before)
  expect(entry).toMatchObject({ who: 'พี่บี', action, type, at: bangkok('2026-12-21T10:00') })
  expect(entry.target).not.toBe('')
})

// ---------- Manual ----------

test('the manual opens one topic at a time for each role', async () => {
  const user = userEvent.setup()
  open('manual')
  const first = await screen.findByRole('button', { name: 'ยืมอุปกรณ์' })
  expect(first).toHaveAttribute('aria-expanded', 'true')
  await user.click(screen.getByRole('button', { name: 'คืนอุปกรณ์' }))
  expect(await screen.findByText(/^วางที่จุดคืน/)).toBeVisible()
  expect(first).toHaveAttribute('aria-expanded', 'false')
  await user.click(screen.getByRole('button', { name: 'คืนอุปกรณ์' }))
  await waitFor(() => expect(screen.queryByRole('button', { expanded: true })).toBeNull())

  await user.click(screen.getByRole('button', { name: 'Staff' }))
  expect(await screen.findByRole('button', { name: 'อนุมัติคำขอ' })).toHaveAttribute(
    'aria-expanded',
    'true',
  )
})
