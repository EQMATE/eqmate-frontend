import { Outlet } from 'react-router-dom'
import background from '../assets/staff-bg.webp'
import BottomNav from '../components/common/BottomNav'
import OfflineBanner from '../components/common/OfflineBanner'

/**
 * Staff app shell: fixed "Bg1" background (approved OQ-3), centred mobile column
 * (max 430 px, approved OQ-8), safe-area padding and the route-driven bottom nav.
 * Pages render their own header because the header differs per screen.
 */
export default function StaffLayout() {
  return (
    <>
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 bg-brand-periwinkle bg-cover bg-top"
        style={{ backgroundImage: `url(${background})` }}
      />
      <div className="mx-auto min-h-dvh w-full max-w-column overflow-x-clip pr-[env(safe-area-inset-right)] pb-[calc(var(--spacing-nav-h)+env(safe-area-inset-bottom))] pl-[env(safe-area-inset-left)]">
        <OfflineBanner />
        <Outlet />
      </div>
      <BottomNav />
    </>
  )
}
