import { useState, type ReactNode } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import ClubRequestHeader from './ClubRequestHeader'
import { ClubRequestFlowContext, initialForm, useClubRequestFlow } from './clubRequestFlow'

export function ClubRequestFlowProvider() {
  const [form, setForm] = useState(initialForm)
  const navigate = useNavigate()
  const location = useLocation()
  const base = '/group-admin/club-request'

  const next = (path: string) => navigate(`${base}/${path}`)
  const back = (fallback: string) => {
    const previousPath: Record<string, string> = {
      [`${base}/`]: '/group-admin/dashboard',
      [base]: '/group-admin/dashboard',
      [`${base}/submit`]: `${base}/`,
      [`${base}/policy`]: `${base}/submit`,
      [`${base}/review`]: `${base}/policy`,
      [`${base}/status`]: `${base}/review`,
      [`${base}/result`]: `${base}/status`,
    }
    navigate(previousPath[location.pathname] ?? fallback)
  }

  return (
    <ClubRequestFlowContext.Provider value={{ form, setForm, next, back }}>
      <Outlet />
    </ClubRequestFlowContext.Provider>
  )
}

interface ClubRequestPageFrameProps {
  title: string
  subtitle?: string
  step?: number
  children: ReactNode
  footer?: ReactNode
}

export function ClubRequestPageFrame({
  title,
  subtitle,
  step,
  children,
  footer,
}: ClubRequestPageFrameProps) {
  const { back } = useClubRequestFlow()
  const { pathname } = useLocation()
  const showBack = ['/submit', '/policy', '/review', '/status'].some((path) =>
    pathname.endsWith(path),
  )
  return (
    <div className="mx-auto w-full max-w-md">
      <div>
        <ClubRequestHeader
          title={title}
          subtitle={subtitle}
          step={step}
          showBack={showBack}
          onBack={() => back('/group-admin/dashboard')}
        />
        {children}
        {footer && <div className="mt-6 mb-4">{footer}</div>}
      </div>
    </div>
  )
}
