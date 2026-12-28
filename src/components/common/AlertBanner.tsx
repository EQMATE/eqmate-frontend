import { Link } from 'react-router-dom'
import type { IconName } from '../../assets/staff-icons'
import { cn } from '../../utils/cn'
import Icon from '../ui/Icon'

type AlertBannerProps = {
  tone: 'info' | 'danger'
  title: string
  subtitle?: string
  icon?: IconName
  action?: { label: string; to: string }
  /** Overrides the default 329 px width (e.g. `max-w-none` to span the page content). */
  className?: string
}

const backLayer = {
  info: 'bg-(image:--gradient-banner-info)',
  danger: 'bg-(image:--gradient-banner-danger)',
}

export default function AlertBanner({ tone, title, subtitle, icon, action, className }: AlertBannerProps) {
  return (
    <section
      aria-label={title}
      className={cn('relative w-full max-w-[calc(var(--spacing-content-w)+8px)] pt-2 pr-2', className)}
    >
      <span
        aria-hidden="true"
        className={cn(
          'absolute top-0 right-0 bottom-2 left-2 rounded-lg shadow-neu-banner',
          backLayer[tone],
        )}
      />
      <div className="relative flex min-h-[70px] items-start rounded-lg bg-surface-banner-glass inset-shadow-glass">
        {icon && <Icon name={icon} className="mt-[19px] ml-[22px] size-8 text-text-on-brand" />}
        <div
          className={cn(
            'flex min-w-0 flex-1 flex-col gap-[7px] pt-3 pb-2.5 text-text-on-brand',
            icon ? 'pl-[17px]' : 'pl-[17px] [&>p:first-child]:pl-[5px]',
          )}
        >
          <p className="text-banner-title leading-[22px]">{title}</p>
          {subtitle && (
            <p className="text-body leading-[17px] text-brand-periwinkle-soft max-[359px]:text-meta">
              {subtitle}
            </p>
          )}
        </div>
        {action && (
          <Link
            to={action.to}
            className="hit-area mt-[18px] mr-[18px] flex h-[37px] w-[83px] max-[359px]:mr-3 max-[359px]:w-[72px] shrink-0 items-center justify-center rounded-pill bg-brand-blue text-body whitespace-nowrap text-text-on-brand inset-shadow-glass focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {action.label}
          </Link>
        )}
      </div>
    </section>
  )
}
