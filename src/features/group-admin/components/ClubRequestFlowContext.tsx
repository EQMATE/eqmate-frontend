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
  step?: number
  children: ReactNode
  footer?: ReactNode
}

export function ClubRequestPageFrame({ title, step, children, footer }: ClubRequestPageFrameProps) {
  const { back } = useClubRequestFlow()

  return (
    <div className="mx-auto min-h-[calc(100dvh-5rem)] max-w-md">
      <div className="px-1 pb-28">
        <ClubRequestHeader title={title} step={step} onBack={() => back('/group-admin/dashboard')} />
        {children}
      </div>
      {footer && <div className="fixed inset-x-0 bottom-0 z-30 border-t border-indigo-100 bg-white/95 px-4 pt-3 backdrop-blur" style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 12px)' }}><div className="mx-auto max-w-md">{footer}</div></div>}
    </div>
  )
}
