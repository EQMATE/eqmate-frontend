import RequireRole from './RequireRole'
import RoleLayout from '../layouts/RoleLayout'
import { lazy } from 'react'
import { Link, Navigate, Route, Routes } from 'react-router-dom'
import MemberLoginPage from '../pages/member/MemberLoginPage'
import MemberLayout from '../layouts/MemberLayout'
import HomePage from '../pages/member/HomePage'
import SearchPage from '../pages/member/SearchPage'
import EquipmentAvailabilityPage from '../pages/member/EquipmentAvailabilityPage'
import EquipmentDetailPage from '../pages/member/EquipmentDetailPage'
import MyBorrowingsPage from '../pages/member/MyBorrowingsPage'
import ClubsPage from '../pages/member/ClubsPage'
import ClubDetailPage from '../pages/member/ClubDetailPage'
import NotificationsPage from '../pages/member/NotificationsPage'
import ProfilePage from '../pages/member/ProfilePage'

const StaffPage = lazy(() => import('../pages/staff/LandingPage'))
const MembershipPage = lazy(() => import('../pages/group-admin/MembershipPage'))
const ActivationsPage = lazy(() => import('../pages/super-admin/ActivationsPage'))
const BorrowReviewPage = lazy(() => import('../pages/member/BorrowReviewPage'))
const CartPage = lazy(() => import('../pages/member/CartPage'))
const BorrowHistoryPage = lazy(() => import('../pages/member/BorrowHistoryPage'))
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
      <Route path="/member/login" element={<MemberLoginPage />} />
      <Route element={<RoleLayout />}>
        <Route element={<RequireRole role="STAFF" />}>
          <Route path="/staff" element={<StaffPage />} />
        </Route>
        <Route element={<RequireRole role="GROUP_ADMIN" />}>
          <Route path="/group-admin" element={<MembershipPage />} />
        </Route>
        <Route element={<RequireRole role="SUPER_ADMIN" />}>
          <Route path="/super-admin" element={<ActivationsPage />} />
        </Route>
      </Route>
      <Route element={<RequireRole role="MEMBER" />}>
        <Route path="/member" element={<MemberLayout />}>
          <Route index element={<HomePage />} />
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
