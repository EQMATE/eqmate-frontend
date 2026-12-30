import { Bell } from 'lucide-react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import GroupAdminBottomNav from '../features/group-admin/components/GroupAdminBottomNav'

export default function GroupAdminLayout() {
  const { pathname } = useLocation()
  const inInbox = pathname === '/group-admin/notifications'
  const flow = pathname.startsWith('/group-admin/club-request')
  const hideBottomNav =
    flow && ['/submit', '/policy', '/review'].some((path) => pathname.endsWith(path))

  return (
    <div className="min-h-screen overflow-x-hidden bg-gradient-to-b from-[#F4F6FF] via-[#E8ECFF] to-[#D6DCFF] text-slate-900">
      <div className="relative mx-auto min-h-screen w-full max-w-md overflow-x-hidden bg-[radial-gradient(circle_at_50%_20%,rgba(196,181,253,0.35),rgba(255,255,255,0)_70%),linear-gradient(to_bottom,#F4F6FF,#E8ECFF,#D6DCFF)] shadow-xl">
        {!flow && !inInbox && (
          <header className="sticky top-0 z-30 border-b border-white/70 bg-white/65 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
            <div className="flex items-center justify-between px-4 py-3">
              <div>
                <p className="text-xs tracking-wide text-indigo-500">EQmate</p>
                <h1 className="font-bold tracking-tight text-[#5B6AF0]">ผู้ดูแลชมรม</h1>
              </div>
              <Link
                to="/group-admin/notifications"
                className="flex min-h-11 min-w-11 items-center justify-center rounded-full bg-white/80 text-indigo-600 shadow-[0_4px_16px_rgba(91,106,240,.12)] transition hover:-translate-y-0.5 active:scale-[0.98]"
                aria-label="การแจ้งเตือน"
              >
                <Bell className="h-5 w-5" aria-hidden="true" />
              </Link>
            </div>
          </header>
        )}
        <main
          className={
            hideBottomNav
              ? 'relative mx-auto w-full px-4 pt-[calc(env(safe-area-inset-top)+1rem)] pb-4'
              : flow
                ? 'relative mx-auto w-full px-4 pt-[calc(env(safe-area-inset-top)+1rem)] pb-24'
                : 'relative mx-auto w-full px-4 pt-5 pb-24'
          }
        >
          <Outlet />
        </main>
        {!hideBottomNav && <GroupAdminBottomNav />}
      </div>
    </div>
  )
}
