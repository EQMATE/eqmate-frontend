// MOCK DATA (implementation-plan OQ-A). Replace with the real endpoints when the backend contract exists.
//
// - req-1 … req-3 are the Dashboard pickups, built from `mockRequests` so borrower, dates and items agree
//   with the Dashboard card and the review page. Approved quantity = min(requested, available), so req-2
//   is 4 of 5 (Figma "อนุมัติบางส่วน (4/5)"). req-2 is the ส้มโอ / TX001 shown on `1:3452` and `1:6285`.
// - tx-004 copies the no-show screen `1:3679`; tx-005 … tx-009 are invented.
import { MOCK_TODAY } from '../../services/mockToday'
import { formatThaiDate } from '../../utils/date'
import { maxApprovable } from './approval'
import type { Handover, HandoverItem, HandoverLot, HandoverUnit } from './handoverTypes'
import { mockRequests } from './mocks'

/** The mock "today" of the Figma list header (`1:1079`). */
export const MOCK_TODAY_LABEL = `${formatThaiDate(MOCK_TODAY).replace(' 25', ' ')} (วันนี้)`

const STAFF_NAME = 'มะละกอ หวานเจี๊ยบ'
const OWNER_CLUB = 'ชมรมถ่ายภาพ'
const LOCATION = 'ห้องพัสดุ สโมสร ชั้น 1'

const units: Record<string, HandoverUnit[]> = {
  'DC-003': [
    { id: 'CAM-001', condition: 'สภาพดี · เลนส์ครบ' },
    { id: 'CAM-002', condition: 'สภาพดี · แบตเตอรี่ 2 ก้อน' },
    { id: 'CAM-003', condition: 'สภาพดี' },
  ],
  'AU-003': [
    { id: 'MIC-001', condition: 'สภาพดี' },
    { id: 'MIC-002', condition: 'สภาพดี' },
  ],
}

const lots: Record<string, Omit<HandoverLot, 'quantity'>[]> = {
  'DC-002': [
    { id: 'Lot A-2568', receivedLabel: '5/8/2568', remaining: 4 },
    { id: 'Lot B-2569', receivedLabel: '2/2/2569', remaining: 2 },
  ],
}

/** Takes the oldest lot first. */
function allocate(code: string, quantity: number): HandoverLot[] {
  let left = quantity
  return (lots[code] ?? []).map((lot) => {
    const taken = Math.min(left, lot.remaining)
    left -= taken
    return { ...lot, quantity: taken }
  })
}

function fromRequest(
  requestId: string,
  extra: Pick<Handover, 'code' | 'receiptCode' | 'pickupTime' | 'approvedLabel'>,
): Handover {
  const request = mockRequests.find((entry) => entry.id === requestId)!
  const items = request.items.map((item): HandoverItem => {
    const base = { code: item.code, name: item.name, approvedQuantity: maxApprovable(item) }
    return item.trackingType === 'trackable'
      ? { ...base, trackingType: 'trackable', units: units[item.code].slice(0, base.approvedQuantity) }
      : { ...base, trackingType: 'pool', lots: allocate(item.code, base.approvedQuantity) }
  })
  return {
    ...extra,
    id: requestId,
    status: 'waiting',
    borrower: {
      id: request.borrower.id,
      name: request.borrower.name,
      studentId: request.borrower.studentId,
      clubName: request.borrower.clubName,
    },
    ownerClubName: OWNER_CLUB,
    requestCode: request.code,
    crossClub: request.scope === 'cross-club',
    activityName: request.activityName,
    location: LOCATION,
    borrowDateLabel: request.borrowDateLabel,
    returnDateLabel: request.returnDateLabel,
    durationDays: request.durationDays,
    submittedLabel: request.submittedLabel,
    approvedByName: 'มะละกอ',
    requestedTotal: request.items.reduce((sum, item) => sum + item.requestedQuantity, 0),
    items,
    staffName: STAFF_NAME,
  }
}

/** Whole days between two "d/m/yyyy" labels of the same month (the mock periods never cross a month). */
function daysBetween(from: string, to: string): number {
  return Number(to.split('/')[0]) - Number(from.split('/')[0])
}

const SEEDED_BORROW_LABEL = '9/3/2569'
const SEEDED_RETURN_LABEL = '14/3/2569'

function seed(
  id: string,
  code: string,
  status: 'no-show' | 'completed',
  borrower: Handover['borrower'],
  item: { code: string; name: string; quantity: number },
): Handover {
  return {
    id,
    code,
    // 14 and up, so they never collide with the Figma receipt (-07) or the other pickups.
    receiptCode: `HO-20690309-${10 + Number(code.slice(2))}`,
    status,
    borrower,
    ownerClubName: OWNER_CLUB,
    requestCode: `REQ-0${130 + Number(code.slice(2))}`,
    crossClub: borrower.clubName !== OWNER_CLUB,
    activityName: 'กิจกรรมชมรม',
    location: LOCATION,
    // Past pickups: the appointment is the day they were handed over / flagged no-show (9/3).
    borrowDateLabel: SEEDED_BORROW_LABEL,
    returnDateLabel: SEEDED_RETURN_LABEL,
    durationDays: daysBetween(SEEDED_BORROW_LABEL, SEEDED_RETURN_LABEL),
    pickupTime: '10:00',
    // Seeded records are past events: they stay in order and end by the mock today.
    submittedLabel: '7/3/2569 14:20',
    approvedLabel: '8/3/2569 15:00',
    approvedByName: 'มะละกอ',
    requestedTotal: item.quantity,
    items: [
      {
        code: item.code,
        name: item.name,
        approvedQuantity: item.quantity,
        trackingType: 'pool',
        lots: [{ id: 'Lot A-2568', receivedLabel: '5/8/2568', remaining: item.quantity, quantity: item.quantity }],
      },
    ],
    staffName: STAFF_NAME,
    ...(status === 'completed'
      ? { handedOver: { date: '9/3/2569', time: '10:24:18', receiverTime: '10:24:41', photos: [null, null] } }
      : {
          noShow: {
            remindedAtLabel: '9/3/2569 08:00',
            deadlineLabel: '9/3/2569 10:00',
            flaggedAtLabel: '10/3/2569 10:00',
            overdueLabel: '26 ชม. 14 นาที',
          },
        }),
  }
}

const tonkhao = { id: 'b-tonkhao', name: 'ต้นข้าว', studentId: '650610123', clubName: 'ชมรมถ่ายภาพ' }
const lamyai = { id: 'b-lamyai', name: 'ลำไย', studentId: '660610811', clubName: 'ชมรมถ่ายภาพ' }
const somo = { id: 'b-somo', name: 'ส้มโอ', studentId: '660610999', clubName: 'ชมรมดนตรี' }

/** Mutable in-memory store: confirm / cancel change `status` (see handoverApi.ts). */
export const mockHandovers: Handover[] = [
  fromRequest('req-1', { code: 'TX002', receiptCode: 'HO-20690311-06', pickupTime: '08:00', approvedLabel: '9/3/2569 16:30' }),
  fromRequest('req-2', { code: 'TX001', receiptCode: 'HO-20690311-07', pickupTime: '09:00', approvedLabel: '10/3/2569 09:42' }),
  fromRequest('req-3', { code: 'TX003', receiptCode: 'HO-20690311-08', pickupTime: '14:00', approvedLabel: '10/3/2569 10:05' }),
  seed('tx-004', 'TX004', 'no-show', tonkhao, { code: 'LT-001', name: 'ไฟสตูดิโอ LED', quantity: 2 }),
  seed('tx-005', 'TX005', 'no-show', lamyai, { code: 'DC-002', name: 'ขาตั้งกล้อง Manfrotto', quantity: 1 }),
  seed('tx-006', 'TX006', 'no-show', somo, { code: 'CH-010', name: 'เก้าอี้พับ', quantity: 10 }),
  seed('tx-007', 'TX007', 'completed', somo, { code: 'CH-010', name: 'เก้าอี้พับ', quantity: 20 }),
  seed('tx-008', 'TX008', 'completed', tonkhao, { code: 'DC-002', name: 'ขาตั้งกล้อง Manfrotto', quantity: 2 }),
  seed('tx-009', 'TX009', 'completed', lamyai, { code: 'LT-001', name: 'ไฟสตูดิโอ LED', quantity: 1 }),
]
