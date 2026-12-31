import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test } from 'vitest'
import { signIn } from '../features/auth/session'
import { bangkok, correctScore, systemTotals } from '../features/super-admin/rules'
import {
  correctLoan,
  grantSuperAdmin,
  readSnapshot,
  revokeSuperAdmin,
} from '../features/super-admin/store'
import AppRoutes from '../routes/AppRoutes'
import { renderWithProviders } from './renderWithProviders'

const userById = (id: string) => readSnapshot().users.find((user) => user.id === id)!
const loanById = (id: string) => readSnapshot().loans.find((loan) => loan.id === id)!
const open = (path: string) => renderWithProviders(<AppRoutes />, `/super-admin/${path}`)
const firstColumn = () =>
  screen.getAllByRole('rowheader').map((cell) => cell.textContent?.replace(/EQ-.*/, ''))

beforeEach(() => {
  sessionStorage.clear()
  signIn('SUPER_ADMIN', '')
})

// ---------- Table ----------

test('equipment starts with the newest, and pages, sorting and search work together', async () => {
  const user = userEvent.setup()
  open('equipment')
  expect(await screen.findByText('1–10 จาก 24')).toBeVisible()
  expect(firstColumn()[0]).toBe('Canon EOS 5D Mark IV')
  expect(screen.getByRole('button', { name: 'ก่อนหน้า' })).toBeDisabled()

  await user.click(screen.getByRole('button', { name: 'ถัดไป' }))
  await user.click(screen.getByRole('button', { name: 'ถัดไป' }))
  expect(await screen.findByText('21–24 จาก 24')).toBeVisible()
  expect(screen.getByRole('button', { name: 'ถัดไป' })).toBeDisabled()

  // Sorting goes back to the first page; a second click turns it around.
  await user.click(within(screen.getByRole('table')).getByRole('button', { name: 'ทั้งหมด' }))
  expect(await screen.findByText('1–10 จาก 24')).toBeVisible()
  await user.click(within(screen.getByRole('table')).getByRole('button', { name: 'ทั้งหมด' }))
  await waitFor(() => expect(firstColumn()[0]).toBe('เก้าอี้พับ'))
  expect(screen.getByRole('columnheader', { name: 'ทั้งหมด' })).toHaveAttribute(
    'aria-sort',
    'descending',
  )

  await user.type(screen.getByRole('searchbox', { name: 'ค้นหาชื่อหรือรหัส' }), 'eq-cam-004')
  expect(await screen.findByText('1–1 จาก 1')).toBeVisible()
  await user.type(screen.getByRole('searchbox', { name: 'ค้นหาชื่อหรือรหัส' }), 'zzz')
  await user.click(await screen.findByRole('button', { name: 'ล้างตัวกรอง' }))
  expect(await screen.findByText('1–10 จาก 24')).toBeVisible()
  expect(screen.getByRole('searchbox', { name: 'ค้นหาชื่อหรือรหัส' })).toHaveValue('')
})

test('filters and the club come from the URL and narrow the list', async () => {
  const user = userEvent.setup()
  open('loans?filter=late')
  expect(await screen.findByText('1–3 จาก 3')).toBeVisible()
  expect(screen.getByRole('button', { name: /เกินกำหนด/ })).toHaveAttribute('aria-pressed', 'true')
  await user.selectOptions(screen.getByRole('combobox', { name: 'กรองตามชมรม' }), 'สโมสรนักศึกษา')
  expect(await screen.findByText('1–1 จาก 1')).toBeVisible()
  await user.click(screen.getByRole('link', { name: 'TX-SM-019' }))
  expect(await screen.findByRole('dialog', { name: 'โต๊ะพับ ×4' })).toBeVisible()
  await user.keyboard('{Escape}')
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  expect(screen.getByText('1–1 จาก 1')).toBeVisible()
})

test('people without a score come last in both directions', async () => {
  const user = userEvent.setup()
  open('users?page=2')
  await screen.findByRole('table', { name: 'ผู้ใช้' })
  for (const direction of ['ascending', 'descending']) {
    await user.click(screen.getByRole('button', { name: 'คะแนน' }))
    await waitFor(() =>
      expect(screen.getByRole('columnheader', { name: 'คะแนน' })).toHaveAttribute(
        'aria-sort',
        direction,
      ),
    )
    await user.click(screen.getByRole('button', { name: 'ถัดไป' }))
    await screen.findByText('11–20 จาก 20')
    expect(screen.getAllByRole('rowheader').at(-1)).toHaveTextContent('พี่บี')
  }
})

test('a link to something that is gone says so', async () => {
  open('equipment?open=EQ-CAM-090')
  expect(await screen.findByRole('dialog', { name: 'ไม่พบรายการนี้' })).toBeVisible()
})

// ---------- Loans ----------

test('returning the tables 1 h 30 min late takes the score from 4.5 to 4.3', async () => {
  const user = userEvent.setup()
  open('loans?open=TX-SM-019')
  await user.click(await screen.findByRole('button', { name: 'แก้สถานะ' }))
  const dialog = screen.getByRole('dialog', { name: 'แก้สถานะ' })
  const save = within(dialog).getByRole('button', { name: 'บันทึก' })
  await user.click(within(dialog).getByRole('button', { name: 'Staff ลืมกดรับคืน' }))
  expect(save).toBeDisabled()

  fireEvent.change(within(dialog).getByLabelText('วันที่คืนจริง'), {
    target: { value: '2026-12-22' },
  })
  fireEvent.change(within(dialog).getByLabelText('เวลา'), { target: { value: '17:30' } })
  expect(within(dialog).getByRole('alert')).toHaveTextContent('ไม่เกินตอนนี้')
  expect(save).toBeDisabled()

  fireEvent.change(within(dialog).getByLabelText('วันที่คืนจริง'), {
    target: { value: '2026-12-18' },
  })
  expect(within(dialog).getByText('คะแนนผู้ยืม 4.5 → 4.3')).toBeVisible()
  expect(within(dialog).getByText('−0.2')).toBeVisible()
  await user.click(save)
  expect(await screen.findByText('แก้ TX-SM-019 เป็น "คืนแล้ว" แล้ว')).toBeVisible()

  expect(userById('u09').score).toBe(4.3)
  expect(loanById('TX-SM-019')).toMatchObject({
    status: 'returned',
    returnedAt: bangkok('2026-12-18T17:30'),
    scoreDelta: -0.2,
  })
  expect(readSnapshot().audit[0]).toMatchObject({
    type: 'ยืม–คืน',
    action: 'แก้สถานะเป็นคืนแล้ว',
    target: 'TX-SM-019 · Staff ลืมกดรับคืน',
  })
  // The four tables are ready again.
  expect(systemTotals(readSnapshot())).toMatchObject({ borrowed: 41, ready: 203, total: 270 })
})

test('a second correction takes the first points back', () => {
  const base = { id: 'TX-SM-019', reason: 'บันทึกเวลาผิด' }
  const at = (time: string) => bangkok(`2026-12-18T${time}`)
  correctLoan({ ...base, status: 'returned', returnedAt: at('17:30') })
  correctLoan({ ...base, status: 'returned', returnedAt: at('16:00') })
  expect(userById('u09').score).toBe(4.6)
  correctLoan({ ...base, status: 'out', returnedAt: null })
  expect(userById('u09').score).toBe(4.5)
  expect(loanById('TX-SM-019')).toMatchObject({ status: 'out', returnedAt: null, scoreDelta: 0 })
})

test('points that the 5.0 limit cut off are not taken back later', () => {
  const first = correctScore(5, 0.1, 0)
  expect(first).toEqual({ score: 5, applied: 0 })
  expect(correctScore(first.score, -0.2, first.applied)).toEqual({ score: 4.8, applied: -0.2 })
})

test('the store refuses a correction without a reason, time or change', () => {
  const base = { id: 'TX-SM-019', reason: 'บันทึกเวลาผิด', returnedAt: null }
  expect(() => correctLoan({ ...base, status: 'cancelled', reason: ' ' })).toThrow('เหตุผล')
  expect(() => correctLoan({ ...base, status: 'returned' })).toThrow('เวลาคืนต้องอยู่หลังรับของ')
  expect(() => correctLoan({ ...base, status: 'out' })).toThrow('ยังไม่ได้เปลี่ยนอะไร')
})

// ---------- Clubs, users, archive ----------

test('suspending a club needs a reason; Escape closes only the box on top', async () => {
  const user = userEvent.setup()
  open('clubs?open=CL-02')
  await user.click(await screen.findByRole('button', { name: 'ระงับชมรม' }))
  const box = screen.getByRole('dialog', { name: 'ระงับชมรมถ่ายภาพ?' })
  expect(within(box).getByRole('button', { name: 'ระงับชมรม' })).toBeDisabled()
  await user.keyboard('{Escape}')
  expect(screen.queryByRole('dialog', { name: 'ระงับชมรมถ่ายภาพ?' })).toBeNull()
  expect(screen.getByRole('dialog', { name: 'ชมรมถ่ายภาพ' })).toBeVisible()

  await user.click(screen.getByRole('button', { name: 'ระงับชมรม' }))
  await user.click(screen.getByRole('button', { name: 'ไม่มีกิจกรรม' }))
  await user.click(
    within(screen.getByRole('dialog', { name: 'ระงับชมรมถ่ายภาพ?' })).getByRole('button', {
      name: 'ระงับชมรม',
    }),
  )
  expect(await screen.findByText('ระงับชมรมถ่ายภาพแล้ว')).toBeVisible()
  expect(await screen.findByRole('button', { name: 'เปิดใช้อีกครั้ง' })).toBeVisible()
  expect(readSnapshot().clubs.find((club) => club.id === 'CL-02')).toMatchObject({
    active: false,
    suspendedReason: 'ไม่มีกิจกรรม',
  })
})

test('Super Admin rights can be given and taken, but not from yourself', async () => {
  grantSuperAdmin('u12')
  expect(userById('u12').roles.map((entry) => entry.role)).toEqual(['Member', 'Super Admin'])
  revokeSuperAdmin('u12')
  expect(userById('u12').roles.map((entry) => entry.role)).toEqual(['Member'])
  expect(() => revokeSuperAdmin('me')).toThrow('ถอนสิทธิ์บัญชีของตัวเองไม่ได้')

  open('users?open=me')
  const drawer = await screen.findByRole('dialog', { name: 'พี่บี' })
  expect(within(drawer).queryByRole('button', { name: /Super Admin/ })).toBeNull()
})

test('restoring equipment keeps the system total at 270', async () => {
  const user = userEvent.setup()
  expect(systemTotals(readSnapshot())).toMatchObject({ total: 270, archived: 6 })
  open('archive')
  await user.click(await screen.findByRole('link', { name: /เต็นท์ 2 คน/ }))
  await user.click(await screen.findByRole('button', { name: 'กู้คืน' }))
  expect(await screen.findByText('กู้คืนเต็นท์ 2 คนแล้ว')).toBeVisible()
  expect(await screen.findByText('1–2 จาก 2')).toBeVisible()
  expect(screen.queryByRole('dialog')).toBeNull()

  const after = readSnapshot()
  expect(systemTotals(after)).toMatchObject({ total: 270, archived: 3, ready: 202 })
  expect(after.equipment.at(-1)).toEqual({
    id: 'EQ-TNT-009',
    name: 'เต็นท์ 2 คน',
    club: 'ชมรมเดินป่า',
    category: 'แคมป์',
    total: 3,
    broken: 0,
    addedAt: bangkok('2026-08-02T00:00'),
  })
})
