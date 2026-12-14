// MOCK DATA (implementation-plan OQ-A). Replace with the real endpoints when the backend contract exists.
//
// - req-1 … req-3 are the approved Dashboard pickups (status `waiting`), built from `mockRequests` so
//   borrower, dates, items and approved quantities agree with the Dashboard card and the review page.
//   req-2 is 4 of 5 (Figma "อนุมัติบางส่วน (4/5)") and is the ส้มโอ / TX001 shown on `1:3452` and `1:6285`.
// - tx-004 copies the no-show screen `1:3679`; tx-004 … tx-006 are no-shows (รับของ · ไม่มารับ).
// - Active loans (request list "กำลังยืม", status `completed`): tx-007 … tx-009 (due 14/3), tx-010
//   (overdue: due 8/3, 2 items), tx-011 (due today 10/3, 2 items).
// - History (request list "ประวัติ"): tx-012 no-show cancelled, tx-013 returned on time, tx-014 returned late.
// Round D seeds only use LT-001 / DC-002 for the new loans, so the stock calendar mappings are unchanged.
// Every request code (REQ) and transaction code (TX) is unique across both mock sets.
import { MOCK_TODAY } from '../../services/mockToday'
import { addDays, daysBetween, formatNumericDate, formatNumericDateTime, formatThaiDate } from '../../utils/date'
import { maxApprovable } from './approval'
import type { Handover, HandoverItem, HandoverLot, HandoverUnit } from './handoverTypes'
import { mockBorrowers, mockRequests } from './mocks'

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

function borrower(entry: Handover['borrower']): Handover['borrower'] {
  return { id: entry.id, name: entry.name, studentId: entry.studentId, clubName: entry.clubName }
}

function dateFields(borrowDate: string, returnDate: string) {
  return {
    borrowDate,
    returnDate,
    borrowDateLabel: formatNumericDate(borrowDate),
    returnDateLabel: formatNumericDate(returnDate),
  }
}

function fromRequest(requestId: string, extra: Pick<Handover, 'code' | 'receiptCode' | 'pickupTime'>): Handover {
  const request = mockRequests.find((entry) => entry.id === requestId)!
  const items = request.items.map((item): HandoverItem => {
    const approvedQuantity = request.approvedQuantities?.[item.id] ?? maxApprovable(item)
    const base = { code: item.code, name: item.name, approvedQuantity }
    return item.trackingType === 'trackable'
      ? { ...base, trackingType: 'trackable', units: units[item.code].slice(0, approvedQuantity) }
      : { ...base, trackingType: 'pool', lots: allocate(item.code, approvedQuantity) }
  })
  return {
    ...extra,
    id: requestId,
    status: 'waiting',
    borrower: borrower(request.borrower),
    ownerClubName: OWNER_CLUB,
    requestCode: request.code,
    crossClub: request.scope === 'cross-club',
    activityName: request.activityName,
    location: LOCATION,
    ...dateFields(request.borrowDate, request.returnDate),
    durationDays: request.durationDays,
    submittedLabel: request.submittedLabel,
    approvedLabel: request.decidedAt ? formatNumericDateTime(request.decidedAt) : '',
    approvedByName: 'มะละกอ',
    requestedTotal: request.items.reduce((sum, item) => sum + item.requestedQuantity, 0),
    items,
    staffName: STAFF_NAME,
  }
}

/** One pool line taken from a single lot. */
function poolItem(code: string, name: string, quantity: number): HandoverItem {
  return {
    code,
    name,
    approvedQuantity: quantity,
    trackingType: 'pool',
    lots: [{ id: 'Lot A-2568', receivedLabel: '5/8/2568', remaining: quantity, quantity }],
  }
}

type SeedInput = {
  id: string
  code: string
  requestCode: string
  status: 'no-show' | 'completed' | 'cancelled' | 'returned'
  borrower: Handover['borrower']
  items: HandoverItem[]
  borrowDate: string
  returnDate: string
  /** Set for `returned`. */
  returnedDate?: string
}

/** A past record: submitted two days and approved one day before the pickup date. */
function seed({ id, code, requestCode, status, borrower, items, borrowDate, returnDate, returnedDate }: SeedInput): Handover {
  const n = Number(code.slice(2))
  const handedOver = status === 'completed' || status === 'returned'
  return {
    id,
    code,
    // 14 and up, so they never collide with the Figma receipt (-07) or the other pickups.
    receiptCode: `HO-20690309-${10 + n}`,
    status,
    borrower,
    ownerClubName: OWNER_CLUB,
    requestCode,
    crossClub: borrower.clubName !== OWNER_CLUB,
    activityName: 'กิจกรรมชมรม',
    location: LOCATION,
    ...dateFields(borrowDate, returnDate),
    durationDays: daysBetween(borrowDate, returnDate),
    pickupTime: '10:00',
    submittedLabel: `${formatNumericDate(addDays(borrowDate, -2))} 14:20`,
    approvedLabel: `${formatNumericDate(addDays(borrowDate, -1))} 15:00`,
    approvedByName: 'มะละกอ',
    requestedTotal: items.reduce((sum, item) => sum + item.approvedQuantity, 0),
    items,
    staffName: STAFF_NAME,
    ...(handedOver
      ? { handedOver: { date: formatNumericDate(borrowDate), time: '10:24:18', receiverTime: '10:24:41', photos: [null, null] } }
      : {
          noShow: {
            remindedAtLabel: `${formatNumericDate(borrowDate)} 08:00`,
            deadlineLabel: `${formatNumericDate(borrowDate)} 10:00`,
            flaggedAtLabel: `${formatNumericDate(addDays(borrowDate, 1))} 10:00`,
            overdueLabel: '26 ชม. 14 นาที',
          },
        }),
    ...(status === 'cancelled' ? { cancelledAt: addDays(borrowDate, 1) } : {}),
    ...(returnedDate ? { returned: { date: returnedDate } } : {}),
  }
}

const tonkhao = borrower(mockBorrowers.tonkhao)
const lamyai = borrower(mockBorrowers.lamyai)
const somo = borrower(mockBorrowers.somo)
const mangkhut = borrower(mockBorrowers.mangkhut)
const kluay = borrower(mockBorrowers.kluay)

const LED = { code: 'LT-001', name: 'ไฟสตูดิโอ LED' }
const TRIPOD = { code: 'DC-002', name: 'ขาตั้งกล้อง Manfrotto' }
const CHAIR = { code: 'CH-010', name: 'เก้าอี้พับ' }

// Past pickups: the appointment is the day they were handed over / flagged no-show.
const PAST = { borrowDate: '2026-03-09', returnDate: '2026-03-14' }

/** Mutable in-memory store: confirm / cancel change `status` (see handoverApi.ts). */
export const mockHandovers: Handover[] = [
  fromRequest('req-1', { code: 'TX002', receiptCode: 'HO-20690311-06', pickupTime: '08:00' }),
  fromRequest('req-2', { code: 'TX001', receiptCode: 'HO-20690311-07', pickupTime: '09:00' }),
  fromRequest('req-3', { code: 'TX003', receiptCode: 'HO-20690311-08', pickupTime: '14:00' }),
  seed({ id: 'tx-004', code: 'TX004', requestCode: 'REQ-0124', status: 'no-show', borrower: tonkhao, items: [poolItem(LED.code, LED.name, 2)], ...PAST }),
  seed({ id: 'tx-005', code: 'TX005', requestCode: 'REQ-0125', status: 'no-show', borrower: lamyai, items: [poolItem(TRIPOD.code, TRIPOD.name, 1)], ...PAST }),
  seed({ id: 'tx-006', code: 'TX006', requestCode: 'REQ-0126', status: 'no-show', borrower: somo, items: [poolItem(CHAIR.code, CHAIR.name, 10)], ...PAST }),
  seed({ id: 'tx-007', code: 'TX007', requestCode: 'REQ-0127', status: 'completed', borrower: somo, items: [poolItem(CHAIR.code, CHAIR.name, 20)], ...PAST }),
  seed({ id: 'tx-008', code: 'TX008', requestCode: 'REQ-0128', status: 'completed', borrower: tonkhao, items: [poolItem(TRIPOD.code, TRIPOD.name, 2)], ...PAST }),
  seed({ id: 'tx-009', code: 'TX009', requestCode: 'REQ-0129', status: 'completed', borrower: lamyai, items: [poolItem(LED.code, LED.name, 1)], ...PAST }),
  seed({
    id: 'tx-010',
    code: 'TX010',
    requestCode: 'REQ-0130',
    status: 'completed',
    borrower: kluay,
    items: [poolItem(LED.code, LED.name, 1), poolItem(TRIPOD.code, TRIPOD.name, 2)],
    borrowDate: '2026-03-05',
    returnDate: '2026-03-08',
  }),
  seed({
    id: 'tx-011',
    code: 'TX011',
    requestCode: 'REQ-0131',
    status: 'completed',
    borrower: mangkhut,
    items: [poolItem(TRIPOD.code, TRIPOD.name, 1), poolItem(LED.code, LED.name, 2)],
    borrowDate: '2026-03-08',
    returnDate: '2026-03-10',
  }),
  seed({
    id: 'tx-012',
    code: 'TX012',
    requestCode: 'REQ-0132',
    status: 'cancelled',
    borrower: tonkhao,
    items: [poolItem(TRIPOD.code, TRIPOD.name, 1)],
    borrowDate: '2026-03-06',
    returnDate: '2026-03-08',
  }),
  seed({
    id: 'tx-013',
    code: 'TX013',
    requestCode: 'REQ-0133',
    status: 'returned',
    borrower: somo,
    items: [poolItem(LED.code, LED.name, 2)],
    borrowDate: '2026-03-02',
    returnDate: '2026-03-05',
    returnedDate: '2026-03-05',
  }),
  seed({
    id: 'tx-014',
    code: 'TX014',
    requestCode: 'REQ-0134',
    status: 'returned',
    borrower: lamyai,
    items: [poolItem(TRIPOD.code, TRIPOD.name, 1)],
    borrowDate: '2026-03-03',
    returnDate: '2026-03-06',
    returnedDate: '2026-03-07',
  }),
]
