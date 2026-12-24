// MOCK DATA (implementation-plan OQ-A). Replace with the real endpoints when the backend contract exists.
//
// - req-1 … req-3 are the approved Dashboard pickups (status `waiting`), built from `mockRequests` so
//   borrower, dates, items and approved quantities agree with the Dashboard card and the review page.
//   req-2 is 4 of 5 (Figma "อนุมัติบางส่วน (4/5)") and is the ส้มโอ / TX001 shown on `1:3452` and `1:6285`.
// - tx-004 … tx-006 (borrow 8/3) are past their release deadline (9/3 17:00): the no-show sweep releases
//   them on the first read (ไม่มารับ). tx-021 (borrow 9/3, deadline 10/3 17:00) is the one in its grace
//   period (รับของ · ไม่มารับ).
// - Active loans (request list "กำลังยืม", status `completed`): tx-007 … tx-009 (due 14/3), tx-010
//   (overdue: due 8/3, 2 items), tx-011 (due today 10/3, 2 items).
//   tx-015 (due 12/3) is the multi-lot pool loan (A4 paper from 2 lots + tape) for the หมด / source-lot tests.
// - History (request list "ประวัติ"): tx-012 no-show cancelled by staff (ไม่มารับ), tx-013 returned on time, tx-014 returned late.
// - Round E1 (plan §2.10 E0-Q2): the records behind the stock that the Figma stock screens show as held:
//   tx-016 / tx-017 borrow Sony DC-001 CAM-003 / CAM-004 (both due 14/3; Sony lends 1 per request);
//   tx-018 waits for pickup on 11/3 and reserves Sony CAM-002 + SanDisk MEM-010 ×3 (lot A);
//   tx-019 borrows ACT-261127-02 MIC-001/002 (due 16/3, the Figma "ว่าง 16 มี.ค."); tx-020 is the
//   returned MEM-010 loan behind the movement rows "ส่งมอบ / คืน #TX020" (Figma drew them as #TX001).
//   No new date is mock today or 15/3, so today's pickup / due-today / overdue counts and the calendar's
//   empty Sunday do not change.
// Item identity (round E0): every code is an inventory item (CH-010 = `pool-fn-002`), every unit id an inventory
// unit and every lot id an inventory lot of that item. Waiting and no-show records reserve, `completed`
// records borrow; features/inventory/mocks.ts holds the same counts (services/itemIdentity.test.ts).
// Every request code (REQ) and transaction code (TX) is unique across both mock sets.
import { MOCK_TODAY } from '../../services/mockToday'
import {
  addDays,
  daysBetween,
  formatNumericDate,
  formatNumericDateTime,
  formatThaiDate,
} from '../../utils/date'
import { maxApprovable } from './approval'
import type { Handover, HandoverItem, HandoverLot, HandoverUnit } from './handoverTypes'
import { mockBorrowers, mockRequests } from './mocks'

/** The mock "today" of the Figma list header (`1:1079`). */
export const MOCK_TODAY_LABEL = `${formatThaiDate(MOCK_TODAY).replace(' 25', ' ')} (วันนี้)`

const STAFF_NAME = 'มะละกอ หวานเจี๊ยบ'
const OWNER_CLUB = 'ชมรมถ่ายภาพ'
const LOCATION = 'ห้องพัสดุ สโมสร ชั้น 1'

/** MOCK: the signed-in staff and the fixed handover fields, for records created by the workflow service. */
export const MOCK_HANDOVER_DEFAULTS = {
  staffName: STAFF_NAME,
  approvedByName: 'มะละกอ',
  ownerClubName: OWNER_CLUB,
  location: LOCATION,
} as const

/**
 * Trackable units reserved by each waiting handover (request id → item code → units). The ids are the
 * inventory units of that item (features/inventory/mocks.ts): Canon DC-003 `EOS-`, AU-003 `WMIC-`.
 * Every handover holds its own units, so no unit is reserved twice.
 */
const reservedUnits: Record<string, Record<string, HandoverUnit[]>> = {
  'req-1': {
    'DC-003': [
      { id: 'EOS-001', condition: 'สภาพดี · เลนส์ครบ' },
      { id: 'EOS-002', condition: 'สภาพดี · แบตเตอรี่ 2 ก้อน' },
    ],
    'AU-003': [
      { id: 'WMIC-001', condition: 'สภาพดี' },
      { id: 'WMIC-002', condition: 'สภาพดี' },
    ],
  },
  'req-2': {
    'DC-003': [
      { id: 'EOS-003', condition: 'สภาพดี · เลนส์ครบ' },
      { id: 'EOS-004', condition: 'สภาพดี · แบตเตอรี่ 2 ก้อน' },
    ],
  },
  'req-3': {
    'DC-003': [
      { id: 'EOS-005', condition: 'สภาพดี' },
      { id: 'EOS-006', condition: 'สภาพดี' },
    ],
  },
}

/**
 * The inventory lots the seeded records take from, by borrowing code (oldest first). `id` is the
 * inventory lot id (the source lot of E-Q7). Only names and dates are copied here: the pickup screen
 * reads the live lots and their stock from the inventory store (services/staffWorkflow.ts).
 * CH-010 is the inventory chair `pool-fn-002`.
 */
const poolLots: Record<string, Omit<HandoverLot, 'quantity'>[]> = {
  'DC-002': [
    { id: 'lot-dc002-a', name: 'Lot A-2568', receivedLabel: '5/8/2568' },
    { id: 'lot-dc002-b', name: 'Lot B-2569', receivedLabel: '2/2/2569' },
  ],
  'LT-001': [{ id: 'lot-lt001-a', name: 'Lot A-2568', receivedLabel: '5/8/2568' }],
  'CH-010': [
    { id: 'lot-fn-a', name: 'Lot A-2569', receivedLabel: '5/1/2569' },
    { id: 'lot-fn-b', name: 'Lot B-2569', receivedLabel: '22/1/2569' },
  ],
  'OF-001': [
    { id: 'lot-of001-a', name: 'Lot A-2568', receivedLabel: '5/8/2568' },
    { id: 'lot-of001-b', name: 'Lot B-2569', receivedLabel: '2/2/2569' },
  ],
  'OF-002': [{ id: 'lot-of002-a', name: 'Lot A-2569', receivedLabel: '2/2/2569' }],
  'MEM-010': [
    { id: 'lot-a-2568', name: 'Lot A-2568', receivedLabel: '5/8/2568' },
    { id: 'lot-b-2569', name: 'Lot B-2569', receivedLabel: '2/2/2569' },
    { id: 'lot-c-2569', name: 'Lot C-2569', receivedLabel: '9/3/2569' },
  ],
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

function fromRequest(
  requestId: string,
  extra: Pick<Handover, 'code' | 'receiptCode' | 'pickupTime'>,
): Handover {
  const request = mockRequests.find((entry) => entry.id === requestId)!
  const items = request.items.map((item): HandoverItem => {
    const approvedQuantity = request.approvedQuantities?.[item.id] ?? maxApprovable(item)
    const base = { code: item.code, name: item.name, approvedQuantity }
    return item.trackingType === 'trackable'
      ? {
          ...base,
          trackingType: 'trackable',
          units: reservedUnits[requestId][item.code].slice(0, approvedQuantity),
        }
      : // Reserved from the oldest lot, as the workflow service allocates (staff may change it at pickup).
        {
          ...base,
          trackingType: 'pool',
          lots: [{ ...poolLots[item.code][0], quantity: approvedQuantity }],
        }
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

/**
 * One pool line of a seeded record. `fromLots` names the source lot(s) by inventory lot id (lot id →
 * quantity); by default everything comes from the item's first lot.
 */
function poolItem(
  code: string,
  name: string,
  quantity: number,
  fromLots?: Record<string, number>,
): HandoverItem {
  const taken = fromLots ?? { [poolLots[code][0].id]: quantity }
  return {
    code,
    name,
    approvedQuantity: quantity,
    trackingType: 'pool',
    lots: poolLots[code]
      .filter((lot) => taken[lot.id] !== undefined)
      .map((lot) => ({ ...lot, quantity: taken[lot.id] })),
  }
}

/** One trackable line of a seeded record: the inventory units it holds. */
function unitItem(code: string, name: string, ids: string[]): HandoverItem {
  return {
    code,
    name,
    approvedQuantity: ids.length,
    trackingType: 'trackable',
    units: ids.map((id) => ({ id, condition: 'สภาพดี' })),
  }
}

type SeedInput = {
  id: string
  code: string
  requestCode: string
  status: 'waiting' | 'completed' | 'cancelled' | 'returned'
  borrower: Handover['borrower']
  items: HandoverItem[]
  borrowDate: string
  returnDate: string
  /** Set for `returned` (every seeded return came back ปกติ: คืนแล้ว). */
  returnedDate?: string
  activityName?: string
  pickupTime?: string
}

/** A past record: submitted two days and approved one day before the pickup date. */
function seed({
  id,
  code,
  requestCode,
  status,
  borrower,
  items,
  borrowDate,
  returnDate,
  returnedDate,
  activityName = 'กิจกรรมชมรม',
  pickupTime = '10:00',
}: SeedInput): Handover {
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
    activityName,
    location: LOCATION,
    ...dateFields(borrowDate, returnDate),
    durationDays: daysBetween(borrowDate, returnDate),
    pickupTime,
    submittedLabel: `${formatNumericDate(addDays(borrowDate, -2))} 14:20`,
    approvedLabel: `${formatNumericDate(addDays(borrowDate, -1))} 15:00`,
    approvedByName: 'มะละกอ',
    requestedTotal: items.reduce((sum, item) => sum + item.approvedQuantity, 0),
    items,
    staffName: STAFF_NAME,
    ...(handedOver && {
      handedOver: {
        date: formatNumericDate(borrowDate),
        time: '10:24:18',
        receiverTime: '10:24:41',
        photos: [null, null],
      },
    }),
    // Every seeded cancel is a staff-cancelled no-show (U-3: reads ไม่มารับ).
    ...(status === 'cancelled'
      ? { cancelledAt: addDays(borrowDate, 1), cancelReason: 'no-show' as const }
      : {}),
    ...(returnedDate ? { returned: { date: returnedDate, outcome: 'returned' as const } } : {}),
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
const PAPER = { code: 'OF-001', name: 'กระดาษ A4' }
const TAPE = { code: 'OF-002', name: 'เทปพันสายไฟ' }
const somchai = borrower(mockBorrowers.somchai)
const SONY = { code: 'DC-001', name: 'กล้อง Sony A7III' }
const MIC = { code: 'ACT-261127-02', name: 'สัมภาษณ์นักศึกษา' }
const SANDISK = { code: 'MEM-010', name: 'SanDisk Extreme PRO 64GB' }

// Past pickups: the appointment is the day they were handed over.
const PAST = { borrowDate: '2026-03-09', returnDate: '2026-03-14' }
/** Never collected, release deadline already passed. */
const EXPIRED = { borrowDate: '2026-03-08', returnDate: '2026-03-14' }

/** Mutable in-memory store: confirm / cancel change `status` (see handoverApi.ts). */
export const mockHandovers: Handover[] = [
  fromRequest('req-1', { code: 'TX002', receiptCode: 'HO-20690311-06', pickupTime: '08:00' }),
  fromRequest('req-2', { code: 'TX001', receiptCode: 'HO-20690311-07', pickupTime: '09:00' }),
  fromRequest('req-3', { code: 'TX003', receiptCode: 'HO-20690311-08', pickupTime: '14:00' }),
  // Borrow date 9/3: the window ended, the release deadline (10/3 17:00) has not passed.
  {
    ...fromRequest('req-10', { code: 'TX021', receiptCode: 'HO-20690309-31', pickupTime: '10:00' }),
    remindedAtLabel: '9/3/2569 08:00',
  },
  seed({
    id: 'tx-004',
    code: 'TX004',
    requestCode: 'REQ-0124',
    status: 'waiting',
    borrower: tonkhao,
    items: [poolItem(LED.code, LED.name, 2)],
    ...EXPIRED,
  }),
  seed({
    id: 'tx-005',
    code: 'TX005',
    requestCode: 'REQ-0125',
    status: 'waiting',
    borrower: lamyai,
    items: [poolItem(TRIPOD.code, TRIPOD.name, 1)],
    ...EXPIRED,
  }),
  seed({
    id: 'tx-006',
    code: 'TX006',
    requestCode: 'REQ-0126',
    status: 'waiting',
    borrower: somo,
    items: [poolItem(CHAIR.code, CHAIR.name, 10, { 'lot-fn-b': 10 })],
    ...EXPIRED,
  }),
  seed({
    id: 'tx-007',
    code: 'TX007',
    requestCode: 'REQ-0127',
    status: 'completed',
    borrower: somo,
    items: [poolItem(CHAIR.code, CHAIR.name, 20)],
    ...PAST,
  }),
  seed({
    id: 'tx-008',
    code: 'TX008',
    requestCode: 'REQ-0128',
    status: 'completed',
    borrower: tonkhao,
    items: [poolItem(TRIPOD.code, TRIPOD.name, 2)],
    ...PAST,
  }),
  seed({
    id: 'tx-009',
    code: 'TX009',
    requestCode: 'REQ-0129',
    status: 'completed',
    borrower: lamyai,
    items: [poolItem(LED.code, LED.name, 1)],
    ...PAST,
  }),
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
    items: [
      poolItem(TRIPOD.code, TRIPOD.name, 1, { 'lot-dc002-b': 1 }),
      poolItem(LED.code, LED.name, 2),
    ],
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
  // Multi-lot pool loan (round E0, Figma `1:1365` items): A4 paper 2 from lot A + 3 from lot B, tape 1.
  seed({
    id: 'tx-015',
    code: 'TX015',
    requestCode: 'REQ-0135',
    status: 'completed',
    borrower: somchai,
    items: [
      poolItem(PAPER.code, PAPER.name, 5, { 'lot-of001-a': 2, 'lot-of001-b': 3 }),
      poolItem(TAPE.code, TAPE.name, 1),
    ],
    borrowDate: '2026-03-09',
    returnDate: '2026-03-12',
  }),
  // ---- Round E1 (E0-Q2): records behind the Figma holds of Sony DC-001, ACT-261127-02 and MEM-010 ----
  seed({
    id: 'tx-016',
    code: 'TX016',
    requestCode: 'REQ-0136',
    status: 'completed',
    borrower: somo,
    items: [unitItem(SONY.code, SONY.name, ['CAM-003'])],
    borrowDate: '2026-03-08',
    returnDate: '2026-03-14',
  }),
  seed({
    id: 'tx-017',
    code: 'TX017',
    requestCode: 'REQ-0137',
    status: 'completed',
    borrower: lamyai,
    items: [unitItem(SONY.code, SONY.name, ['CAM-004'])],
    borrowDate: '2026-03-09',
    returnDate: '2026-03-14',
  }),
  seed({
    id: 'tx-018',
    code: 'TX018',
    requestCode: 'REQ-0138',
    status: 'waiting',
    borrower: tonkhao,
    items: [unitItem(SONY.code, SONY.name, ['CAM-002']), poolItem(SANDISK.code, SANDISK.name, 3)],
    borrowDate: '2026-03-11',
    returnDate: '2026-03-14',
  }),
  seed({
    id: 'tx-019',
    code: 'TX019',
    requestCode: 'REQ-0149',
    status: 'completed',
    borrower: kluay,
    items: [unitItem(MIC.code, MIC.name, ['MIC-001', 'MIC-002'])],
    borrowDate: '2026-03-09',
    returnDate: '2026-03-16',
    activityName: 'สัมภาษณ์นักศึกษา',
  }),
  seed({
    id: 'tx-020',
    code: 'TX020',
    requestCode: 'REQ-0150',
    status: 'returned',
    borrower: somo,
    items: [poolItem(SANDISK.code, SANDISK.name, 19, { 'lot-a-2568': 12, 'lot-b-2569': 7 })],
    borrowDate: '2026-03-08',
    returnDate: '2026-03-09',
    returnedDate: '2026-03-09',
  }),
]
