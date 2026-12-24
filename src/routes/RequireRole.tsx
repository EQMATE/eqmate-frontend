import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { currentRole, currentClub, clubOptions } from '../features/auth/session'
import type { Account } from '../features/auth/session'
import { ROLE } from '../types/auth'

export default function RequireRole({ role, club }: { role: Account; club?: string }) {
  const location = useLocation()
  const active = currentRole()
  const options = active && clubOptions(active)
  if (!active || (options?.length && !options.includes(currentClub()))) {
    return (
      <Navigate
        to="/member/login"
        replace
        state={{ from: location.pathname + location.search + location.hash }}
      />
    )
  }
  if (active !== role || (club && currentClub() !== club))
    return <Navigate to={ROLE[active]} replace />
  return <Outlet />
}
