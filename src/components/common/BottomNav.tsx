import { Link, useLocation } from 'react-router-dom'
import { cn } from '../../utils/cn'
import Icon from '../ui/Icon'
import { getActiveNavItem, getNavVariant, NAV_ITEMS } from './navConfig'

/**
 * Fixed glass "Home Bar" (`2:496`). Variant and active item are derived from the route
 * (implementation-plan §3.3). One inactive colour and equal-width items (approved OQ-2).
 */
export default function BottomNav() {
  const { pathname } = useLocation()
  const variant = getNavVariant(pathname)
  const items = NAV_ITEMS[variant]
  const active = getActiveNavItem(pathname, items)

  return (
    <nav
      aria-label={variant === 'stock' ? 'เมนูคลัง' : 'เมนูยืม-คืน'}
      data-variant={variant}
      className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-column"
    >
      <div className="h-[calc(var(--spacing-nav-h)+env(safe-area-inset-bottom))] rounded-t-pill border-2 border-b-0 border-white bg-surface-glass px-[max(12px,env(safe-area-inset-left))] pt-[23px] backdrop-blur-glass">
        <ul className={cn('grid', variant === 'stock' ? 'grid-cols-5' : 'grid-cols-4')}>
          {items.map((item) => {
            const isActive = item === active
            return (
              <li key={item.to} className="flex justify-center">
                <Link
                  to={item.to}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'flex min-w-12 flex-col items-center gap-[5px] rounded-sm focus-visible:outline-2 focus-visible:outline-brand-primary',
                    isActive ? 'text-brand-blue' : 'text-nav-inactive',
                  )}
                >
                  <span className="flex h-[34px] items-end justify-center">
                    {item.ring ? (
                      <span className="flex size-[30px] items-center justify-center rounded-full border-[2.5px] border-current drop-shadow-[0_6px_7px_var(--color-brand-primary-shadow)]">
                        <Icon name={item.icon} className="size-[26px]" />
                      </span>
                    ) : (
                      <Icon name={item.icon} className={item.iconClass} />
                    )}
                  </span>
                  <span
                    className={cn(
                      'text-nav-label whitespace-nowrap',
                      isActive ? 'font-bold' : 'font-semibold',
                    )}
                  >
                    {item.label}
                  </span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      'h-2 w-[45px] rounded-b-full',
                      isActive ? 'bg-brand-blue shadow-indicator' : 'bg-transparent',
                    )}
                  />
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </nav>
  )
}
