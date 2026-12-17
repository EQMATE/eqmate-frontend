import { ArrowLeftRight, Bell, House, SlidersHorizontal, Users } from 'lucide-react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'

const links = [
  { to: '/group-admin/dashboard', label: 'บริหารชมรม', icon: House },
  { to: '/group-admin/members', label: 'สมาชิก', icon: Users },
  { to: '/group-admin/policy', label: 'นโยบาย', icon: SlidersHorizontal },
  { to: '/group-admin/handover', label: 'โอนย้าย', icon: ArrowLeftRight },
]

export default function GroupAdminLayout() {
  const { pathname } = useLocation()
  const isClubRequestFlow = pathname.startsWith('/group-admin/club-request')

  return (
    <div className="mx-auto min-h-screen max-w-md border-x border-indigo-100 bg-[#F0F4FF] pb-20 text-slate-900 shadow-sm md:pb-0">
      {!isClubRequestFlow && (
        <header className="border-b border-indigo-100 bg-white">
          <div className="mx-auto flex max-w-md items-center justify-between px-4 py-3">
            <div>
              <p className="text-xs text-slate-500">EQmate</p>
              <h1 className="font-bold text-[#4F46E5]">ผู้ดูแลชมรม</h1>
            </div>
            <button type="button" className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-50" aria-label="แจ้งเตือน">
              <Bell className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        </header>
      )}

      <main className="mx-auto max-w-md p-4">
        <Outlet />
      </main>

      {!isClubRequestFlow && (
        <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-indigo-100 bg-white px-2 pb-[env(safe-area-inset-bottom)]" aria-label="เมนูผู้ดูแลชมรม">
          <div className="mx-auto grid max-w-md grid-cols-4">
            {links.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/group-admin/dashboard'}
                className={({ isActive }) =>
                  `flex min-h-16 flex-col items-center justify-center gap-1 text-xs ${isActive ? 'font-semibold text-[#4F46E5]' : 'text-slate-500'}`
                }
              >
                <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                <span>{label}</span>
              </NavLink>
            ))}
          </div>
        </nav>
      )}
    </div>
  )
}
