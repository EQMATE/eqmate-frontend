import { staffCancellationEnabled } from './staff-cancellation'
import { getClubReturnPoint, getEquipment, photographyClub } from '../equipment/catalog'
import { readSubmissions } from './submission'
import type { RequestChange } from './request-changes'
import { readRequestChanges } from './request-changes'
import { reapplicationCase } from './booking'
import type { Booking } from './booking'

type RequestStatus =
  | 'คืนแล้ว'
  | 'รออนุมัติ'
  | 'อนุมัติบางส่วน'
  | 'รอรับอุปกรณ์'
  | 'ถูกปฏิเสธ'
  | 'เกินกำหนด'
  | 'คืนบางส่วน'
  | 'ยกเลิกแล้ว'
  | 'รอตรวจสอบการยกเลิก'
  | 'รอพิจารณาการแก้ไข'
  | 'กำลังยืม'
  | 'รอตรวจสอบปัญหา'

export type RequestPeriod = Pick<
  Extract<RequestChange, { kind: 'edit' }>,
  'day' | 'start' | 'returnDay' | 'end'
>

type Cancellation =
  | { state: 'pending'; reason: string }
  | { state: 'settled'; by?: 'club'; reason: string; releasedQuantity: number; verified: boolean; pendingCancelledAt?: number }

export type RequestReduction = {
  previous: number
  remaining: number
  released: number
  previousByItem: Record<string, number>
}

export type TrackedRequest = {
  id: string
  activityId: string
  club: string
  status: RequestStatus
  items: Booking[]
  revision?: number
  guarantor?: string
  location?: string
  evidence?: Extract<RequestChange, { kind: 'evidence' }>
  returns?: Extract<RequestChange, { kind: 'return' }>[]
  returned?: Record<string, number>
  inspection?: string
  detail?: string
  purpose?: string
  approvalNote?: string
  rejectionReason?: string
  rejectionReasons?: string[]
  rejectedAt?: number
  approved?: Record<string, number>
  approvedAt?: number
  /** The borrower took a partial approval as it is (see `partialChoiceDeadline`). */
  acceptedAt?: number
  pickupAssetCodes?: Record<string, string>
  pickupUntil?: string
  pickupInstructions?: string
  returnDay?: number
  proposedPeriod?: RequestPeriod
  reduction?: RequestReduction
  reductionHistory?: RequestReduction[]
  cancellation?: Cancellation
  pickup?: Extract<RequestChange, { kind: 'pickup' }>
  pickupRemainderCancellation?: Extract<RequestChange, { kind: 'pickup-remainder-cancellation' }>
  damageReport?: Extract<RequestChange, { kind: 'damage-report' }>
  clarification?: Extract<RequestChange, { kind: 'clarification' }>
  pickupIssue?: Extract<RequestChange, { kind: 'pickup-issue' }>
}

export type TrackedActivity = {
  id: string
  title: string
  reason?: string
  requests: TrackedRequest[]
}

const sampleTime = { day: 26, start: '09:00', end: '15:00' }

const pendingExample: TrackedActivity = {
  id: 'ACT-261126-01',
  title: 'บันทึกภาพกิจกรรมนักศึกษา',
  requests: [
    {
      id: 'TX-PH-002',
      activityId: 'ACT-261126-01',
      club: photographyClub,
      status: 'รออนุมัติ',
      items: [{ equipmentId: 'EQ-CAM-442', day: 26, start: '09:00', end: '15:00', quantity: 2 }],
    },
  ],
}

export function getRequestExample(
  requestId: string | undefined,
  scenario: string | null,
): TrackedActivity | undefined {
  const notice = requestId && scenario ? noticeExamples[requestId]?.[scenario] : undefined
  if (requestId && notice) return sampleActivity(requestId, notice)
  if (requestId !== 'TX-PH-002') return
  if (scenario === 'pending-request') return pendingExample
  if (scenario === 'rejected-request')
    return {
      ...pendingExample,
      requests: [
        {
          ...pendingExample.requests[0],
          status: 'ถูกปฏิเสธ',
          rejectionReasons: ['อุปกรณ์ไม่ว่างในช่วงเวลา'],
          rejectionReason: 'อุปกรณ์ไม่เพียงพอในช่วงเวลาที่ขอ',
          items: [
            { ...sampleTime, day: 25, equipmentId: 'EQ-CAM-442', quantity: 1 },
            { ...sampleTime, day: 25, equipmentId: 'EQ-SD-005', quantity: 2 },
          ],
        },
      ],
    }
}

const at = (time: string) => Date.parse(`2026-11-${time}:00+07:00`)

/** The states behind the demo notices, by request and then `?case=`. They never change stored data. */
const noticeExamples: Record<string, Record<string, Partial<TrackedRequest> & { title?: string }>> = {
  'TX-MU-006': {
    'member-cancelled': {
      status: 'ยกเลิกแล้ว',
      cancellation: {
        state: 'settled',
        reason: 'กิจกรรมถูกยกเลิก',
        releasedQuantity: 0,
        verified: false,
        pendingCancelledAt: at('14T10:15'),
      },
    },
  },
  'TX-MU-002': {
    'edit-pending': {
      status: 'รอพิจารณาการแก้ไข',
      proposedPeriod: { day: 28, start: '09:00', returnDay: 28, end: '15:00' },
    },
    'cancel-pending': {
      status: 'รอตรวจสอบการยกเลิก',
      cancellation: { state: 'pending', reason: 'กิจกรรมถูกยกเลิก' },
    },
  },
  'TX-PH-003': {
    'partial-pickup': {
      status: 'กำลังยืม',
      pickup: {
        kind: 'pickup',
        quantities: { 'EQ-CAM-442': 1, 'EQ-SD-005': 0 },
        photos: [],
        confirmedAt: at('24T09:00'),
        unreceived: 'missing',
      },
    },
    'lens-cap': {
      status: 'กำลังยืม',
      items: [{ equipmentId: 'EQ-LEN-002', day: 20, start: '09:00', end: '15:00', quantity: 1 }],
      returnDay: 22,
      approved: { 'EQ-LEN-002': 1 },
      pickupAssetCodes: { 'EQ-LEN-002': 'EQ-LEN-002' },
      pickup: {
        kind: 'pickup',
        quantities: { 'EQ-LEN-002': 1 },
        photos: [],
        confirmedAt: at('20T09:00'),
      },
      damageReport: {
        kind: 'damage-report',
        equipmentId: 'EQ-LEN-002',
        note: 'พบฝาปิดเลนส์หาย 1 ชิ้นเมื่อรับคืน',
        photos: [],
      },
    },
  },
  'TX-PH-007': {
    'damage-reported': {
      damageReport: {
        kind: 'damage-report',
        equipmentId: 'EQ-CAM-110',
        note: 'จอหลังกล้องมีเส้นสีขึ้น กดเมนูแล้วค้าง',
        photos: [getEquipment('EQ-CAM-110')?.image ?? ''],
      },
    },
    'review-pending': {
      damageReport: {
        kind: 'damage-report',
        equipmentId: 'EQ-TRI-003',
        note: 'ขาตั้งมีรอยขีดที่ขา',
        photos: [],
      },
      clarification: {
        kind: 'clarification',
        note: 'รอยนี้มีอยู่ก่อนรับของ ดูจากรูปตอนรับได้',
        photos: [],
      },
    },
  },
  'TX-HK-001': {
    'no-show-first': {
      title: 'ค่ายอาสาเดินป่า',
      club: 'ชมรมเดินป่า',
      location: 'ห้องชมรมเดินป่า อาคารกิจกรรม ชั้น 1',
      status: 'ยกเลิกแล้ว',
      items: [{ equipmentId: 'EQ-TNT-001', day: 19, start: '10:00', end: '15:00', quantity: 1 }],
      returnDay: 21,
    },
  },
}

function sampleActivity(
  requestId: string,
  { title = '', ...change }: (typeof noticeExamples)[string][string],
): TrackedActivity {
  const sample = sampleRequests.find((request) => request.id === requestId)
  const activity = sampleActivities.find(({ id }) => id === sample?.activityId)
  const request: TrackedRequest = {
    ...(sample ?? { id: requestId, activityId: requestId, club: photographyClub, status: 'รออนุมัติ', items: [] }),
    ...change,
  }
  return activity
    ? { ...activity, requests: [request] }
    : { id: request.activityId, title, requests: [request] }
}

const reductionExample: TrackedActivity = {
  id: 'ACT-DEMO-010',
  title: 'ตัวอย่างทดสอบ 10 → 5 ชิ้น',
  requests: [
    {
      id: 'TX-DEMO-010',
      activityId: 'ACT-DEMO-010',
      club: photographyClub,
      status: 'รอรับอุปกรณ์',
      items: [{ ...sampleTime, equipmentId: 'EQ-CAM-442', quantity: 10 }],
      approved: { 'EQ-CAM-442': 10 },
      pickupUntil: '10:00',
      detail: 'ขอ 10 · อนุมัติ 10 · สำรอง 10',
    },
  ],
}

const returnExamples: {
  id: string
  title: string
  assets: Record<string, string>
}[] = [
  { id: 'TX-HK-001', title: 'ถ่ายภาพกิจกรรมอาสา', assets: { 'EQ-CAM-110': 'EQ-CAM-006' } },
  {
    id: 'TX-HK-002',
    title: 'ค่ายอาสาดอยสุเทพ',
    assets: { 'EQ-CAM-110': 'EQ-CAM-007', 'EQ-LEN-002': 'EQ-LEN-002', 'EQ-TRI-003': 'EQ-TRI-003' },
  },
]

export function getReturnExample(requestId: string | undefined): TrackedActivity | undefined {
  const example = returnExamples.find(({ id }) => id === requestId)
  if (!example) return
  const { id, title, assets } = example
  const equipmentIds = Object.keys(assets)
  const quantities = Object.fromEntries(equipmentIds.map((equipmentId) => [equipmentId, 1]))
  return {
    id,
    title,
    requests: [{
      id,
      activityId: id,
      club: photographyClub,
      status: 'กำลังยืม',
      items: equipmentIds.map((equipmentId) => ({ ...sampleTime, day: 23, equipmentId, quantity: 1 })),
      returnDay: 24,
      approved: quantities,
      pickupAssetCodes: assets,
      pickup: { kind: 'pickup', quantities, photos: [], confirmedAt: Date.parse('2026-11-23T09:00:00+07:00') },
    }],
  }
}

const sampleRequests: TrackedRequest[] = [
  {
    id: 'TX-IV-001',
    activityId: 'ACT-DEMO-IV-001',
    club: 'ชมรมนักประดิษฐ์',
    status: 'ถูกปฏิเสธ',
    items: [{ ...sampleTime, day: 27, equipmentId: 'EQ-TOL-101', quantity: 1 }],
    rejectionReasons: ['อุปกรณ์ไม่ว่างในช่วงเวลา'],
    rejectionReason: 'ช่วงนั้นชมรมต้องใช้ของในงานแข่งขัน',
    rejectedAt: Date.parse('2026-11-23T09:12:00+07:00'),
  },
  ...(staffCancellationEnabled
    ? ([
        {
          id: 'TX-MU-007',
          activityId: 'ACT-DEMO-MU-007',
          club: 'ชมรมดนตรี',
          status: 'ยกเลิกแล้ว',
          items: [{ ...sampleTime, day: 30, equipmentId: 'EQ-SPK-012', quantity: 1 }],
          cancellation: {
            state: 'settled',
            by: 'club',
            reason: 'ต้องส่งของไปซ่อม',
            releasedQuantity: 0,
            verified: false,
            pendingCancelledAt: Date.parse('2026-11-17T11:20:00+07:00'),
          },
        },
      ] satisfies TrackedRequest[])
    : []),
  {
    id: 'TX-PH-012',
    activityId: 'ACT-DEMO-PH-012',
    club: photographyClub,
    status: 'รออนุมัติ',
    items: [{ ...sampleTime, day: 28, equipmentId: 'EQ-CAM-110', quantity: 1 }],
  },
  {
    id: 'TX-MU-006',
    activityId: 'ACT-DEMO-MU-006',
    club: 'ชมรมดนตรี',
    status: 'รออนุมัติ',
    items: [{ ...sampleTime, day: 29, equipmentId: 'EQ-SPK-012', quantity: 1 }],
  },
  {
    id: 'TX-PH-013',
    activityId: 'ACT-DEMO-PH-013',
    club: photographyClub,
    status: 'รออนุมัติ',
    items: [{ ...sampleTime, day: 30, equipmentId: 'EQ-TRI-003', quantity: 1 }],
  },
  {
    id: 'TX-PH-001',
    activityId: 'ACT-261126-00',
    club: photographyClub,
    status: 'คืนบางส่วน',
    items: [{ ...sampleTime, equipmentId: 'EQ-CAM-442', quantity: 3 }],
    detail: 'คืนแล้ว 2/3 ชิ้น · ค้าง 1 ชิ้น',
  },
  {
    id: 'TX-PH-003',
    activityId: 'ACT-261126-01',
    club: photographyClub,
    status: 'อนุมัติบางส่วน',
    items: [
      { ...sampleTime, equipmentId: 'EQ-CAM-442', quantity: 1 },
      { ...sampleTime, equipmentId: 'EQ-SD-005', quantity: 2 },
    ],
    approved: { 'EQ-CAM-442': 1, 'EQ-SD-005': 1 },
    approvedAt: Date.parse('2026-11-24T10:20:00+07:00'),
    pickupAssetCodes: { 'EQ-CAM-442': 'PH-BAT-001', 'EQ-SD-005': 'Lot PH-SD-2611' },
    pickupUntil: '10:00',
    pickupInstructions: 'รับเองที่ชั้นวาง A2 ห้องชมรมถ่ายภาพ',
    approvalNote: 'การ์ดหน่วยความจำมีจำนวนว่างไม่เพียงพอในช่วงเวลาที่ขอยืม',
    detail: 'ขอ 3 ชิ้น · อนุมัติ 2 ชิ้น',
  },
  {
    id: 'TX-MU-001',
    activityId: 'ACT-261126-01',
    club: 'ชมรมดนตรี',
    status: 'รออนุมัติ',
    items: [{ ...sampleTime, equipmentId: 'EQ-AUD-122', quantity: 1 }],
  },
  {
    id: 'TX-MU-002',
    activityId: 'ACT-261127-02',
    club: 'ชมรมดนตรี',
    status: 'รอรับอุปกรณ์',
    approved: { 'EQ-AUD-122': 1 },
    pickupAssetCodes: { 'EQ-AUD-122': 'MU-MIC-001' },
    pickupUntil: '10:00',
    items: [{ ...sampleTime, day: 27, equipmentId: 'EQ-AUD-122', quantity: 1 }],
  },
  {
    id: 'TX-PH-007',
    activityId: 'ACT-261126-00',
    club: photographyClub,
    status: 'กำลังยืม',
    items: [{ equipmentId: 'EQ-CAM-110', day: 24, start: '09:00', end: '15:00', quantity: 2 }],
    approved: { 'EQ-CAM-110': 2 },
    pickupAssetCodes: { 'EQ-CAM-110': 'EQ-CAM-004, EQ-CAM-005' },
    pickup: { kind: 'pickup', quantities: { 'EQ-CAM-110': 2 }, photos: [], confirmedAt: Date.parse('2026-11-24T09:00:00+07:00') },
    location: 'ห้องชมรมถ่ายภาพ อาคารกิจกรรม',
  },
  {
    id: 'TX-MU-003',
    activityId: 'ACT-261125-05',
    club: 'ชมรมดนตรี',
    status: 'กำลังยืม',
    items: [{ equipmentId: 'EQ-SPK-012', day: 25, start: '09:00', end: '12:00', quantity: 1 }],
    approved: { 'EQ-SPK-012': 1 },
    pickupAssetCodes: { 'EQ-SPK-012': 'EQ-SPK-012' },
    pickup: { kind: 'pickup', quantities: { 'EQ-SPK-012': 1 }, photos: [], confirmedAt: Date.parse('2026-11-25T09:00:00+07:00') },
    location: 'ห้องชมรมดนตรี อาคาร 30',
  },
  {
    id: reapplicationCase.originalId,
    activityId: reapplicationCase.activityId,
    club: photographyClub,
    status: 'ถูกปฏิเสธ',
    items: [{ ...sampleTime, day: 25, equipmentId: reapplicationCase.equipmentId, quantity: 1 }],
    detail: 'ขาตั้งกล้อง · ขอ 1 ชิ้น · อนุมัติ 0',
    rejectionReasons: ['อุปกรณ์ไม่ว่างในช่วงเวลา'],
    rejectionReason: 'ขาตั้งกล้องถูกจองเต็มในช่วง 25 พ.ย. 09:00–15:00 น.',
  },
]

const sampleActivities = [
  {
    id: 'ACT-DEMO-IV-001',
    title: 'ทำฉากละครเวที',
    reason: 'ใช้เจาะประกอบฉากละครเวทีของคณะ',
  },
  ...(staffCancellationEnabled
    ? [
        {
          id: 'ACT-DEMO-MU-007',
          title: 'งานเลี้ยงส่งรุ่นพี่',
          reason: 'ใช้ลำโพงเปิดเพลงและประกาศในงานเลี้ยงส่งรุ่นพี่',
        },
      ]
    : []),
  {
    id: 'ACT-DEMO-PH-012',
    title: 'ถ่ายภาพงานเปิดบ้าน',
    reason: 'ใช้ถ่ายภาพบรรยากาศและกิจกรรมในงานเปิดบ้าน',
  },
  {
    id: 'ACT-DEMO-MU-006',
    title: 'ซ้อมการแสดงบนเวที',
    reason: 'ใช้ลำโพงสำหรับซ้อมการแสดงบนเวที',
  },
  {
    id: 'ACT-DEMO-PH-013',
    title: 'ถ่ายวิดีโอแนะนำชมรม',
    reason: 'ใช้ขาตั้งกล้องสำหรับถ่ายวิดีโอแนะนำชมรม',
  },
  { id: 'ACT-261126-00', title: 'ถ่ายภาพกิจกรรมชมรม', reason: 'ใช้ถ่ายภาพกิจกรรมของชมรมภายในมหาวิทยาลัย' },
  {
    id: 'ACT-261126-01',
    title: 'บันทึกภาพกิจกรรมนักศึกษา',
    reason: 'ใช้ถ่ายภาพและบันทึกเสียงกิจกรรมนักศึกษาภายในมหาวิทยาลัย',
  },
  { id: 'ACT-261127-02', title: 'สัมภาษณ์นักศึกษา', reason: 'ใช้บันทึกเสียงสัมภาษณ์นักศึกษาภายในมหาวิทยาลัย' },
  { id: 'ACT-261125-05', title: 'ซ้อมดนตรีกลางแจ้ง', reason: 'ใช้ลำโพงซ้อมการแสดงดนตรีกลางแจ้งของชมรม' },
  {
    id: reapplicationCase.activityId,
    title: reapplicationCase.title,
    reason: reapplicationCase.reason,
  },
]

export function getActivities(includeReductionExample = false): TrackedActivity[] {
  const submissions = readSubmissions()
  const reapplications = submissions.filter((submission) =>
    submission.items.some((item) => item.reapplicationOf === reapplicationCase.originalId),
  )
  const activities = [
    ...submissions
      .filter((submission) => !reapplications.includes(submission))
      .map((submission): TrackedActivity => ({
        id: submission.id,
        title: submission.title,
        reason: submission.reason,
        requests: submission.requests.map((request) => ({
          ...request,
          activityId: submission.id,
          status: 'รออนุมัติ',
        })),
      })),
    ...sampleActivities.map((activity) => ({
      ...activity,
      requests: [
        ...sampleRequests.filter((request) => request.activityId === activity.id),
        ...(activity.id === reapplicationCase.activityId
          ? reapplications.flatMap((submission) =>
              submission.requests.map((request): TrackedRequest => ({
                ...request,
                activityId: activity.id,
                status: 'รออนุมัติ',
                detail: 'ส่งใหม่จาก TX-PH-004',
              })),
            )
          : []),
      ],
    })),
    ...(includeReductionExample ? [reductionExample] : []),
  ]
  const changes = readRequestChanges()
  const now = Date.now()
  return activities.map((activity) => ({
    ...activity,
    requests: activity.requests.map((request) =>
      applyRequestChanges(request, changes[request.id] ?? [], now),
    ),
  }))
}

function applyRequestChanges(
  request: TrackedRequest,
  changes: RequestChange[],
  now: number,
): TrackedRequest {
  let current = request
  for (const change of changes) {
    // Preserve demo pickup counts saved before TX-MU-002 used the correct microphone ID.
    const quantities =
      change.kind === 'pickup' || change.kind === 'reduce' ? change.quantities : undefined
    const legacyMusicCount =
      current.id === 'TX-MU-002' && quantities?.['EQ-AUD-122'] === undefined
        ? quantities?.['EQ-LEN-205']
        : undefined
    if (change.kind === 'approve') {
      const period = current.proposedPeriod
      const items = period
        ? current.items.map((item) => ({
            ...item,
            day: period.day,
            start: period.start,
            end: period.end,
          }))
        : current.items
      const partial = items.some((item) => change.quantities[item.equipmentId] < item.quantity)
      const count = items.reduce((sum, item) => sum + change.quantities[item.equipmentId], 0)
      current = {
        ...current,
        items,
        approved: change.quantities,
        location: change.location,
        status: partial ? 'อนุมัติบางส่วน' : 'รอรับอุปกรณ์',
        detail: `อนุมัติ ${count} ชิ้น`,
        proposedPeriod: undefined,
        returnDay: period?.returnDay ?? current.returnDay,
        pickupUntil: undefined,
        pickupInstructions: change.location,
        approvalNote: undefined,
      }
    } else if (change.kind === 'reject') {
      current = current.proposedPeriod
        ? {
            ...current,
            proposedPeriod: undefined,
            approvalNote: change.reason,
            status: current.items.some(
              (item) => current.approved?.[item.equipmentId] !== item.quantity,
            )
              ? 'อนุมัติบางส่วน'
              : 'รอรับอุปกรณ์',
          }
        : {
            ...current,
            status: 'ถูกปฏิเสธ',
            rejectionReason: change.reason,
            rejectionReasons: change.reasons,
            rejectedAt: change.at,
            detail: change.reason,
          }
    } else if (change.kind === 'evidence') {
      current = { ...current, evidence: change, detail: 'ส่งหลักฐานแล้ว · รอ Staff ยืนยันการส่งมอบ' }
    } else if (change.kind === 'return') {
      const returned = { ...current.returned }
      for (const [id, count] of Object.entries(change.quantities))
        returned[id] = (returned[id] ?? 0) + count
      const returns = [...(current.returns ?? []), change]
      const total = Object.values(returned).reduce((sum, n) => sum + n, 0)
      const remaining = pickupSummary(current).received - total
      current = {
        ...current,
        returned,
        returns,
        inspection: change.inspection,
        status: returns.some((batch) => batch.issue)
          ? 'รอตรวจสอบปัญหา'
          : remaining
            ? 'คืนบางส่วน'
            : 'คืนแล้ว',
        detail: `คืนแล้ว ${total} ชิ้น · ค้าง ${remaining} ชิ้น`,
      }
    } else if (change.kind === 'cancel') {
      const { reason, demoVerifiedAt } = change
      current =
        demoVerifiedAt !== undefined && now < demoVerifiedAt
          ? {
              ...current,
              status: 'รอตรวจสอบการยกเลิก',
              cancellation: { state: 'pending', reason },
            }
          : {
              ...current,
              status: 'ยกเลิกแล้ว',
              cancellation: {
                state: 'settled',
                reason,
                pendingCancelledAt: change.pendingCancelledAt,
                releasedQuantity: approvedQuantity(current),
                verified: demoVerifiedAt !== undefined,
              },
            }
    } else if (change.kind === 'pickup') {
      const pickup =
        legacyMusicCount === undefined
          ? change
          : { ...change, quantities: { 'EQ-AUD-122': legacyMusicCount } }
      const received = Object.values(pickup.quantities).reduce((sum, quantity) => sum + quantity, 0)
      current = { ...current, pickup, status: 'กำลังยืม', detail: `รับจริง ${received} ชิ้น` }
    } else if (change.kind === 'pickup-remainder-cancellation') {
      current = { ...current, pickupRemainderCancellation: change }
    } else if (change.kind === 'pickup-issue') {
      current = { ...current, pickupIssue: change, status: 'รอตรวจสอบปัญหา', detail: change.reason }
    } else if (change.kind === 'damage-report') {
      current = { ...current, damageReport: change }
    } else if (change.kind === 'clarification') {
      current = { ...current, clarification: change }
    } else if (change.kind === 'reduce') {
      const previous = approvedQuantity(current)
      const approved =
        legacyMusicCount === undefined ? change.quantities : { 'EQ-AUD-122': legacyMusicCount }
      const remaining = Object.values(approved).reduce((sum, quantity) => sum + quantity, 0)
      const released = previous - remaining
      const reduction = { previous, remaining, released, previousByItem: { ...current.approved } }
      current = {
        ...current,
        approved,
        reduction,
        reductionHistory: [...(current.reductionHistory ?? []), reduction],
        detail: `คืนยอดสำรอง ${released} ชิ้น`,
      }
    } else if (change.kind === 'accept') {
      current = { ...current, acceptedAt: change.at }
    } else if (change.kind === 'edit') {
      const { day, start, end, returnDay } = change
      if (current.approved) {
        current = {
          ...current,
          status: 'รอพิจารณาการแก้ไข',
          proposedPeriod: { day, start, end, returnDay },
        }
      } else if (current.status === 'รออนุมัติ') {
        current = {
          ...current,
          returnDay,
          purpose: change.purpose?.trim() ?? current.purpose,
          items: current.items.map((item) => ({
            ...item,
            day,
            start,
            end,
            quantity: change.quantities?.[item.equipmentId] ?? item.quantity,
          })),
        }
      }
    }
  }
  if (current.status === 'กำลังยืม' && isOverdue(current))
    current = { ...current, status: 'เกินกำหนด' }
  return { ...current, revision: changes.length }
}

export function getTrackedRequest(id?: string) {
  return getActivities(true)
    .flatMap((activity) => activity.requests)
    .find((request) => request.id === id)
}

export function formatRequestPeriod({ day, start, returnDay, end }: RequestPeriod) {
  if (day === returnDay) return `${day} พ.ย. ${start}–${end} น.`
  return `${day} พ.ย. ${start} น. ถึง ${returnDay} พ.ย. ${end} น.`
}

export function approvedQuantity(request: TrackedRequest) {
  return Object.values(request.approved ?? {}).reduce((sum, quantity) => sum + quantity, 0)
}

export function pickupSummary(request: TrackedRequest) {
  const received = Object.values(request.pickup?.quantities ?? {}).reduce(
    (sum, quantity) => sum + quantity,
    0,
  )
  const unreceived = Math.max(0, approvedQuantity(request) - received)
  return {
    received,
    released: request.pickup?.unreceived === 'voluntary' ? unreceived : 0,
    reserved: request.pickup?.unreceived === 'missing' ? unreceived : 0,
  }
}

export function getRequestLocation(request: TrackedRequest) {
  return request.location ?? getClubReturnPoint(getEquipment(request.items[0]?.equipmentId)?.club)
}

export function getPendingRequests() {
  return getActivities().flatMap((activity) =>
    activity.requests.filter(
      (request) => request.status === 'รออนุมัติ' || request.status === 'รอพิจารณาการแก้ไข',
    ),
  )
}

// The booking calendar and fixtures use November 2026, Bangkok time.
export const demoNow = Date.parse('2026-11-24T12:00:00+07:00')

export function canChangeRequest(request: TrackedRequest, now = demoNow) {
  const editable =
    request.status === 'รออนุมัติ' || request.status === 'อนุมัติบางส่วน' || request.status === 'รอรับอุปกรณ์'
  return (
    editable &&
    !request.evidence &&
    request.items.every(
      (item) =>
        Date.parse(`2026-11-${String(item.day).padStart(2, '0')}T${item.start}:00+07:00`) - now >=
        86_400_000,
    )
  )
}

const requestStart = (item: Booking) =>
  Date.parse(`2026-11-${String(item.day).padStart(2, '0')}T${item.start}:00+07:00`)

/**
 * A partial approval waits one day, or until pickup starts if that is sooner, for the borrower to take
 * it, take fewer pieces or cancel. Returns that deadline while the choice is open; after it, or once
 * chosen, returns undefined and the request goes on to pickup with the approved pieces.
 * TODO(backend): Staff must store the approval time, and the server must close the choice and remind.
 */
export function partialChoiceDeadline(request: TrackedRequest, now = demoNow) {
  if (
    request.status !== 'อนุมัติบางส่วน' ||
    request.approvedAt === undefined ||
    request.acceptedAt !== undefined ||
    request.reduction ||
    request.evidence
  )
    return undefined
  const deadline = Math.min(request.approvedAt + 86_400_000, ...request.items.map(requestStart))
  return now < deadline ? deadline : undefined
}

export function formatChoiceDeadline(deadline: number) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('th-TH', {
      timeZone: 'Asia/Bangkok',
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
      .formatToParts(deadline)
      .map(({ type, value }) => [type, value]),
  )
  return `${parts.weekday} ${parts.day} ${parts.month} ${parts.hour}:${parts.minute} น.`
}

export function isOverdue(request: TrackedRequest, now = demoNow) {
  return request.items.some((item) => {
    const due = String(request.returnDay ?? item.day).padStart(2, '0')
    return Date.parse(`2026-11-${due}T${item.end}:00+07:00`) < now
  })
}
