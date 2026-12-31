import '@fontsource/ibm-plex-sans-thai/thai-400.css'
import '@fontsource/ibm-plex-sans-thai/thai-500.css'
import '@fontsource/ibm-plex-sans-thai/thai-600.css'
import '@fontsource/ibm-plex-sans-thai/thai-700.css'
import '@fontsource/ibm-plex-sans-thai/latin-400.css'
import '@fontsource/ibm-plex-sans-thai/latin-500.css'
import '@fontsource/ibm-plex-sans-thai/latin-600.css'
import '@fontsource/ibm-plex-sans-thai/latin-700.css'
import { Suspense } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import AdminToast from '../features/super-admin/components/AdminToast'
import GlobalSearch from '../features/super-admin/components/GlobalSearch'
import NotificationMenu from '../features/super-admin/components/NotificationMenu'
import { PageLoading } from '../features/super-admin/components/PageState'
import ProfileMenu from '../features/super-admin/components/ProfileMenu'
import Sidebar from '../features/super-admin/components/Sidebar'
import { titleOf } from '../features/super-admin/navigation'

export default function SuperAdminLayout() {
  const { pathname } = useLocation()

  return (
    <div className="sa-root flex h-dvh overflow-hidden bg-sa-page">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="relative z-20 flex h-[68px] shrink-0 items-center gap-3 border-b border-sa-line bg-white px-7">
          <h1 className="flex-1 text-[21px] leading-7 font-semibold whitespace-nowrap">
            {titleOf(pathname)}
          </h1>
          <GlobalSearch />
          <NotificationMenu />
          <ProfileMenu />
        </header>
        {/* The key starts every page at the top. */}
        <main
          key={pathname}
          className="sa-page-glow min-h-0 flex-1 overflow-y-auto px-7 pt-[22px] pb-8"
        >
          <Suspense fallback={<PageLoading />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
      <AdminToast />
    </div>
  )
}
