import type { ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import Icon from '../ui/Icon'

type BackHeaderProps = {
  title: string
  /** Parent route used when there is no in-app history (deep link / refresh). */
  fallback: string
  subtitle?: ReactNode
}

/**
 * "ย้อนกลับ" link + page title (`1:5427`/`1:5431`, `1:2331`/`1:2335`). Back uses browser history and
 * falls back to the parent route on the first in-app entry (implementation-plan §6).
 * Same centred 390 px box as the page content, so both share one left edge on wider screens.
 */
export default function BackHeader({ title, fallback, subtitle }: BackHeaderProps) {
  const navigate = useNavigate()
  const location = useLocation()
  // React Router gives the first history entry of the session the key "default".
  const hasHistory = location.key !== 'default'

  return (
    <header className="mx-auto w-full max-w-[390px] px-[25px] pt-[calc(env(safe-area-inset-top)+26px)]">
      <button
        type="button"
        onClick={() => (hasHistory ? navigate(-1) : navigate(fallback, { replace: true }))}
        className="hit-area flex h-[23px] items-center rounded-sm text-[11px] leading-none text-brand-primary focus-visible:outline-2 focus-visible:outline-brand-primary"
      >
        <span aria-hidden="true" className="relative h-[23px] w-[19px] shrink-0">
          <Icon name="backChevron" className="absolute top-0 left-0 h-[23px] w-[15px]" />
          <span className="absolute top-[11.5px] left-[5px] h-px w-[14px] rounded-full bg-current" />
        </span>
        <span className="ml-[3px]">ย้อนกลับ</span>
      </button>
      <h1 className="-mt-[7px] text-page-title leading-[37px] text-text-primary">{title}</h1>
      {subtitle && <p className="text-[13px] leading-4 font-medium text-text-muted">{subtitle}</p>}
    </header>
  )
}
