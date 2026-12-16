import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { currentRole, currentClub, clubOptions } from '../features/auth/session'
import type { Account } from '../features/auth/session'
import { ROLE } from '../styles/auth'

export default function RequireRole({ role }: { role: Account }) {
  const location = useLocation()
  const active = currentRole()
  const options = active && clubOptions(active)
  if (!active || (options?.length && !options.includes(currentClub()))) {
    return <Navigate to="/member/login" replace state={{ from: location.pathname + location.search + location.hash }} />
  }
  if (active !== role) return <Navigate to={ROLE[active]} replace />
  return <Outlet />
}
