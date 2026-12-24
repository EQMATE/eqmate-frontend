import { Link, useLocation } from 'react-router-dom'
import { cn } from '../../utils/cn'
import Icon from '../ui/Icon'
import { getActiveNavItem, getNavVariant, NAV_ITEMS } from './navConfig'

/**
 * Floating glass pill (`73:568` request, `73:531` stock), 16 px above the safe area. Variant and
 * active item are derived from the route (implementation-plan §3.3). Items share the width equally.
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
      className="pointer-events-none fixed inset-x-0 bottom-[calc(16px+env(safe-area-inset-bottom))] z-40 flex justify-center pr-[max(10px,env(safe-area-inset-right))] pl-[max(10px,env(safe-area-inset-left))]"
    >
      <ul
        className={cn(
          'pointer-events-auto flex h-[52px] w-full max-w-[340px] rounded-full border-2 border-white bg-surface-glass backdrop-blur-glass',
          // End padding places the outer items where the two Figma frames have them.
          variant === 'stock' ? 'px-3' : 'px-6',
        )}
      >
        {items.map((item) => {
          const isActive = item === active
          return (
            <li key={item.to} className="flex min-w-0 flex-1">
              <Link
                to={item.to}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'flex w-full items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-brand-primary',
                  isActive ? 'text-brand-blue' : 'text-nav-inactive',
                )}
              >
                <span
                  className={cn(
                    'flex h-[42px] w-full flex-col items-center justify-center',
                    !isActive && 'gap-[3px]',
                  )}
                >
                  <Icon name={item.icon} className={item.iconClass ?? 'size-6'} />
                  <span
                    className={cn(
                      'whitespace-nowrap',
                      isActive
                        ? 'text-nav-label-active font-semibold'
                        : 'text-nav-label font-normal',
                    )}
                  >
                    {item.label}
                  </span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className={cn(
                        'h-[3px] max-w-full rounded-b-full bg-brand-blue shadow-indicator',
                        variant === 'stock' ? 'w-[45px]' : 'w-[50px]',
                      )}
                    />
                  )}
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
