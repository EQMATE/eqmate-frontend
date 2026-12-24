import { Link, Outlet, useMatch, useSearchParams } from 'react-router-dom'
import background from '../assets/staff-bg.webp'
import BottomNav from '../components/common/BottomNav'
import OfflineBanner from '../components/common/OfflineBanner'
import ScrollToTop from '../components/common/ScrollToTop'
import Toast from '../components/ui/Toast'
import { hasSheetFilters, parseStockFilters } from '../features/inventory/filters'
import { cn } from '../utils/cn'

/**
 * Staff app shell: fixed "Bg1" background (approved OQ-3), centred mobile column
 * (max 430 px, approved OQ-8), safe-area padding and the route-driven bottom nav, which is
 * hidden on the stock filtered-list view (implementation-plan §2.4), the handover receipt and the
 * stock forms (edit, receive, create).
 * Pages render their own header because the header differs per screen.
 */
export default function StaffLayout() {
  const onStock = useMatch('/staff/stock') !== null
  const [params] = useSearchParams()
  // The handover receipt frame (`1:6285`) has no Home Bar.
  const onReceipt = useMatch('/staff/handovers/:handoverId') !== null
  // The edit forms (`1:5704`, `1:6199`) have no Home Bar either.
  const onEditPool = useMatch('/staff/stock/pools/:poolId/edit') !== null
  const onEditUnit = useMatch('/staff/stock/trackables/:itemId/edit') !== null
  // Neither do the receive screen (`1:4543`) and the create wizard (`1:4640`…`1:5016`).
  const onReceive = useMatch('/staff/stock/receive') !== null
  const onCreate = useMatch('/staff/stock/new') !== null
  const onReturnPoint = useMatch('/staff/returns/point') !== null
  const onForm = onEditPool || onEditUnit || onReceive || onCreate || onReturnPoint
  const hideNav = onReceipt || onForm || (onStock && hasSheetFilters(parseStockFilters(params)))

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
        <ScrollToTop />
        <OfflineBanner />
        <Link className="block px-6 py-3 text-brand-blue" to="/member/login">
          สลับบทบาท / ชมรม
        </Link>
        <Outlet />
      </div>
      <Toast />
      {!hideNav && <BottomNav />}
    </>
  )
}
