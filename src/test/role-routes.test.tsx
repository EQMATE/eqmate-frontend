import { screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { signIn, signOut } from '../features/auth/session'
import AppRoutes from '../routes/AppRoutes'
import { renderWithProviders } from './renderWithProviders'

afterEach(signOut)

test('anonymous staff links lead to the mock login', async () => {
  renderWithProviders(<AppRoutes />, '/staff/requests')
  expect(await screen.findByRole('button', { name: 'เข้าสู่ระบบด้วย CMU Account' })).toBeVisible()
})

test('staff from a different club cannot open the photography dashboard', async () => {
  signIn('STAFF', 'ชมรมดนตรี')
  renderWithProviders(<AppRoutes />, '/staff/stock')
  expect(await screen.findByText('ยังไม่มีแดชบอร์ดสำหรับชมรมนี้')).toBeVisible()
  expect(screen.queryByText(/TX-PH-003/)).toBeNull()
  expect(screen.queryByText(/เปิดแดชบอร์ด/)).toBeNull()
})

test('photography staff reach the dashboard from an old queue link', async () => {
  signIn('STAFF', 'ชมรมถ่ายภาพ')
  renderWithProviders(<AppRoutes />, '/staff/queue')
  expect(await screen.findByRole('link', { name: 'โหมดคลัง' })).toBeVisible()
})
