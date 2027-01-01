import { useState, type ReactNode } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import ClubRequestHeader from './ClubRequestHeader'
import { ClubRequestFlowContext, initialForm, useClubRequestFlow } from './clubRequestFlow'

export function ClubRequestFlowProvider() {
  const [form, setForm] = useState(initialForm)
  const navigate = useNavigate()
  const location = useLocation()
  const base = '/group-admin/club-request'

  const routeMap: Record<string, string> = {
    submit: 'step-1',
    policy: 'step-2',
    review: 'step-3',
    status: 'status',
    result: 'result',
  }
  const next = (path: string) => navigate(`${base}/${routeMap[path] ?? path}`)
  const back = (fallback: string) => {
    const previousPath: Record<string, string> = {
      [`${base}/`]: '/group-admin',
      [base]: '/group-admin',
      [`${base}/submit`]: `${base}/`,
      [`${base}/policy`]: `${base}/step-1`,
      [`${base}/review`]: `${base}/step-2`,
      [`${base}/step-1`]: `${base}/`,
      [`${base}/step-2`]: `${base}/step-1`,
      [`${base}/step-3`]: `${base}/step-2`,
      [`${base}/status`]: '/group-admin',
      [`${base}/result`]: '/group-admin',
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

export function ClubRequestPageFrame({ title, subtitle, step, children, footer }: ClubRequestPageFrameProps) {
  const { back } = useClubRequestFlow()
  const { pathname } = useLocation()
  const showBack = ['/submit', '/policy', '/review', '/status', '/result', '/step-1', '/step-2', '/step-3'].some((path) => pathname.endsWith(path))
  return (
    <div className="mx-auto w-full max-w-md">
      <div>
        <ClubRequestHeader title={title} subtitle={subtitle} step={step} showBack={showBack} onBack={() => back('/group-admin')} />
        {children}
        {footer && <div className="mt-6 mb-4">{footer}</div>}
      </div>
    </div>
  )
}
