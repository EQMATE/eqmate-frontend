import type { ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import Icon from '../ui/Icon'

type BackHeaderProps = {
  title: string
  /** Parent route used when there is no in-app history (deep link / refresh). */
  fallback: string
  subtitle?: ReactNode
  /** Control on the right of the title row, e.g. the "แก้ไข" pill (`1:5663`). */
  action?: ReactNode
  /** Replaces the default history behaviour (forms that confirm before leaving). */
  onBack?: () => void
}

/**
 * "ย้อนกลับ" link + page title (`1:5427`/`1:5431`, `1:2331`/`1:2335`). Back uses browser history and
 * falls back to the parent route on the first in-app entry (implementation-plan §6).
 * Same `page-box` as the page content, so both share one left edge on wider screens.
 */
export default function BackHeader({ title, fallback, subtitle, action, onBack }: BackHeaderProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const goBack = () => {
    // React Router gives the first history entry of the session the key "default". Replacing that entry
    // (a tab in the URL) gives it a new key, but its index in the session stays 0.
    const firstEntry = location.key === 'default' || window.history.state?.idx === 0
    if (firstEntry) navigate(fallback, { replace: true })
    else navigate(-1)
  }

  return (
    <header className="page-box pt-[calc(env(safe-area-inset-top)+26px)]">
      <button
        type="button"
        data-leave="back"
        onClick={onBack ?? goBack}
        className="hit-area flex h-[23px] items-center rounded-sm text-[11px] leading-none text-brand-primary focus-visible:outline-2 focus-visible:outline-brand-primary"
      >
        <span aria-hidden="true" className="relative h-[23px] w-[19px] shrink-0">
          <Icon name="backChevron" className="absolute top-0 left-0 h-[23px] w-[15px]" />
          <span className="absolute top-[11.5px] left-[5px] h-px w-[14px] rounded-full bg-current" />
        </span>
        <span className="ml-[3px]">ย้อนกลับ</span>
      </button>
      <div className="-mt-[7px] flex items-center justify-between gap-0.5">
        <h1 className="min-w-0 text-page-title leading-[37px] text-text-primary">{title}</h1>
        {action}
      </div>
      {subtitle && <p className="text-[13px] leading-4 font-medium text-text-muted">{subtitle}</p>}
    </header>
  )
}
