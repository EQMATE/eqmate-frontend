// MOCK DATA (implementation-plan OQ-A). Replace with the real endpoints when the backend contract exists.
//
// Request records (round D seeds, implementation-plan §2.10 D-Q1). Dates are ISO and every label is
// derived from them (`requestRecord`). Mock today is 10 มี.ค. 2569 (services/mockToday.ts).
// - req-1 … req-3 are APPROVED: they are the waiting handovers TX002 / TX001 / TX003 (handoverMocks.ts)
//   and the Dashboard pickups. req-2 copies Figma "Check & Approve" `1:2327` (ส้มโอ, REQ-0142).
// - PENDING (รออนุมัติ): req-4 copies "All Available" `1:2813` (ลำไย, REQ-0145); req-5 reproduces the
//   `1:2327` check-and-approve demo (cross-club + ด่วน); req-6 is ด่วน and borrows today (วันนี้);
//   req-7 is a second cross-club request (all available).
// - HISTORY: req-8 is rejected with a stored reason; req-9 was cancelled by the borrower before handover.
// The Canon camera is DC-003: DC-001 is the Sony A7III of the stock screens (features/inventory).
// The Dashboard pickups are derived from the requests so the Dashboard card and the review page agree
// (req-2 therefore shows "x3" instead of the Dashboard frame's "x2"). The pending counts are derived
// from these records in `dashboardAfterHandovers`.
import { formatNumericDate, formatNumericDateTime, formatShortPeriod, daysBetween } from '../../utils/date'
import { initialApprovals } from './approval'
import type { BorrowRequest, DashboardSummary, PolicyRule, RequestedItem, ReviewItem } from './types'

type RequestSeed = Omit<
  BorrowRequest,
  'submittedLabel' | 'borrowDateLabel' | 'returnDateLabel' | 'durationDays' | 'periodLabel'
>

/** Builds the display labels from the ISO dates, so the two can never disagree. */
function requestRecord(seed: RequestSeed): BorrowRequest {
  return {
    ...seed,
    submittedLabel: formatNumericDateTime(seed.submittedAt),
    borrowDateLabel: formatNumericDate(seed.borrowDate),
    returnDateLabel: formatNumericDate(seed.returnDate),
    durationDays: daysBetween(seed.borrowDate, seed.returnDate),
    periodLabel: formatShortPeriod(seed.borrowDate, seed.returnDate),
  }
}

/** Approved seeds store the quantities the review page would have approved (min(requested, available)). */
function approved(seed: Omit<RequestSeed, 'status' | 'approvedQuantities'>): BorrowRequest {
  return requestRecord({ ...seed, status: 'approved', approvedQuantities: initialApprovals(seed.items) })
}

const canonPolicy = {
  title: 'นโยบาย: สมาชิกชมรมถ่ายภาพ',
  rules: [
    { label: 'เป็นสมาชิกชมรม', limit: 'Member' },
    { label: 'ระยะยืม 2 วัน', limit: 'สูงสุด 7 วัน' },
    { label: 'จำนวน 4 ชิ้น/คำขอ', limit: 'สูงสุด 10 ชิ้น' },
    { label: 'ไม่ต้องผ่านผู้รับรองพิเศษ', limit: '-' },
  ],
}

function inClubPolicy(days: number, pieces: number) {
  const rules: PolicyRule[] = [
    canonPolicy.rules[0],
    { label: `ระยะยืม ${days} วัน`, limit: 'สูงสุด 7 วัน' },
    { label: `จำนวน ${pieces} ชิ้น/คำขอ`, limit: 'สูงสุด 10 ชิ้น' },
    canonPolicy.rules[3],
  ]
  return { title: canonPolicy.title, rules }
}

function crossClubPolicy(clubName: string, days: number, pieces: number) {
  return {
    title: `นโยบาย: ชมรมถ่ายภาพ → ${clubName}`,
    rules: [
      { label: 'อนุญาตยืมข้ามชมรม', limit: 'Cross-club' },
      { label: `ระยะยืม ${days} วัน`, limit: 'สูงสุด 7 วัน' },
      { label: `จำนวน ${pieces} ชิ้น/คำขอ`, limit: 'สูงสุด 5 ชิ้น' },
    ],
  }
}

const borrowers = {
  somchai: { id: 'b-somchai', name: 'สมชาย ใจดี', studentId: '660610123', clubName: 'ชมรมถ่ายภาพ', score: { value: 4.6, label: 'ดี' } },
  somo: { id: 'b-somo', name: 'ส้มโอ', studentId: '660610999', clubName: 'ชมรมดนตรี', score: { value: 4.5, label: 'ดี' } },
  mangkhut: { id: 'b-mangkhut', name: 'มังคุด', studentId: '660610456', clubName: 'ชมรมถ่ายภาพ', score: { value: 4.2, label: 'ดี' } },
  lamyai: { id: 'b-lamyai', name: 'ลำไย', studentId: '660610811', clubName: 'ชมรมถ่ายภาพ', score: { value: 4.8, label: 'ดีมาก' } },
  tonkhao: { id: 'b-tonkhao', name: 'ต้นข้าว', studentId: '650610123', clubName: 'ชมรมถ่ายภาพ', score: { value: 4.4, label: 'ดี' } },
  kluay: { id: 'b-kluay', name: 'กล้วย', studentId: '640610024', clubName: 'ชมรมคอมพิวเตอร์', score: { value: 3.9, label: 'พอใช้' } },
} satisfies Record<string, BorrowRequest['borrower']>

/** Shared with handoverMocks.ts, so a borrower reads the same everywhere. */
export const mockBorrowers = borrowers

const somoPolicy = {
  title: 'นโยบาย: ชมรมถ่ายภาพ → ชมรมดนตรี',
  rules: [
    { label: 'อนุญาตยืมข้ามชมรม', limit: 'Cross-club' },
    { label: 'ระยะยืม 3 วัน', limit: 'สูงสุด 7 วัน' },
    { label: 'จำนวน 5 ชิ้น/คำขอ', limit: 'สูงสุด 5 ชิ้น' },
  ],
  endorser: { name: 'อรวี ใจงาม', roleLabel: 'ผู้รับรอง · Group Admin ชมรมดนตรี', statusLabel: 'รับรองแล้ว' },
}

/** The `1:2327` lines: Canon 3 requested / 2 available (short), Manfrotto 2 of 6. */
function checkAndApproveItems(): ReviewItem[] {
  return [
    { id: 'dc-003', name: 'กล้อง DSLR Canon EOS', code: 'DC-003', trackingType: 'trackable', requestedQuantity: 3, availableQuantity: 2, reservedQuantity: 5, damagedQuantity: 1 },
    { id: 'dc-002', name: 'ขาตั้งกล้อง Manfrotto', code: 'DC-002', trackingType: 'pool', requestedQuantity: 2, availableQuantity: 6, reservedQuantity: 1, damagedQuantity: 0 },
  ]
}

/** Mutable in-memory store: the mock approve / reject change `status` (see api.ts). */
export const mockRequests: BorrowRequest[] = [
  approved({
    id: 'req-1',
    code: 'REQ-0139',
    submittedAt: '2026-03-08T10:15',
    decidedAt: '2026-03-09T16:30',
    scope: 'in-club',
    urgent: false,
    borrower: borrowers.somchai,
    borrowDate: '2026-03-10',
    returnDate: '2026-03-12',
    activityName: 'ถ่ายภาพงานกีฬาสี',
    policy: {
      ...canonPolicy,
      rules: [canonPolicy.rules[0], canonPolicy.rules[1], { label: 'จำนวน 5 ชิ้น/คำขอ', limit: 'สูงสุด 10 ชิ้น' }, canonPolicy.rules[3]],
    },
    items: [
      { id: 'dc-003', name: 'กล้อง DSLR Canon EOS', code: 'DC-003', trackingType: 'trackable', requestedQuantity: 2, availableQuantity: 3, reservedQuantity: 1, damagedQuantity: 1 },
      { id: 'dc-002', name: 'ขาตั้งกล้อง', code: 'DC-002', trackingType: 'pool', requestedQuantity: 1, availableQuantity: 4, reservedQuantity: 1, damagedQuantity: 0 },
      { id: 'au-003', name: 'ไมโครโฟนไร้สาย', code: 'AU-003', trackingType: 'trackable', requestedQuantity: 2, availableQuantity: 2, reservedQuantity: 0, damagedQuantity: 0 },
    ],
  }),
  approved({
    id: 'req-2',
    code: 'REQ-0142',
    submittedAt: '2026-03-09T14:20',
    decidedAt: '2026-03-10T09:42',
    scope: 'cross-club',
    urgent: true,
    borrower: borrowers.somo,
    borrowDate: '2026-03-11',
    returnDate: '2026-03-14',
    activityName: 'งานไหว้ครูคณะวิศวะ',
    policy: somoPolicy,
    items: checkAndApproveItems(),
  }),
  approved({
    id: 'req-3',
    code: 'REQ-0143',
    submittedAt: '2026-03-09T15:40',
    decidedAt: '2026-03-10T10:05',
    scope: 'in-club',
    urgent: false,
    borrower: borrowers.mangkhut,
    borrowDate: '2026-03-12',
    returnDate: '2026-03-13',
    activityName: 'ถ่ายภาพรับปริญญา',
    policy: inClubPolicy(1, 2),
    items: [
      { id: 'dc-003', name: 'กล้อง DSLR Canon EOS', code: 'DC-003', trackingType: 'trackable', requestedQuantity: 2, availableQuantity: 2, reservedQuantity: 3, damagedQuantity: 1 },
    ],
  }),
  requestRecord({
    id: 'req-4',
    code: 'REQ-0145',
    submittedAt: '2026-03-09T16:05',
    status: 'pending',
    scope: 'in-club',
    urgent: false,
    borrower: borrowers.lamyai,
    borrowDate: '2026-03-18',
    returnDate: '2026-03-20',
    activityName: 'ถ่ายภาพงานรับน้อง',
    policy: canonPolicy,
    items: [
      { id: 'dc-003', name: 'กล้อง DSLR Canon EOS', code: 'DC-003', trackingType: 'trackable', requestedQuantity: 2, availableQuantity: 6, reservedQuantity: 3, damagedQuantity: 1 },
      { id: 'dc-002', name: 'ขาตั้งกล้อง Manfrotto', code: 'DC-002', trackingType: 'pool', requestedQuantity: 2, availableQuantity: 6, reservedQuantity: 1, damagedQuantity: 0 },
    ],
  }),
  requestRecord({
    id: 'req-5',
    code: 'REQ-0146',
    submittedAt: '2026-03-10T08:40',
    status: 'pending',
    scope: 'cross-club',
    urgent: true,
    borrower: borrowers.somo,
    borrowDate: '2026-03-11',
    returnDate: '2026-03-14',
    activityName: 'งานไหว้ครูคณะวิศวะ (รอบซ้อม)',
    policy: somoPolicy,
    items: checkAndApproveItems(),
  }),
  requestRecord({
    id: 'req-6',
    code: 'REQ-0147',
    submittedAt: '2026-03-10T07:55',
    status: 'pending',
    scope: 'in-club',
    urgent: true,
    borrower: borrowers.mangkhut,
    borrowDate: '2026-03-10',
    returnDate: '2026-03-11',
    activityName: 'สัมภาษณ์ศิษย์เก่า',
    policy: inClubPolicy(1, 1),
    items: [
      { id: 'au-003', name: 'ไมโครโฟนไร้สาย', code: 'AU-003', trackingType: 'trackable', requestedQuantity: 1, availableQuantity: 2, reservedQuantity: 0, damagedQuantity: 0 },
    ],
  }),
  requestRecord({
    id: 'req-7',
    code: 'REQ-0148',
    submittedAt: '2026-03-10T09:15',
    status: 'pending',
    scope: 'cross-club',
    urgent: false,
    borrower: borrowers.kluay,
    borrowDate: '2026-03-12',
    returnDate: '2026-03-13',
    activityName: 'ถ่ายวิดีโอแนะนำชมรม',
    policy: crossClubPolicy('ชมรมคอมพิวเตอร์', 1, 3),
    items: [
      { id: 'lt-001', name: 'ไฟสตูดิโอ LED', code: 'LT-001', trackingType: 'pool', requestedQuantity: 2, availableQuantity: 3, reservedQuantity: 0, damagedQuantity: 0 },
      { id: 'dc-002', name: 'ขาตั้งกล้อง Manfrotto', code: 'DC-002', trackingType: 'pool', requestedQuantity: 1, availableQuantity: 6, reservedQuantity: 1, damagedQuantity: 0 },
    ],
  }),
  requestRecord({
    id: 'req-8',
    code: 'REQ-0140',
    submittedAt: '2026-03-08T09:30',
    status: 'rejected',
    decidedAt: '2026-03-09T11:00',
    rejection: { reason: 'อุปกรณ์ไม่ว่างในช่วงเวลา', details: 'อุปกรณ์ไม่ว่างในช่วงเวลา' },
    scope: 'cross-club',
    urgent: false,
    borrower: borrowers.somo,
    borrowDate: '2026-03-11',
    returnDate: '2026-03-14',
    activityName: 'คอนเสิร์ตชมรมดนตรี',
    policy: somoPolicy,
    items: [
      { id: 'dc-003', name: 'กล้อง DSLR Canon EOS', code: 'DC-003', trackingType: 'trackable', requestedQuantity: 2, availableQuantity: 0, reservedQuantity: 5, damagedQuantity: 1 },
    ],
  }),
  requestRecord({
    id: 'req-9',
    code: 'REQ-0141',
    submittedAt: '2026-03-08T13:10',
    status: 'cancelled',
    decidedAt: '2026-03-09T18:10',
    scope: 'in-club',
    urgent: false,
    borrower: borrowers.tonkhao,
    borrowDate: '2026-03-13',
    returnDate: '2026-03-15',
    activityName: 'ถ่ายภาพทริปชมรม',
    policy: inClubPolicy(2, 1),
    items: [
      { id: 'lt-001', name: 'ไฟสตูดิโอ LED', code: 'LT-001', trackingType: 'pool', requestedQuantity: 1, availableQuantity: 3, reservedQuantity: 0, damagedQuantity: 0 },
    ],
  }),
]

function pickupItems(requestId: string): RequestedItem[] {
  const request = mockRequests.find((entry) => entry.id === requestId)
  return (request?.items ?? []).map(({ name, requestedQuantity, availableQuantity }) => ({
    name,
    requestedQuantity,
    availableQuantity,
  }))
}

/** The static part of the Dashboard (`1:236`); the pending counts are derived (see dashboardAfterHandovers). */
export const mockDashboard: Omit<DashboardSummary, 'pendingApprovalCount' | 'crossClubPendingCount'> = {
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
  // Round E: returns are not modelled yet (three fixed Figma rows).
  returnsToday: [
    { id: 'rt-1', borrowerName: 'มังคุด', time: '14.00' },
    { id: 'rt-2', borrowerName: 'มังคุด', time: '14.00' },
    { id: 'rt-3', borrowerName: 'มังคุด', time: '14.00' },
  ],
}
