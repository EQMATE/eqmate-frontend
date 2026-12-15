import { Suspense } from 'react'
import { Link, NavLink, Outlet, useLocation, matchPath } from 'react-router-dom'
import activeHome from '../assets/member/home/Group.svg'
import homeEquipment from '../assets/member/home/Group1.svg'
import inactiveEquipment from '../assets/member/history/Group1.svg'
import activeHistory from '../assets/member/history/Group2.svg'
import activePerson from '../assets/member/profile/Group3.svg'
import home from '../assets/member/catalog/Group.svg'
import equipment from '../assets/member/catalog/Group1.svg'
import history from '../assets/member/catalog/Group2.svg'
import personShoulders from '../assets/member/catalog/Group3.svg'
import personHead from '../assets/member/catalog/Group4.svg'
import avatar from '../assets/member/catalog/Container.svg'
import bell from '../assets/member/catalog/Container1.svg'
import basket from '../assets/member/catalog/MageBasket.svg'
import caret from '../assets/member/catalog/Vector.svg'
import { clubs } from '../features/clubs/club-directory'
import { cancellationHistoryFilter } from '../features/returns/return-history'
import { scoreCaseQuery } from '../features/reliability-score/score-data'
import '../styles/member.css'

const links = [
  { to: '/member', label: 'หน้าแรก', icons: [home], activeIcons: [activeHome] },
  { to: '/member/equipment', label: 'อุปกรณ์', icons: [inactiveEquipment], activeIcons: [equipment] },
  { to: '/member/history', label: 'ประวัติ', icons: [history], activeIcons: [activeHistory] },
  { to: '/member/profile', label: 'บัญชีผู้ใช้', icons: [personHead, personShoulders], activeIcons: [activePerson] },
]
const memberClubs = clubs.filter(club => club.status === 'สมาชิก').reverse()

function MembershipMenu({ caseQuery }: { caseQuery: string }) {
  function close(menu: HTMLDetailsElement) {
    menu.open = false
    menu.querySelector('summary')?.focus()
  }

  return <details className="member-clubs-menu" onKeyDown={(event) => {
    if (event.key !== 'Escape' || !event.currentTarget.open) return
    event.preventDefault()
    close(event.currentTarget)
  }} onBlur={(event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false
  }}>
    <summary>สมาชิก {memberClubs.length} ชมรม <img src={caret} alt="" /></summary>
    <button className="member-clubs-dismiss" type="button" tabIndex={-1} aria-label="ปิดรายชื่อชมรม"
      onClick={event => {
        const menu = event.currentTarget.closest('details')
        if (menu) close(menu)
      }} />
    <div className="member-clubs-menu-panel">
      <p>ชมรมของฉัน</p>
      {memberClubs.map(club => <Link key={club.id} to={`/member/clubs/${club.id}${caseQuery}`}>{club.name}</Link>)}
    </div>
  </details>
}

export default function MemberLayout() {
  const { pathname, search } = useLocation()
  const params = new URLSearchParams(search)
  const isCurrentLoans = pathname === '/member/borrowings'
  const isActivityDetail = matchPath('/member/activities/:activityId', pathname)
  const isCancellationHistory = pathname === '/member/history' && params.get('filter') === cancellationHistoryFilter
  const isEquipmentFlow = matchPath('/member/equipment/:equipmentId', pathname)
    || matchPath('/member/equipment/:equipmentId/availability', pathname)
  const isBorrowingForm = pathname === '/member/borrow/form' || pathname === '/member/borrow/review'

  const isRequestDetail = isActivityDetail
    || matchPath('/member/borrowings/:requestId/*', pathname)
    || matchPath('/member/returns/:receiptId', pathname)
    || matchPath('/member/reliability-score/*', pathname)

  const section = pathname === '/member' ? 'home'
    : pathname === '/member/login' ? 'login'
      : pathname === '/member/profile' || pathname.startsWith('/member/reliability-score') ? 'account'
      : pathname === '/member/history' ? isCancellationHistory ? 'cancellation-history' : 'history'
        : pathname === '/member/equipment' ? 'catalog'
          : isEquipmentFlow || isBorrowingForm ? 'equipment-flow'
            : isCurrentLoans ? 'current-loans'
              : isActivityDetail ? 'activity-detail'
                : isRequestDetail && params.has('submission') ? 'submitted-detail'
                  : 'default'

  const main = <main className="member-main">
    <Suspense fallback={<p className="member-booking-content" role="status">กำลังโหลด…</p>}>
      <Outlet />
    </Suspense>
  </main>

  if (isCancellationHistory || isEquipmentFlow || isBorrowingForm || isRequestDetail || ['/member/cart', '/member/borrow/success', '/member/login', '/member/notifications', '/member/clubs/new'].includes(pathname)) {
    return <div className="member-shell" data-section={section}>{main}</div>
  }

  const previewCase = params.get('case')
  const caseQuery = previewCase ? `?case=${encodeURIComponent(previewCase)}` : ''
  const scoreQuery = scoreCaseQuery(previewCase)
  const clubSection = Boolean(matchPath('/member/clubs/*', pathname))
  const showCart = pathname !== '/member' && !clubSection

  return (
    <div className="member-shell" data-section={section}>
      {pathname !== '/member/profile' && <header className="member-header" data-clubs={clubSection}>
        <Link to={`/member/profile${scoreQuery}`} className="member-user">
          <span className="member-avatar"><img src={avatar} alt="" /></span>
          <span><strong>สมชาย ใจดี</strong><small>ID: 660610999</small></span>
        </Link>
        {clubSection ? <span className="member-club-header-badge">สมาชิก</span> : <MembershipMenu caseQuery={caseQuery} key={pathname} />}
        {showCart && <Link to={`/member/cart${caseQuery}`} className="member-quick-link" aria-label="ตะกร้า"><img src={basket} alt="" /></Link>}
        <Link to="/member/notifications" className="member-quick-link" aria-label="การแจ้งเตือน"><img src={bell} alt="" /></Link>
      </header>}
      {main}
      {!clubSection && <nav className="member-nav" aria-label="เมนูสมาชิก">
        {links.map(({ to, label, icons, activeIcons }) => (
          <NavLink key={to} to={to + (to === '/member/equipment' ? caseQuery : scoreQuery)} end={to === '/member'} data-parent-active={isCurrentLoans && to === '/member'}>
            {({ isActive }) => <>
              <span className="member-nav-symbol" data-tab={to.split('/').at(-1)}>
                {(isActive || (isCurrentLoans && to === '/member') ? activeIcons : (section === 'home' || isCurrentLoans) && to === '/member/equipment' ? [homeEquipment] : icons).map((icon) => <img key={icon} src={icon} alt="" />)}
              </span>
              {label}
            </>}
          </NavLink>
        ))}
      </nav>}
    </div>
  )
}
