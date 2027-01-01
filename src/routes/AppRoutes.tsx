import { Link, Navigate, Route, Routes } from 'react-router-dom'
import MemberLayout from '../layouts/MemberLayout'
import HomePage from '../pages/member/HomePage'
import SearchPage from '../pages/member/SearchPage'
import EquipmentDetailPage from '../pages/member/EquipmentDetailPage'
import CartPage from '../pages/member/CartPage'
import BorrowReviewPage from '../pages/member/BorrowReviewPage'
import BorrowSuccessPage from '../pages/member/BorrowSuccessPage'
import MyBorrowingsPage from '../pages/member/MyBorrowingsPage'
import ActivityDetailPage from '../pages/member/ActivityDetailPage'
import BorrowDetailPage from '../pages/member/BorrowDetailPage'
import BorrowHistoryPage from '../pages/member/BorrowHistoryPage'
import ReturnReceiptPage from '../pages/member/ReturnReceiptPage'
import ReliabilityScorePage from '../pages/member/ReliabilityScorePage'
import ClubsPage from '../pages/member/ClubsPage'
import ClubDetailPage from '../pages/member/ClubDetailPage'
import NotificationsPage from '../pages/member/NotificationsPage'
import ProfilePage from '../pages/member/ProfilePage'
import GroupAdminLayout from '../layouts/GroupAdminLayout'
import GroupAdminLoginPage from '../pages/group-admin/LoginPage'
import ClubSettingsPage from '../pages/group-admin/ClubSettingsPage'
import ClubInfoPage from '../pages/group-admin/ClubInfoPage'
import MemberManagementPage from '../pages/group-admin/MemberManagementPage'
import JoinRequestsPage from '../pages/group-admin/JoinRequestsPage'
import BorrowPolicyPage from '../pages/group-admin/BorrowPolicyPage'
import StaffManagementPage from '../pages/group-admin/StaffManagementPage'
import LeadershipTransferPage from '../pages/group-admin/LeadershipTransferPage'
import StatsDashboardPage from '../pages/group-admin/StatsDashboardPage'
import { ClubRequestFlowProvider } from '../features/group-admin/components/ClubRequestFlowContext'
import CreateClubIntroPage from '../pages/group-admin/club-request/CreateClubIntroPage'
import SubmitClubRequestPage from '../pages/group-admin/club-request/SubmitClubRequestPage'
import DefaultPolicyPage from '../pages/group-admin/club-request/DefaultPolicyPage'
import ReviewRequestPage from '../pages/group-admin/club-request/ReviewRequestPage'
import TrackStatusPage from '../pages/group-admin/club-request/TrackStatusPage'
import RequestResultPage from '../pages/group-admin/club-request/RequestResultPage'
// import StaffLayout from '../layouts/StaffLayout'
// import LandingPage from '../pages/staff/LandingPage'

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/member" replace />} />
      <Route path="/member" element={<MemberLayout />}>
        <Route index element={<HomePage />} />
        <Route path="equipment" element={<SearchPage />} />
        <Route path="equipment/:equipmentId" element={<EquipmentDetailPage />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="borrow/review" element={<BorrowReviewPage />} />
        <Route path="borrow/success" element={<BorrowSuccessPage />} />
        <Route path="borrowings" element={<MyBorrowingsPage />} />
        <Route path="activities/:activityId" element={<ActivityDetailPage />} />
        <Route path="borrowings/:requestId" element={<BorrowDetailPage />} />
        <Route path="history" element={<BorrowHistoryPage />} />
        <Route path="returns/:receiptId" element={<ReturnReceiptPage />} />
        <Route path="reliability-score" element={<ReliabilityScorePage />} />
        <Route path="clubs" element={<ClubsPage />} />
        <Route path="clubs/:clubId" element={<ClubDetailPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="profile" element={<ProfilePage />} />
      </Route>
      <Route path="/group-admin/login" element={<GroupAdminLoginPage />} />
      <Route path="/group-admin" element={<GroupAdminLayout />}>
        <Route index element={<ClubSettingsPage />} />
        <Route path="create" element={<Navigate to="/group-admin/club-request" replace />} />
        <Route path="club-request" element={<ClubRequestFlowProvider />}>
          <Route index element={<CreateClubIntroPage />} />
          <Route path="submit" element={<Navigate to="/group-admin/club-request/step-1" replace />} />
          <Route path="policy" element={<Navigate to="/group-admin/club-request/step-2" replace />} />
          <Route path="review" element={<Navigate to="/group-admin/club-request/step-3" replace />} />
          <Route path="step-1" element={<SubmitClubRequestPage />} />
          <Route path="step-2" element={<DefaultPolicyPage />} />
          <Route path="step-3" element={<ReviewRequestPage />} />
          <Route path="status" element={<TrackStatusPage />} />
          <Route path="result" element={<RequestResultPage />} />
        </Route>
        <Route path="members" element={<MemberManagementPage />} />
        <Route path="join-requests" element={<JoinRequestsPage />} />
        <Route path="club-info" element={<ClubInfoPage />} />
        <Route path="staff" element={<StaffManagementPage />} />
        <Route path="policy" element={<BorrowPolicyPage />} />
        <Route path="leadership" element={<LeadershipTransferPage />} />
        <Route path="stats" element={<StatsDashboardPage />} />
        <Route path="handover" element={<Navigate to="/group-admin/leadership" replace />} />
        <Route path="analytics" element={<Navigate to="/group-admin/stats" replace />} />
      </Route>
      {/* Staff */}
      {/* <Route element={<RequireRole allow={['STAFF']} />}>
        <Route path="/staff" element={<StaffLayout />}>
          <Route index element={<LandingPage />} />
        </Route>
      </Route> */}
      <Route path="*" element={
        <main className="mx-auto max-w-3xl p-6">
          <h1 className="text-2xl font-semibold">ไม่พบหน้าที่ต้องการ</h1>
          <Link className="mt-4 inline-block underline" to="/member">กลับหน้าหลักสมาชิก</Link>
        </main>
      } />
    </Routes>
  )
}
