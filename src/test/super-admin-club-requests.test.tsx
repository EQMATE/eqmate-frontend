import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test } from 'vitest'
import { clubOptions, signIn } from '../features/auth/session'
import {
  approveClubRequest,
  readSnapshot,
  rejectClubRequest,
  resetDemo,
} from '../features/super-admin/store'
import AppRoutes from '../routes/AppRoutes'
import { renderWithProviders } from './renderWithProviders'

const name = 'ชมรมทดสอบ'
const key = `eqmate-club-activation:${name}`
const newRole = { role: 'Group Admin', club: name }

const club = () => readSnapshot().clubs.find((entry) => entry.name === name)
const admins = () =>
  readSnapshot()
    .users.filter((user) => user.roles.some((role) => role.club === name))
    .map((user) => user.id)

beforeEach(() => sessionStorage.clear())

test('the Member who sends a club request becomes its Group Admin on approval', async () => {
  const user = userEvent.setup()
  signIn('MEMBER', '')
  const member = renderWithProviders(<AppRoutes />, '/member/clubs/new')
  await user.type(await screen.findByLabelText('ชื่อคลับ / องค์กร'), name)
  await user.type(screen.getByLabelText('คำอธิบายคลับ'), 'ทดสอบ')
  await user.click(screen.getByRole('button', { name: /ขั้นตอนถัดไป/ }))
  await user.click(screen.getByRole('button', { name: 'เสร็จสิ้น' }))
  expect(await screen.findByText('คำขอกำลังรอการอนุมัติ')).toBeVisible()
  expect(JSON.parse(sessionStorage.getItem(key)!)).toMatchObject({ userId: 'u15' })
  expect(clubOptions('GROUP_ADMIN')).not.toContain(name)
  expect(admins()).toEqual([])
  member.unmount()

  signIn('SUPER_ADMIN', '')
  renderWithProviders(<AppRoutes />, '/super-admin/club-requests')
  expect(await screen.findByRole('heading', { level: 2, name })).toBeVisible()
  expect(screen.getByRole('button', { name: 'โทรหา สมชาย ใจดี' })).toBeVisible()
  // The Member form does not ask for a document.
  expect(screen.queryByText('เปิดดู')).toBeNull()

  await user.click(screen.getByRole('button', { name: 'อนุมัติ' }))
  const dialog = screen.getByRole('dialog', { name: `อนุมัติ${name}?` })
  expect(within(dialog).getByText('สมชาย ใจดี')).toBeVisible()
  expect(admins()).toEqual([])
  await user.click(within(dialog).getByRole('button', { name: 'อนุมัติ' }))
  expect(await screen.findByText(`เปิด${name}แล้ว`)).toBeVisible()
  expect(await screen.findByRole('link', { name: /^รอพิจารณา\s*3$/ })).toBeVisible()

  expect(clubOptions('GROUP_ADMIN')).toContain(name)
  expect(club()).toMatchObject({ adminId: 'u15', active: true })
  expect(admins()).toEqual(['u15'])
  expect(readSnapshot().users.find((entry) => entry.id === 'u15')?.roles).toEqual([
    { role: 'Member', club: 'ชมรมถ่ายภาพ' },
    newRole,
  ])
  expect(readSnapshot().audit[0]).toMatchObject({ action: 'อนุมัติเปิดชมรม', target: name })
})

test('approving twice adds one club, and a reset keeps the approved club and its admin', () => {
  sessionStorage.setItem(
    key,
    JSON.stringify({ userId: 'u15', name, description: 'ทดสอบ', status: 'pending' }),
  )
  approveClubRequest(key)
  expect(() => approveClubRequest(key)).toThrow('พิจารณาไปแล้ว')
  expect(readSnapshot().clubs.filter((entry) => entry.name === name)).toHaveLength(1)
  resetDemo()
  expect(club()?.adminId).toBe('u15')
  expect(admins()).toEqual(['u15'])
})

test('a request saved before the sender was recorded gives nobody a role', () => {
  sessionStorage.setItem(key, JSON.stringify({ name, description: 'ทดสอบ', status: 'pending' }))
  approveClubRequest(key)
  expect(club()?.adminId).toBeNull()
  expect(admins()).toEqual([])
  expect(clubOptions('GROUP_ADMIN')).toContain(name)
})

test('a request cannot be refused without a reason, and the reason is saved for the Member', async () => {
  const user = userEvent.setup()
  sessionStorage.setItem(
    key,
    JSON.stringify({ userId: 'u15', name, description: 'ทดสอบ', status: 'pending' }),
  )
  signIn('SUPER_ADMIN', '')
  renderWithProviders(<AppRoutes />, '/super-admin/club-requests')
  await screen.findByRole('heading', { level: 2, name })
  await user.click(screen.getByRole('button', { name: 'ไม่อนุมัติ' }))
  const send = screen.getByRole('button', { name: 'ส่งผลให้ผู้ขอ' })
  expect(send).toBeDisabled()
  await user.click(screen.getByRole('button', { name: 'อื่น ๆ' }))
  expect(send).toBeDisabled()
  await user.type(screen.getByRole('textbox', { name: /รายละเอียด/ }), '   ')
  expect(send).toBeDisabled()
  await user.type(screen.getByRole('textbox', { name: /รายละเอียด/ }), 'ยังไม่มีที่ปรึกษา')
  await user.click(send)
  expect(await screen.findByText('ส่งผลให้ผู้ขอแล้ว')).toBeVisible()

  expect(JSON.parse(sessionStorage.getItem(key)!)).toMatchObject({
    status: 'rejected',
    reason: 'ยังไม่มีที่ปรึกษา',
  })
  expect(clubOptions('GROUP_ADMIN')).not.toContain(name)
  expect(club()).toBeUndefined()
  expect(readSnapshot().audit[0]).toMatchObject({ action: 'ไม่อนุมัติเปิดชมรม' })
  // It no longer counts as waiting.
  expect(await screen.findByRole('link', { name: /^รอพิจารณา\s*3$/ })).toBeVisible()
})

test('the store refuses an empty reason and a second club with the same name', () => {
  expect(() => rejectClubRequest({ id: 'CR-0142', reason: ' ' })).toThrow('กรุณาระบุเหตุผล')
  sessionStorage.setItem(
    'eqmate-club-activation:ชมรมบอร์ดเกม',
    JSON.stringify({ name: 'ชมรมบอร์ดเกม', description: 'ทดสอบ', status: 'pending' }),
  )
  approveClubRequest('CR-0142')
  expect(() => approveClubRequest('eqmate-club-activation:ชมรมบอร์ดเกม')).toThrow('มีชมรมชื่อนี้แล้ว')
  expect(readSnapshot().memberRequests[0].approved).toBe(false)
})
