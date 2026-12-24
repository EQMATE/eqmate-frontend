import { BarChart3, Home, Settings, Users } from 'lucide-react'
import { NavLink, useLocation } from 'react-router-dom'

const links = [
  { to: '/group-admin/dashboard', label: 'หน้าหลัก', icon: Home },
  { to: '/group-admin/members', label: 'สมาชิก & ข้อมูล', icon: Users },
  { to: '/group-admin/policy', label: 'นโยบาย', icon: Settings },
  { to: '/group-admin/leadership', label: 'Leadership', icon: BarChart3 },
]

export default function GroupAdminBottomNav() {
  const { pathname } = useLocation()
  const isClubRequestFlow = pathname.startsWith('/group-admin/club-request')
  const isMemberSection = ['/members', '/join-requests', '/club-info', '/staff'].some(
    (path) => pathname === `/group-admin${path}` || pathname.startsWith(`/group-admin${path}/`),
  )

  return (
    <nav
      className="fixed bottom-3 left-1/2 z-40 w-[calc(100%-24px)] max-w-[420px] -translate-x-1/2 rounded-full border border-white/70 bg-white/40 px-2 pt-2 shadow-[0_8px_32px_rgba(91,106,240,.16)] backdrop-blur-xl"
      style={{ bottom: 'max(0.75rem, env(safe-area-inset-bottom))', paddingBottom: '8px' }}
      aria-label="เมนูผู้ดูแลชมรม"
    >
      <div className="grid grid-cols-4">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/group-admin/dashboard'}
            className="group flex min-h-14 flex-col items-center justify-center"
          >
            {({ isActive }) => {
              const active =
                isActive ||
                (to === '/group-admin/dashboard' && isClubRequestFlow) ||
                (to === '/group-admin/members' && isMemberSection)

              return (
                <span
                  className={`relative flex min-h-12 w-full flex-col items-center justify-center gap-1 rounded-full transition-all duration-200 group-hover:-translate-y-0.5 group-active:scale-[0.98] ${
                    active
                      ? 'bg-indigo-50/90 text-[#5B6AF0]'
                      : 'text-slate-400 transition-colors hover:text-indigo-500'
                  }`}
                >
                  <Icon className="h-5 w-5" strokeWidth={active ? 2.4 : 1.9} aria-hidden="true" />
                  <span
                    className={`text-[10px] leading-tight ${active ? 'font-bold' : 'font-medium'}`}
                  >
                    {label}
                  </span>
                  <span
                    className={`absolute bottom-0.5 h-0.5 w-8 rounded-full bg-[#5B6AF0] transition-all ${
                      active ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'
                    }`}
                  />
                </span>
              )
            }}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
