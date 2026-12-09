import { NavLink, Outlet } from 'react-router-dom'

const links = [
  { to: '/member', label: 'หน้าหลัก' },
  { to: '/member/equipment', label: 'อุปกรณ์' },
  { to: '/member/history', label: 'ประวัติ' },
  { to: '/member/profile', label: 'บัญชีผู้ใช้' },
  { to: '/member/clubs', label: 'ชมรม' },
  { to: '/member/cart', label: 'ตะกร้า' },
  { to: '/member/notifications', label: 'การแจ้งเตือน' },
]

export default function MemberLayout() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <nav className="mx-auto flex max-w-3xl flex-wrap gap-2 p-4" aria-label="เมนูสมาชิก">
          {links.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/member'}
              className={({ isActive }) =>
                isActive ? 'rounded bg-slate-900 px-3 py-2 text-white' : 'rounded px-3 py-2 hover:bg-slate-100'
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-3xl p-6">
        <Outlet />
      </main>
    </div>
  )
}
