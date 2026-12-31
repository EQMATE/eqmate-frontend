import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test } from 'vitest'
import { signIn, type Account } from '../features/auth/session'
import { NAV_GROUPS, pathOf } from '../features/super-admin/navigation'
import AppRoutes from '../routes/AppRoutes'
import { renderWithProviders } from './renderWithProviders'

const pages = NAV_GROUPS.flatMap((group) => group.items).map((item) => ({
  title: item.title,
  path: pathOf(item.path),
}))

beforeEach(() => sessionStorage.clear())

test('there are 12 Super Admin pages', () => {
  expect(pages).toHaveLength(12)
})

test.each(pages)('$path asks an anonymous visitor to sign in', async ({ path }) => {
  renderWithProviders(<AppRoutes />, path)
  expect(await screen.findByRole('button', { name: 'เข้าสู่ระบบด้วย CMU Account' })).toBeVisible()
  expect(screen.queryByRole('navigation', { name: 'เมนูหลัก' })).toBeNull()
})

test.each<[Account, string, RegExp]>([
  ['MEMBER', '', /สวัสดี|EQMATE|ค้นหา/],
  ['STAFF', 'ชมรมดนตรี', /ยังไม่มีแดชบอร์ดสำหรับชมรมนี้/],
  ['GROUP_ADMIN', 'ชมรมดนตรี', /ผู้ดูแลชมรม · Group Admin/],
])('%s cannot open any Super Admin page', async (role, club, ownPage) => {
  for (const { path } of pages) {
    signIn(role, club)
    const view = renderWithProviders(<AppRoutes />, path)
    expect((await screen.findAllByText(ownPage)).length).toBeGreaterThan(0)
    expect(screen.queryByRole('button', { name: /พี่บี/ })).toBeNull()
    view.unmount()
  }
})

test.each(pages)('Super Admin opens $path with its own title', async ({ path, title }) => {
  signIn('SUPER_ADMIN', '')
  renderWithProviders(<AppRoutes />, path)
  expect(await screen.findByRole('heading', { level: 1, name: title })).toBeVisible()
  const menu = screen.getByRole('navigation', { name: 'เมนูหลัก' })
  expect(within(menu).getByRole('link', { current: 'page' })).toHaveTextContent(title)
})

test('the overview counts a request that a Member really sent', async () => {
  sessionStorage.setItem(
    'eqmate-club-activation:ชมรมทดสอบ',
    JSON.stringify({ name: 'ชมรมทดสอบ', description: 'ทดสอบ', status: 'pending' }),
  )
  signIn('SUPER_ADMIN', '')
  renderWithProviders(<AppRoutes />, '/super-admin')
  const main = await screen.findByRole('main')
  expect(await within(main).findByRole('link', { name: /คำขอเปิดชมรม\s*4/ })).toBeVisible()
  expect(within(main).getByText('270')).toBeVisible()
})

test('search finds loans, notifications can be read, and signing out closes the pages', async () => {
  const user = userEvent.setup()
  signIn('SUPER_ADMIN', '')
  renderWithProviders(<AppRoutes />, '/super-admin')

  await user.type(await screen.findByRole('searchbox', { name: 'ค้นหาทั้งระบบ' }), 'tx-sm-019')
  expect(await screen.findByRole('link', { name: /TX-SM-019/ })).toHaveAttribute(
    'href',
    '/super-admin/loans?open=TX-SM-019',
  )

  await user.click(await screen.findByRole('button', { name: 'การแจ้งเตือน ยังไม่อ่าน 4' }))
  await user.click(screen.getByRole('button', { name: 'อ่านทั้งหมด' }))
  expect(await screen.findByRole('button', { name: 'การแจ้งเตือน' })).toBeVisible()

  await user.click(screen.getByRole('button', { name: /พี่บี/ }))
  await user.click(screen.getByRole('link', { name: 'ออกจากระบบ' }))
  expect(await screen.findByRole('button', { name: 'เข้าสู่ระบบด้วย CMU Account' })).toBeVisible()
  await waitFor(() => expect(sessionStorage.getItem('eqmate-role')).toBeNull())
})

test('resetting the sample data asks first and Escape cancels it', async () => {
  const user = userEvent.setup()
  signIn('SUPER_ADMIN', '')
  renderWithProviders(<AppRoutes />, '/super-admin')
  await user.click(await screen.findByRole('button', { name: 'การแจ้งเตือน ยังไม่อ่าน 4' }))
  await user.click(screen.getByRole('button', { name: 'อ่านทั้งหมด' }))
  await screen.findByRole('button', { name: 'การแจ้งเตือน' })

  const openReset = async () => {
    await user.click(screen.getByRole('button', { name: /พี่บี/ }))
    await user.click(screen.getByRole('button', { name: 'เริ่มข้อมูลตัวอย่างใหม่' }))
  }
  await openReset()
  await user.keyboard('{Escape}')
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(screen.getByRole('button', { name: 'การแจ้งเตือน' })).toBeVisible()

  await openReset()
  await user.click(screen.getByRole('button', { name: 'เริ่มใหม่' }))
  expect(await screen.findByRole('button', { name: 'การแจ้งเตือน ยังไม่อ่าน 4' })).toBeVisible()
})
