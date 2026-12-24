import { Suspense } from 'react'
import { Link, Outlet } from 'react-router-dom'
import { accounts, currentClub, currentRole, signOut } from '../features/auth/session'
import '../styles/roles.css'

export default function RoleLayout() {
  const role = currentRole()
  return (
    <div className="member-shell">
      <main className="role-board">
        <header>
          <strong>EQMATE</strong>
          <nav>
            <Link to="/member/login">สลับบทบาท / ชมรม</Link>
            <Link onClick={signOut} to="/member/login" replace>
              ออกจากระบบ
            </Link>
          </nav>
        </header>
        <p>
          {role && accounts[role]}
          {currentClub() && ' · ' + currentClub()}
        </p>
        <Suspense fallback={<p role="status">กำลังโหลด…</p>}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  )
}
