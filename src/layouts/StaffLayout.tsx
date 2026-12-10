import { Outlet, useMatch, useSearchParams } from 'react-router-dom'
import background from '../assets/staff-bg.webp'
import BottomNav from '../components/common/BottomNav'
import OfflineBanner from '../components/common/OfflineBanner'
import { hasSheetFilters, parseStockFilters } from '../features/inventory/filters'
import { cn } from '../utils/cn'

/**
 * Staff app shell: fixed "Bg1" background (approved OQ-3), centred mobile column
 * (max 430 px, approved OQ-8), safe-area padding and the route-driven bottom nav, which is
 * hidden on the stock filtered-list view (implementation-plan §2.4) and the handover receipt.
 * Pages render their own header because the header differs per screen.
 */
export default function StaffLayout() {
  const onStock = useMatch('/staff/stock') !== null
  const [params] = useSearchParams()
  // The handover receipt frame (`1:6285`) has no Home Bar.
  const onReceipt = useMatch('/staff/handovers/:handoverId') !== null
  const hideNav = onReceipt || (onStock && hasSheetFilters(parseStockFilters(params)))

  return (
    <>
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 bg-brand-periwinkle bg-cover bg-top"
        style={{ backgroundImage: `url(${background})` }}
      />
      <div
        className={cn(
          'mx-auto min-h-dvh w-full max-w-column overflow-x-clip pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)]',
          hideNav
            ? 'pb-[env(safe-area-inset-bottom)]'
            : 'pb-[calc(var(--spacing-nav-h)+env(safe-area-inset-bottom))]',
        )}
      >
        <OfflineBanner />
        <Outlet />
      </div>
      {!hideNav && <BottomNav />}
    </>
  )
}
