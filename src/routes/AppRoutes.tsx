import { currentClub } from '../features/auth/session'
import RequireRole from './RequireRole'
import RoleLayout from '../layouts/RoleLayout'
import { lazy, Suspense } from 'react'
import { Link, Navigate, Outlet, Route, Routes } from 'react-router-dom'
import MemberLoginPage from '../pages/member/MemberLoginPage'
import MemberLayout from '../layouts/MemberLayout'
import HomePage from '../pages/member/HomePage'
import SearchPage from '../pages/member/SearchPage'
import EquipmentAvailabilityPage from '../pages/member/EquipmentAvailabilityPage'
import EquipmentDetailPage from '../pages/member/EquipmentDetailPage'
import MyBorrowingsPage from '../pages/member/MyBorrowingsPage'
import ClubsPage from '../pages/member/ClubsPage'
import ClubDetailPage from '../pages/member/ClubDetailPage'
import NotificationSettingsPage from '../pages/member/NotificationSettingsPage'
import NotificationsPage from '../pages/member/NotificationsPage'
import ProfilePage from '../pages/member/ProfilePage'

import StaffLayout from '../layouts/StaffLayout'
import { photographyClub } from '../features/equipment/catalog'
const LandingPage = lazy(() => import('../pages/staff/LandingPage'))
const RequestListPage = lazy(() => import('../pages/staff/RequestListPage'))
const RequestApproveDetailPage = lazy(() => import('../pages/staff/RequestApproveDetailPage'))
const RequestApprovedPage = lazy(() => import('../pages/staff/RequestApprovedPage'))
const HandoverListPage = lazy(() => import('../pages/staff/HandoverListPage'))
const HandoverDetailPage = lazy(() => import('../pages/staff/HandoverDetailPage'))
const HandoverConfirmPage = lazy(() => import('../pages/staff/HandoverConfirmPage'))
const HandoverDonePage = lazy(() => import('../pages/staff/HandoverDonePage'))
const NotPickupPage = lazy(() => import('../pages/staff/NotPickupPage'))
const ReturnListPage = lazy(() => import('../pages/staff/ReturnListPage'))
const StaffReturnDetailPage = lazy(() => import('../pages/staff/ReturnDetailPage'))
const ReturnDonePage = lazy(() => import('../pages/staff/ReturnDonePage'))
const ReturnPointPage = lazy(() => import('../pages/staff/ReturnPointPage'))
const BorrowerProfilePage = lazy(() => import('../pages/staff/BorrowerProfilePage'))
const BorrowerRestrictedPage = lazy(() => import('../pages/staff/BorrowerRestrictedPage'))
const BorrowerRecordCompensationPage = lazy(
  () => import('../pages/staff/BorrowerRecordCompensationPage'),
)
const ScorePolicyPage = lazy(() => import('../pages/staff/ScorePolicyPage'))
const GroupAdminNotificationsPage = lazy(() => import('../pages/group-admin/NotificationsPage'))
const StaffNotificationsPage = lazy(() => import('../pages/staff/NotificationsPage'))
const StockLandingPage = lazy(() => import('../pages/staff/StockLandingPage'))
const StockReceivePage = lazy(() => import('../pages/staff/StockReceivePage'))
const CreateEquipmentPage = lazy(() => import('../pages/staff/CreateEquipmentPage'))
const PoolDetailPage = lazy(() => import('../pages/staff/PoolDetailPage'))
const EditPoolPage = lazy(() => import('../pages/staff/EditPoolPage'))
const TrackableDetailPage = lazy(() => import('../pages/staff/TrackableDetailPage'))
const EditTrackablePage = lazy(() => import('../pages/staff/EditTrackablePage'))
const StaffCalendarPage = lazy(() => import('../pages/staff/StaffCalendarPage'))
const StockStatisticsPage = lazy(() => import('../pages/staff/StockStatisticsPage'))
const StockMovementHistoryPage = lazy(() => import('../pages/staff/StockMovementHistoryPage'))

const MembershipPage = lazy(() => import('../pages/group-admin/MembershipPage'))
const SuperAdminLayout = lazy(() => import('../layouts/SuperAdminLayout'))
const OverviewPage = lazy(() => import('../pages/super-admin/OverviewPage'))
const ClubRequestsPage = lazy(() => import('../pages/super-admin/ClubRequestsPage'))
const OwnershipTransfersPage = lazy(() => import('../pages/super-admin/OwnershipTransfersPage'))
const CasesPage = lazy(() => import('../pages/super-admin/CasesPage'))
const AdminArchivePage = lazy(() => import('../pages/super-admin/ArchivePage'))
const AdminUsersPage = lazy(() => import('../pages/super-admin/UsersPage'))
const AdminLoansPage = lazy(() => import('../pages/super-admin/LoansPage'))
const AdminEquipmentPage = lazy(() => import('../pages/super-admin/EquipmentPage'))
const AdminClubsPage = lazy(() => import('../pages/super-admin/ClubsPage'))
const RulesPage = lazy(() => import('../pages/super-admin/RulesPage'))
const AuditPage = lazy(() => import('../pages/super-admin/AuditPage'))
const ManualPage = lazy(() => import('../pages/super-admin/ManualPage'))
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
const GroupAdminLayout = lazy(() => import('../layouts/GroupAdminLayout'))
const ClubSettingsPage = lazy(() => import('../pages/group-admin/ClubSettingsPage'))
const MemberManagementPage = lazy(() => import('../pages/group-admin/MemberManagementPage'))
const BorrowPolicyPage = lazy(() => import('../pages/group-admin/BorrowPolicyPage'))
const StaffManagementPage = lazy(() => import('../pages/group-admin/StaffManagementPage'))
const LeadershipHandoverPage = lazy(() => import('../pages/group-admin/LeadershipHandoverPage'))
const ClubInfoPage = lazy(() => import('../pages/group-admin/ClubInfoPage'))
const JoinRequestsPage = lazy(() => import('../pages/group-admin/JoinRequestsPage'))
const ClubRequestFlowProvider = lazy(() =>
  import('../features/group-admin/components/ClubRequestFlowContext').then((module) => ({
    default: module.ClubRequestFlowProvider,
  })),
)
const CreateClubIntroPage = lazy(
  () => import('../pages/group-admin/club-request/CreateClubIntroPage'),
)
const SubmitClubRequestPage = lazy(
  () => import('../pages/group-admin/club-request/SubmitClubRequestPage'),
)
const DefaultPolicyPage = lazy(() => import('../pages/group-admin/club-request/DefaultPolicyPage'))
const ReviewRequestPage = lazy(() => import('../pages/group-admin/club-request/ReviewRequestPage'))
const TrackStatusPage = lazy(() => import('../pages/group-admin/club-request/TrackStatusPage'))
const RequestResultPage = lazy(() => import('../pages/group-admin/club-request/RequestResultPage'))

function StaffInboxLayout() {
  return currentClub() === photographyClub ? (
    <StaffLayout />
  ) : (
    <div className="min-h-dvh bg-(image:--gradient-member) pt-4 font-thai text-ink">
      <Outlet />
    </div>
  )
}

function StaffHome() {
  return currentClub() === photographyClub ? (
    <Navigate to="/staff/dashboard" replace />
  ) : (
    <>
      <h1>ยังไม่มีแดชบอร์ดสำหรับชมรมนี้</h1>
      <Link to="/staff/notifications">การแจ้งเตือน</Link>
    </>
  )
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/member" replace />} />
      <Route path="/member/login" element={<MemberLoginPage />} />
      <Route element={<RequireRole role="STAFF" club={photographyClub} />}>
        <Route
          element={
            <Suspense fallback={<p role="status">กำลังโหลด…</p>}>
              <StaffLayout />
            </Suspense>
          }
        >
          <Route path="/staff/dashboard" element={<LandingPage />} />
          <Route path="/staff/requests" element={<RequestListPage />} />
          <Route path="/staff/requests/:requestId" element={<RequestApproveDetailPage />} />
          <Route path="/staff/requests/:requestId/approved" element={<RequestApprovedPage />} />
          <Route path="/staff/handovers" element={<HandoverListPage />} />
          <Route path="/staff/handovers/:handoverId" element={<HandoverDetailPage />} />
          <Route path="/staff/handovers/:handoverId/confirm" element={<HandoverConfirmPage />} />
          <Route path="/staff/handovers/:handoverId/done" element={<HandoverDonePage />} />
          <Route path="/staff/handovers/:handoverId/no-show" element={<NotPickupPage />} />
          <Route path="/staff/returns" element={<ReturnListPage />} />
          <Route path="/staff/returns/point" element={<ReturnPointPage />} />
          <Route path="/staff/returns/:returnId" element={<StaffReturnDetailPage />} />
          <Route path="/staff/returns/:returnId/done" element={<ReturnDonePage />} />
          <Route path="/staff/borrowers/:borrowerId" element={<BorrowerProfilePage />} />
          <Route
            path="/staff/borrowers/:borrowerId/restricted"
            element={<BorrowerRestrictedPage />}
          />
          <Route
            path="/staff/borrowers/:borrowerId/compensation"
            element={<BorrowerRecordCompensationPage />}
          />
          <Route path="/staff/score-policy" element={<ScorePolicyPage />} />
          <Route path="/staff/calendar" element={<StaffCalendarPage />} />
          <Route path="/staff/stock" element={<StockLandingPage />} />
          <Route path="/staff/stock/receive" element={<StockReceivePage />} />
          <Route path="/staff/stock/new" element={<CreateEquipmentPage />} />
          <Route path="/staff/stock/pools/:poolId" element={<PoolDetailPage />} />
          <Route path="/staff/stock/pools/:poolId/edit" element={<EditPoolPage />} />
          <Route path="/staff/stock/trackables/:itemId" element={<TrackableDetailPage />} />
          <Route path="/staff/stock/trackables/:itemId/edit" element={<EditTrackablePage />} />
          <Route path="/staff/stock/statistics" element={<StockStatisticsPage />} />
          <Route path="/staff/stock/movements" element={<StockMovementHistoryPage />} />
        </Route>
      </Route>
      <Route element={<RequireRole role="STAFF" />}>
        <Route
          element={
            <Suspense fallback={<p role="status">กำลังโหลดการแจ้งเตือน…</p>}>
              <StaffInboxLayout />
            </Suspense>
          }
        >
          <Route path="/staff/notifications" element={<StaffNotificationsPage />} />
        </Route>
      </Route>
      <Route element={<RoleLayout />}>
        <Route element={<RequireRole role="STAFF" />}>
          <Route path="/staff" element={<StaffHome />} />
          <Route path="/staff/queue" element={<Navigate to="/staff" replace />} />
        </Route>
        <Route element={<RequireRole role="GROUP_ADMIN" />}>
          <Route path="/group-admin" element={<MembershipPage />} />
        </Route>
      </Route>
      <Route element={<RequireRole role="SUPER_ADMIN" />}>
        <Route
          path="/super-admin"
          element={
            <Suspense fallback={<p role="status">กำลังโหลด…</p>}>
              <SuperAdminLayout />
            </Suspense>
          }
        >
          <Route index element={<OverviewPage />} />
          <Route path="club-requests" element={<ClubRequestsPage />} />
          <Route path="transfers" element={<OwnershipTransfersPage />} />
          <Route path="cases" element={<CasesPage />} />
          <Route path="clubs" element={<AdminClubsPage />} />
          <Route path="equipment" element={<AdminEquipmentPage />} />
          <Route path="loans" element={<AdminLoansPage />} />
          <Route path="users" element={<AdminUsersPage />} />
          <Route path="archive" element={<AdminArchivePage />} />
          <Route path="rules" element={<RulesPage />} />
          <Route path="audit" element={<AuditPage />} />
          <Route path="manual" element={<ManualPage />} />
        </Route>
      </Route>
      <Route element={<RequireRole role="MEMBER" />}>
        <Route path="/member" element={<MemberLayout />}>
          <Route index element={<HomePage />} />
          <Route path="equipment" element={<SearchPage />} />
          <Route path="equipment/:equipmentId" element={<EquipmentDetailPage />} />
          <Route
            path="equipment/:equipmentId/availability"
            element={<EquipmentAvailabilityPage />}
          />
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
          <Route
            path="borrowings/:requestId/pickup/receipt"
            element={<EquipmentPickupPage receipt />}
          />
          <Route path="borrowings/:requestId/issue" element={<EquipmentDamagePage />} />
          <Route
            path="borrowings/:requestId/issue/status"
            element={<EquipmentDamagePage mode="follow-up" />}
          />
          <Route
            path="borrowings/:requestId/issue/clarification"
            element={<EquipmentDamagePage mode="clarification" />}
          />
          <Route path="borrowings/:requestId/return" element={<ReturnDetailPage />} />
          <Route path="history" element={<BorrowHistoryPage />} />
          <Route path="returns/:receiptId" element={<ReturnReceiptPage />} />
          <Route path="reliability-score" element={<ReliabilityScorePage />} />
          <Route path="reliability-score/rules" element={<ReliabilityScorePage rules />} />
          <Route path="reliability-score/events/:eventId" element={<ReliabilityScorePage />} />
          <Route path="guest" element={<ClubsPage />} />
          <Route path="clubs" element={<ClubsPage />} />
          <Route path="clubs/new" element={<ClubActivationPage />} />
          <Route path="clubs/:clubId" element={<ClubDetailPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="notifications/settings" element={<NotificationSettingsPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
      </Route>
      <Route path="/group-admin/login" element={<Navigate to="/member/login" replace />} />
      <Route element={<RequireRole role="GROUP_ADMIN" />}>
        <Route
          path="/group-admin"
          element={
            <Suspense fallback={<p role="status">กำลังโหลด…</p>}>
              <GroupAdminLayout />
            </Suspense>
          }
        >
          <Route path="dashboard" element={<ClubSettingsPage />} />
          <Route path="create" element={<Navigate to="/group-admin/club-request" replace />} />
          <Route path="club-request" element={<ClubRequestFlowProvider />}>
            <Route index element={<CreateClubIntroPage />} />
            <Route path="submit" element={<SubmitClubRequestPage />} />
            <Route path="policy" element={<DefaultPolicyPage />} />
            <Route path="review" element={<ReviewRequestPage />} />
            <Route path="status" element={<TrackStatusPage />} />
            <Route path="result" element={<RequestResultPage />} />
          </Route>
          <Route path="members" element={<MemberManagementPage />} />
          <Route path="join-requests" element={<JoinRequestsPage />} />
          <Route path="notifications" element={<GroupAdminNotificationsPage />} />
          <Route path="club-info" element={<ClubInfoPage />} />
          <Route path="staff" element={<StaffManagementPage />} />
          <Route path="policy" element={<BorrowPolicyPage />} />
          <Route path="leadership" element={<LeadershipHandoverPage />} />
          <Route path="handover" element={<Navigate to="/group-admin/leadership" replace />} />
          <Route path="analytics" element={<Navigate to="/group-admin/leadership" replace />} />
        </Route>
      </Route>
      <Route
        path="*"
        element={
          <main className="mx-auto max-w-3xl p-6">
            <h1 className="text-2xl font-semibold">ไม่พบหน้าที่ต้องการ</h1>
            <Link className="mt-4 inline-block underline" to="/member">
              กลับหน้าหลักสมาชิก
            </Link>
          </main>
        }
      />
    </Routes>
  )
}
