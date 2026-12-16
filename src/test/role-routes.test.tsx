import { screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { signIn, signOut } from '../features/auth/session'
import AppRoutes from '../routes/AppRoutes'
import { renderWithProviders } from './renderWithProviders'

afterEach(signOut)

test('anonymous staff links lead to the mock login', async () => {
  renderWithProviders(<AppRoutes />, '/staff/requests')
  expect(await screen.findByLabelText('บัญชีทดสอบ')).toBeVisible()
})

test('staff from a different club only see their own queue', async () => {
  signIn('STAFF', 'ชมรมดนตรี')
  renderWithProviders(<AppRoutes />, '/staff/stock')
  expect(await screen.findByText(/TX-MU-001 · รออนุมัติ/)).toBeVisible()
  expect(screen.queryByText(/TX-PH-003/)).toBeNull()
  expect(screen.queryByText(/เปิดแดชบอร์ด/)).toBeNull()
})

test('photography staff can open the existing dashboard from the shared queue', async () => {
  signIn('STAFF', 'ชมรมถ่ายภาพ')
  renderWithProviders(<AppRoutes />, '/staff')
  expect(await screen.findByText(/เปิดแดชบอร์ด/)).toHaveAttribute('href', '/staff/dashboard')
})
