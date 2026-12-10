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
import StaffLayout from '../layouts/StaffLayout'
import LandingPage from '../pages/staff/LandingPage'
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
      {/* Staff */}
      <Route element={<RequireRole allow={['STAFF']} />}>
        <Route path="/staff" element={<StaffLayout />} />
        <Route index element={<LandingPage />} />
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
