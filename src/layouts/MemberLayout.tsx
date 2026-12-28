import '@fontsource/ibm-plex-sans-thai/thai-400.css'
import '@fontsource/ibm-plex-sans-thai/thai-500.css'
import '@fontsource/ibm-plex-sans-thai/thai-600.css'
import '@fontsource/ibm-plex-sans-thai/thai-700.css'
import '@fontsource/ibm-plex-sans-thai/latin-400.css'
import '@fontsource/ibm-plex-sans-thai/latin-500.css'
import '@fontsource/ibm-plex-sans-thai/latin-600.css'
import '@fontsource/ibm-plex-sans-thai/latin-700.css'
import { Suspense } from 'react'
import { Outlet, useLocation, matchPath } from 'react-router-dom'
import MemberBottomNav, { BottomNavSpacer } from '../components/member/MemberBottomNav'
import MemberHeader from '../components/member/MemberHeader'
import { readCart } from '../features/borrowing/booking'
import { unreadNotificationCount } from '../features/notifications/summary'
import { cancellationHistoryFilter } from '../features/returns/return-history'
import { scoreCaseQuery } from '../features/reliability-score/score-data'
import { cn } from '../utils/cn'
import '../styles/member.css'

/** Focus ring of the round-3 screens: 3 px accent outline, 2 px offset. */
const focusRing =
  '[&_:is(a,button,input,select,textarea,summary):focus-visible]:outline-3 [&_:is(a,button,input,select,textarea,summary):focus-visible]:outline-offset-2 [&_:is(a,button,input,select,textarea,summary):focus-visible]:outline-accent'

export default function MemberLayout() {
  const { pathname: locationPathname, search } = useLocation()
  const pathname = locationPathname.replace(/\/+$/, '')
  const params = new URLSearchParams(search)
  const isCurrentLoans = pathname === '/member/borrowings'
  const isActivityDetail = matchPath('/member/activities/:activityId', pathname)
  const isCancellationHistory =
    pathname === '/member/history' && params.get('filter') === cancellationHistoryFilter
  const isEquipmentFlow =
    matchPath('/member/equipment/:equipmentId', pathname) ||
    matchPath('/member/equipment/:equipmentId/availability', pathname)
  const isBorrowingForm = pathname === '/member/borrow/form' || pathname === '/member/borrow/review'

  const isRequestDetail =
    isActivityDetail ||
    matchPath('/member/borrowings/:requestId/*', pathname) ||
    matchPath('/member/returns/:receiptId', pathname) ||
    matchPath('/member/reliability-score/*', pathname)

  const isGuestDirectory = pathname === '/member/guest'
  const section = isGuestDirectory
    ? 'club-discovery'
    : pathname === '/member'
      ? 'home'
      : pathname === '/member/profile' || pathname.startsWith('/member/reliability-score')
        ? 'account'
        : pathname === '/member/history'
          ? isCancellationHistory
            ? 'cancellation-history'
            : 'history'
          : pathname === '/member/equipment'
            ? 'catalog'
            : isEquipmentFlow || isBorrowingForm
              ? 'equipment-flow'
              : isCurrentLoans
                ? 'current-loans'
                : isActivityDetail
                  ? 'activity-detail'
                  : isRequestDetail && params.has('submission')
                    ? 'submitted-detail'
                    : 'default'

  const isHomeRequestList =
    section === 'home' && (params.get('view') === 'requests' || params.has('tab'))
  const showBottomNav =
    !isHomeRequestList &&
    (['home', 'catalog', 'history', 'club-discovery'].includes(section) ||
      pathname === '/member/profile')
  const isClubDirectory = Boolean(
    matchPath('/member/clubs', pathname) || matchPath('/member/guest', pathname),
  )
  const showHeader = (showBottomNav && section !== 'account') || isClubDirectory || isCurrentLoans
  const myClubs = isClubDirectory && params.get('mine') === '1'
  const previewCase = params.get('case')
  const caseQuery = previewCase ? `?case=${encodeURIComponent(previewCase)}` : ''
  const scoreQuery = scoreCaseQuery(previewCase)

  return (
    <div className={cn('member-shell member-r3', focusRing)} data-section={section}>
      {showHeader && (
        <MemberHeader
          notifications={unreadNotificationCount()}
          cartItems={readCart().reduce((sum, item) => sum + item.quantity, 0)}
          cartQuery={caseQuery}
          title={
            section === 'catalog'
              ? 'ค้นหาอุปกรณ์'
              : isClubDirectory && !isGuestDirectory
                ? 'ชมรม'
                : undefined
          }
          backTo={myClubs ? `/member/profile${scoreQuery}` : undefined}
          backLabel={myClubs ? 'กลับบัญชีผู้ใช้' : undefined}
        />
      )}
      <main className="member-main">
        <Suspense
          fallback={
            <p className="member-booking-content" role="status">
              กำลังโหลด…
            </p>
          }
        >
          <Outlet />
        </Suspense>
      </main>
      {showBottomNav && (
        <>
          <BottomNavSpacer />
          <MemberBottomNav
            solid={section === 'history'}
            discovery={isGuestDirectory}
            query={(to) => (to === '/member/equipment' ? caseQuery : scoreQuery)}
          />
        </>
      )}
    </div>
  )
}
