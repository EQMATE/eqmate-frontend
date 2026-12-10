// MOCK DATA (implementation-plan OQ-A). Replace with the real endpoints when the backend contract exists.
//
// Review requests (`/staff/requests/:requestId`):
// - req-2 copies Figma "Check & Approve" `1:2327` (ส้มโอ, REQ-0142).
// - req-4 copies Figma "All Available" `1:2813` (ลำไย, REQ-0145); it is not linked from the Dashboard.
// - req-1 and req-3 are invented all-available requests for the other Dashboard pickups.
// The Canon camera is DC-003: DC-001 is the Sony A7III of the stock screens (features/inventory).
// The Dashboard summary is copied from Figma Dashboard `1:236`; its pickup items are derived from
// the requests so the Dashboard card and the review page always agree (req-2 therefore shows
// "x3" instead of the Dashboard frame's "x2").
import type { BorrowRequest, DashboardSummary, RequestedItem } from './types'

const canonPolicy = {
  title: 'นโยบาย: สมาชิกชมรมถ่ายภาพ',
  rules: [
    { label: 'เป็นสมาชิกชมรม', limit: 'Member' },
    { label: 'ระยะยืม 2 วัน', limit: 'สูงสุด 7 วัน' },
    { label: 'จำนวน 4 ชิ้น/คำขอ', limit: 'สูงสุด 10 ชิ้น' },
    { label: 'ไม่ต้องผ่านผู้รับรองพิเศษ', limit: '-' },
  ],
}

/** Mutable in-memory store: the mock approve / reject change `status` (see api.ts). */
export const mockRequests: BorrowRequest[] = [
  {
    id: 'req-1',
    code: 'REQ-0139',
    submittedLabel: '8/3/2569 10:15',
    status: 'pending',
    scope: 'in-club',
    urgent: false,
    borrower: { id: 'b-somchai', name: 'สมชาย ใจดี', studentId: '660610123', clubName: 'ชมรมถ่ายภาพ', score: { value: 4.6, label: 'ดี' } },
    borrowDateLabel: '10/3/2569',
    returnDateLabel: '12/3/2569',
    durationDays: 2,
    activityName: 'ถ่ายภาพงานกีฬาสี',
    periodLabel: '10–12 มี.ค.',
    policy: {
      ...canonPolicy,
      rules: [canonPolicy.rules[0], canonPolicy.rules[1], { label: 'จำนวน 5 ชิ้น/คำขอ', limit: 'สูงสุด 10 ชิ้น' }, canonPolicy.rules[3]],
    },
    items: [
      { id: 'dc-003', name: 'กล้อง DSLR Canon EOS', code: 'DC-003', trackingType: 'trackable', requestedQuantity: 2, availableQuantity: 3, reservedQuantity: 1, damagedQuantity: 1 },
      { id: 'dc-002', name: 'ขาตั้งกล้อง', code: 'DC-002', trackingType: 'pool', requestedQuantity: 1, availableQuantity: 4, reservedQuantity: 1, damagedQuantity: 0 },
      { id: 'au-003', name: 'ไมโครโฟนไร้สาย', code: 'AU-003', trackingType: 'trackable', requestedQuantity: 2, availableQuantity: 2, reservedQuantity: 0, damagedQuantity: 0 },
    ],
  },
  {
    id: 'req-2',
    code: 'REQ-0142',
    submittedLabel: '9/3/2569 14:20',
    status: 'pending',
    scope: 'cross-club',
    urgent: true,
    borrower: { id: 'b-somo', name: 'ส้มโอ', studentId: '660610999', clubName: 'ชมรมดนตรี', score: { value: 4.5, label: 'ดี' } },
    borrowDateLabel: '11/3/2569',
    returnDateLabel: '14/3/2569',
    durationDays: 3,
    activityName: 'งานไหว้ครูคณะวิศวะ',
    periodLabel: '11–14 มี.ค.',
    policy: {
      title: 'นโยบาย: ชมรมถ่ายภาพ → ชมรมดนตรี',
      rules: [
        { label: 'อนุญาตยืมข้ามชมรม', limit: 'Cross-club' },
        { label: 'ระยะยืม 3 วัน', limit: 'สูงสุด 7 วัน' },
        { label: 'จำนวน 5 ชิ้น/คำขอ', limit: 'สูงสุด 5 ชิ้น' },
      ],
      endorser: { name: 'อรวี ใจงาม', roleLabel: 'ผู้รับรอง · Group Admin ชมรมดนตรี', statusLabel: 'รับรองแล้ว' },
    },
    items: [
      { id: 'dc-003', name: 'กล้อง DSLR Canon EOS', code: 'DC-003', trackingType: 'trackable', requestedQuantity: 3, availableQuantity: 2, reservedQuantity: 5, damagedQuantity: 1 },
      { id: 'dc-002', name: 'ขาตั้งกล้อง Manfrotto', code: 'DC-002', trackingType: 'pool', requestedQuantity: 2, availableQuantity: 6, reservedQuantity: 1, damagedQuantity: 0 },
    ],
  },
  {
    id: 'req-3',
    code: 'REQ-0143',
    submittedLabel: '9/3/2569 15:40',
    status: 'pending',
    scope: 'in-club',
    urgent: false,
    borrower: { id: 'b-mangkhut', name: 'มังคุด', studentId: '660610456', clubName: 'ชมรมถ่ายภาพ', score: { value: 4.2, label: 'ดี' } },
    borrowDateLabel: '12/3/2569',
    returnDateLabel: '13/3/2569',
    durationDays: 1,
    activityName: 'ถ่ายภาพรับปริญญา',
    periodLabel: '12–13 มี.ค.',
    policy: {
      ...canonPolicy,
      rules: [canonPolicy.rules[0], { label: 'ระยะยืม 1 วัน', limit: 'สูงสุด 7 วัน' }, { label: 'จำนวน 2 ชิ้น/คำขอ', limit: 'สูงสุด 10 ชิ้น' }, canonPolicy.rules[3]],
    },
    items: [
      { id: 'dc-003', name: 'กล้อง DSLR Canon EOS', code: 'DC-003', trackingType: 'trackable', requestedQuantity: 2, availableQuantity: 2, reservedQuantity: 3, damagedQuantity: 1 },
    ],
  },
  {
    id: 'req-4',
    code: 'REQ-0145',
    submittedLabel: '9/3/2569 16:05',
    status: 'pending',
    scope: 'in-club',
    urgent: false,
    borrower: { id: 'b-lamyai', name: 'ลำไย', studentId: '660610811', clubName: 'ชมรมถ่ายภาพ', score: { value: 4.8, label: 'ดีมาก' } },
    borrowDateLabel: '18/3/2569',
    returnDateLabel: '20/3/2569',
    durationDays: 2,
    activityName: 'ถ่ายภาพงานรับน้อง',
    periodLabel: '18–20 มี.ค.',
    policy: canonPolicy,
    items: [
      { id: 'dc-003', name: 'กล้อง DSLR Canon EOS', code: 'DC-003', trackingType: 'trackable', requestedQuantity: 2, availableQuantity: 6, reservedQuantity: 3, damagedQuantity: 1 },
      { id: 'dc-002', name: 'ขาตั้งกล้อง Manfrotto', code: 'DC-002', trackingType: 'pool', requestedQuantity: 2, availableQuantity: 6, reservedQuantity: 1, damagedQuantity: 0 },
    ],
  },
]

function pickupItems(requestId: string): RequestedItem[] {
  const request = mockRequests.find((entry) => entry.id === requestId)
  return (request?.items ?? []).map(({ name, requestedQuantity, availableQuantity }) => ({
    name,
    requestedQuantity,
    availableQuantity,
  }))
}

export const mockDashboard: DashboardSummary = {
  pendingApprovalCount: 3,
  crossClubPendingCount: 2,
  overview: { inProgress: 12, pickedUp: 4, returned: 2 },
  pickupsToday: [
    {
      id: 'ho-1',
      requestId: 'req-1',
      borrowerName: 'สมชาย ใจดี',
      items: pickupItems('req-1'),
      time: '08.00',
      confirmed: true,
    },
    {
      id: 'ho-2',
      requestId: 'req-2',
      borrowerName: 'ส้มโอ',
      items: pickupItems('req-2'),
      time: '09.00',
      confirmed: false,
      dueInLabel: '1 ชั่วโมง',
    },
    {
      id: 'ho-3',
      requestId: 'req-3',
      borrowerName: 'มังคุด',
      items: pickupItems('req-3'),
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
