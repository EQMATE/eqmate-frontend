import { lazy } from 'react'
import { Link, Navigate, Route, Routes } from 'react-router-dom'
import MemberLoginPage from '../pages/member/MemberLoginPage'
import MemberLayout from '../layouts/MemberLayout'
import HomePage from '../pages/member/HomePage'
import SearchPage from '../pages/member/SearchPage'
import EquipmentAvailabilityPage from '../pages/member/EquipmentAvailabilityPage'
import EquipmentDetailPage from '../pages/member/EquipmentDetailPage'
import CartPage from '../pages/member/CartPage'
import BorrowReviewPage from '../pages/member/BorrowReviewPage'
import MyBorrowingsPage from '../pages/member/MyBorrowingsPage'
import BorrowHistoryPage from '../pages/member/BorrowHistoryPage'
import ClubsPage from '../pages/member/ClubsPage'
import ClubDetailPage from '../pages/member/ClubDetailPage'
import NotificationsPage from '../pages/member/NotificationsPage'
import ProfilePage from '../pages/member/ProfilePage'
import StaffLayout from '../layouts/StaffLayout'
import LandingPage from '../pages/staff/LandingPage'
import RequestListPage from '../pages/staff/RequestListPage'
import RequestApproveDetailPage from '../pages/staff/RequestApproveDetailPage'
import RequestApprovedPage from '../pages/staff/RequestApprovedPage'
import HandoverListPage from '../pages/staff/HandoverListPage'
import HandoverDetailPage from '../pages/staff/HandoverDetailPage'
import HandoverConfirmPage from '../pages/staff/HandoverConfirmPage'
import HandoverDonePage from '../pages/staff/HandoverDonePage'
import NotPickupPage from '../pages/staff/NotPickupPage'
import ReturnListPage from '../pages/staff/ReturnListPage'
import StaffReturnDetailPage from '../pages/staff/ReturnDetailPage'
import ReturnDonePage from '../pages/staff/ReturnDonePage'
import BorrowerProfilePage from '../pages/staff/BorrowerProfilePage'
import BorrowerRestrictedPage from '../pages/staff/BorrowerRestrictedPage'
import BorrowerRecordCompensationPage from '../pages/staff/BorrowerRecordCompensationPage'
import ScorePolicyPage from '../pages/staff/ScorePolicyPage'
import StaffNotificationsPage from '../pages/staff/NotificationsPage'
import StockLandingPage from '../pages/staff/StockLandingPage'
import StockReceivePage from '../pages/staff/StockReceivePage'
import CreateEquipmentPage from '../pages/staff/CreateEquipmentPage'
import PoolDetailPage from '../pages/staff/PoolDetailPage'
import EditPoolPage from '../pages/staff/EditPoolPage'
import TrackableDetailPage from '../pages/staff/TrackableDetailPage'
import EditTrackablePage from '../pages/staff/EditTrackablePage'
import StaffCalendarPage from '../pages/staff/StaffCalendarPage'
import StockStatisticsPage from '../pages/staff/StockStatisticsPage'
import StockMovementHistoryPage from '../pages/staff/StockMovementHistoryPage'

const ActivityDetailPage = lazy(() => import('../pages/member/ActivityDetailPage'))
const BorrowDetailPage = lazy(() => import('../pages/member/BorrowDetailPage'))
const BorrowSuccessPage = lazy(() => import('../pages/member/BorrowSuccessPage'))
const CartBorrowFormPage = lazy(() => import('../pages/member/CartBorrowFormPage'))
const ClubActivationPage = lazy(() => import('../pages/member/ClubActivationPage'))
const EquipmentDamagePage = lazy(() => import('../pages/member/EquipmentDamagePage'))
const EquipmentPickupPage = lazy(() => import('../pages/member/EquipmentPickupPage'))
const RequestEditPage = lazy(() => import('../pages/member/RequestEditPage'))
const ReturnDetailPage = lazy(() => import('../pages/member/ReturnDetailPage'))
const ReturnReceiptPage = lazy(() => import('../pages/member/ReturnReceiptPage'))
const ReliabilityScorePage = lazy(() => import('../pages/member/ReliabilityScorePage'))

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/member" replace />} />
      <Route path="/member" element={<MemberLayout />}>
        <Route index element={<HomePage />} />
        <Route path="login" element={<MemberLoginPage />} />
        <Route path="equipment" element={<SearchPage />} />
        <Route path="equipment/:equipmentId" element={<EquipmentDetailPage />} />
        <Route path="equipment/:equipmentId/availability" element={<EquipmentAvailabilityPage />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="borrow/form" element={<CartBorrowFormPage />} />
        <Route path="borrow/review" element={<BorrowReviewPage />} />
        <Route path="borrow/success" element={<BorrowSuccessPage />} />
        <Route path="borrowings" element={<MyBorrowingsPage />} />
        <Route path="activities/:activityId" element={<ActivityDetailPage />} />
        <Route path="borrowings/:requestId" element={<BorrowDetailPage />} />
        <Route path="borrowings/:requestId/edit" element={<RequestEditPage />} />
        <Route path="borrowings/:requestId/reduce" element={<RequestEditPage reduce />} />
        <Route path="borrowings/:requestId/cancel" element={<BorrowDetailPage cancel />} />
        <Route path="borrowings/:requestId/pickup" element={<EquipmentPickupPage />} />
        <Route path="borrowings/:requestId/pickup/receipt" element={<EquipmentPickupPage receipt />} />
        <Route path="borrowings/:requestId/issue" element={<EquipmentDamagePage />} />
        <Route path="borrowings/:requestId/issue/status" element={<EquipmentDamagePage mode="follow-up" />} />
        <Route path="borrowings/:requestId/issue/clarification" element={<EquipmentDamagePage mode="clarification" />} />
        <Route path="borrowings/:requestId/return" element={<ReturnDetailPage />} />
        <Route path="history" element={<BorrowHistoryPage />} />
        <Route path="returns/:receiptId" element={<ReturnReceiptPage />} />
        <Route path="reliability-score" element={<ReliabilityScorePage />} />
        <Route path="reliability-score/rules" element={<ReliabilityScorePage rules />} />
        <Route path="reliability-score/events/:eventId" element={<ReliabilityScorePage />} />
        <Route path="clubs" element={<ClubsPage />} />
        <Route path="clubs/new" element={<ClubActivationPage />} />
        <Route path="clubs/:clubId" element={<ClubDetailPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="profile" element={<ProfilePage />} />
      </Route>
      {/* Staff (no route guard yet: auth is out of scope, see implementation-plan §3.3) */}
      <Route path="/staff" element={<StaffLayout />}>
        <Route index element={<LandingPage />} />
        <Route path="requests" element={<RequestListPage />} />
        <Route path="requests/:requestId" element={<RequestApproveDetailPage />} />
        <Route path="requests/:requestId/approved" element={<RequestApprovedPage />} />
        <Route path="handovers" element={<HandoverListPage />} />
        <Route path="handovers/:handoverId" element={<HandoverDetailPage />} />
        <Route path="handovers/:handoverId/confirm" element={<HandoverConfirmPage />} />
        <Route path="handovers/:handoverId/done" element={<HandoverDonePage />} />
        <Route path="handovers/:handoverId/no-show" element={<NotPickupPage />} />
        <Route path="returns" element={<ReturnListPage />} />
        <Route path="returns/:returnId" element={<StaffReturnDetailPage />} />
        <Route path="returns/:returnId/done" element={<ReturnDonePage />} />
        <Route path="borrowers/:borrowerId" element={<BorrowerProfilePage />} />
        <Route path="borrowers/:borrowerId/restricted" element={<BorrowerRestrictedPage />} />
        <Route path="borrowers/:borrowerId/compensation" element={<BorrowerRecordCompensationPage />} />
        <Route path="score-policy" element={<ScorePolicyPage />} />
        <Route path="notifications" element={<StaffNotificationsPage />} />
        <Route path="calendar" element={<StaffCalendarPage />} />
        <Route path="stock" element={<StockLandingPage />} />
        <Route path="stock/receive" element={<StockReceivePage />} />
        <Route path="stock/new" element={<CreateEquipmentPage />} />
        <Route path="stock/pools/:poolId" element={<PoolDetailPage />} />
        <Route path="stock/pools/:poolId/edit" element={<EditPoolPage />} />
        <Route path="stock/trackables/:itemId" element={<TrackableDetailPage />} />
        <Route path="stock/trackables/:itemId/edit" element={<EditTrackablePage />} />
        <Route path="stock/statistics" element={<StockStatisticsPage />} />
        <Route path="stock/movements" element={<StockMovementHistoryPage />} />
      </Route>

      <Route path="*" element={
        <main className="mx-auto max-w-3xl p-6">
          <h1 className="text-2xl font-semibold">ไม่พบหน้าที่ต้องการ</h1>
          <Link className="mt-4 inline-block underline" to="/member">กลับหน้าหลักสมาชิก</Link>
        </main>
      } />
    </Routes>
  )
}
