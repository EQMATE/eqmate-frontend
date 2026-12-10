// MOCK DATA (implementation-plan OQ-A) — values copied from Figma Dashboard `1:236`.
// Replace with the real dashboard endpoint when the backend contract exists.
import type { DashboardSummary } from './types'

export const mockDashboard: DashboardSummary = {
  pendingApprovalCount: 3,
  crossClubPendingCount: 2,
  overview: { inProgress: 12, pickedUp: 4, returned: 2 },
  pickupsToday: [
    {
      id: 'ho-1',
      borrowerName: 'สมชาย ใจดี',
      itemName: 'กล้อง DSLR Canon EOS',
      quantity: 2,
      extraItemCount: 2,
      time: '08.00',
      confirmed: true,
    },
    {
      id: 'ho-2',
      borrowerName: 'ส้มโอ',
      itemName: 'กล้อง DSLR Canon EOS',
      quantity: 2,
      extraItemCount: 1,
      time: '09.00',
      confirmed: false,
      dueInLabel: '1 ชั่วโมง',
    },
    {
      id: 'ho-3',
      borrowerName: 'มังคุด',
      itemName: 'กล้อง DSLR Canon EOS',
      quantity: 2,
      extraItemCount: 0,
      time: '14.00',
      confirmed: false,
      dueInLabel: '4 ชั่วโมง',
    },
  ],
  returnsToday: [
    { id: 'rt-1', borrowerName: 'มังคุด', time: '14.00' },
    { id: 'rt-2', borrowerName: 'มังคุด', time: '14.00' },
    { id: 'rt-3', borrowerName: 'มังคุด', time: '14.00' },
  ],
}
