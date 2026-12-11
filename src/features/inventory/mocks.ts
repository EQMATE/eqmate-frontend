// MOCK DATA (implementation-plan OQ-A). The first three items and the summary are copied from
// Figma `1:2175`; the others exist only so search/filter/sort can be exercised.
// Detail fields: DC-001 copies the trackable ticket `1:5423`, MEM-010 the pool ticket and lots
// `1:5243`; detail fields of the other items are invented.
// Replace with the real inventory endpoints when the backend contract exists.
import micImage from './mock-images/mic.webp'
import sandiskImage from './mock-images/sandisk.webp'
import sonyImage from './mock-images/sony.webp'
import type { AssetUnit, EquipmentDetail, InventorySummary, Movement, UnitStatus } from './types'

const RECEIVED_2568 = 'รับ 5 ส.ค. 2568 · งบสโมสร'

function units(prefix: string, receivedLabel: string, statuses: Array<[UnitStatus, string?]>): AssetUnit[] {
  return statuses.map(([status, note], index) => ({
    id: `${prefix}${String(index + 1).padStart(3, '0')}`,
    status,
    receivedLabel,
    note,
  }))
}

export const mockInventorySummary: InventorySummary = {
  total: 120,
  available: 85,
  reservedOrBorrowed: 30,
  damaged: 5,
  outOfStockCount: 2,
}

/** Seed of the in-memory store; read and written only through store.ts. */
export const mockEquipment: EquipmentDetail[] = [
  {
    id: 'trk-dc-001',
    name: 'กล้อง Sony A7III',
    code: 'DC-001',
    trackingType: 'trackable',
    category: 'camera',
    imageUrl: sonyImage,
    quantity: 5,
    totalUnits: 5,
    availableUnits: 2,
    reservedUnits: 1,
    borrowedUnits: 2,
    damagedUnits: 0,
    repairUnits: 0,
    borrowCount: 42,
    createdAt: '2026-01-20',
    clubName: 'ชมรมถ่ายภาพ',
    unitLabel: 'ชิ้น',
    maxPerRequest: 1,
    maxDays: 7,
    sourceLabel: 'งบสโมสร 2568',
    addedLabel: '15 เม.ย. 2568',
    assetPrefix: 'CAM-',
    units: units('CAM-', RECEIVED_2568, [
      ['available'],
      ['reserved', 'ว่าง 14 มี.ค.'],
      ['borrowed', 'ว่าง 14 มี.ค.'],
      ['borrowed', 'ว่าง 15 มี.ค.'],
      ['available'],
    ]),
    openIssueCount: 0,
    reservedRequestCount: 1,
  },
  {
    id: 'trk-act-261127-02',
    name: 'สัมภาษณ์นักศึกษา',
    code: 'ACT-261127-02',
    trackingType: 'trackable',
    category: 'audio',
    imageUrl: micImage,
    quantity: 2,
    totalUnits: 2,
    availableUnits: 0,
    reservedUnits: 0,
    borrowedUnits: 2,
    damagedUnits: 0,
    repairUnits: 0,
    nextAvailableLabel: '16 มี.ค.',
    borrowCount: 18,
    createdAt: '2026-02-27',
    clubName: 'ชมรมถ่ายภาพ',
    unitLabel: 'ชิ้น',
    maxPerRequest: 2,
    maxDays: 3,
    sourceLabel: 'งบสโมสร 2569',
    addedLabel: '27 ก.พ. 2569',
    assetPrefix: 'MIC-',
    units: units('MIC-', 'รับ 27 ก.พ. 2569 · งบสโมสร', [
      ['borrowed', 'ว่าง 16 มี.ค.'],
      ['borrowed', 'ว่าง 16 มี.ค.'],
    ]),
    openIssueCount: 0,
    reservedRequestCount: 0,
  },
  {
    id: 'pool-mem-010',
    name: 'SanDisk Extreme PRO 64GB',
    code: 'MEM-010',
    trackingType: 'pool',
    category: 'other',
    imageUrl: sandiskImage,
    quantity: 3,
    totalUnits: 30,
    availableUnits: 25,
    reservedUnits: 3,
    borrowedUnits: 0,
    damagedUnits: 2,
    repairUnits: 0,
    borrowCount: 65,
    createdAt: '2026-01-10',
    clubName: 'ชมรมถ่ายภาพ',
    unitLabel: 'ตัว',
    maxPerRequest: 10,
    maxDays: 5,
    sourceLabel: 'งบสโมสร 2568',
    addedLabel: '5 ส.ค. 2568',
    conditionLabel: 'ดี',
    description: 'เมมโมรีการ์ด',
    lots: [
      { id: 'lot-a-2568', name: 'Lot A-2568', quantity: 12, receivedLabel: 'รับ 5 ส.ค. 2568 · งบสโมสร', unitPrice: 280 },
      { id: 'lot-b-2569', name: 'Lot B-2569', quantity: 8, receivedLabel: 'รับ 2 ก.พ. 2569 · บริจาค', unitPrice: null },
      { id: 'lot-c-2569', name: 'Lot C-2569', quantity: 10, receivedLabel: 'รับ 9 มี.ค. 2569 · งบสโมสร', unitPrice: 350 },
    ],
    openIssueCount: 0,
    reservedRequestCount: 1,
  },
  {
    id: 'trk-lt-004',
    name: 'ไฟ LED Godox SL60W',
    code: 'LT-004',
    trackingType: 'trackable',
    category: 'light',
    quantity: 4,
    totalUnits: 4,
    availableUnits: 3,
    reservedUnits: 0,
    borrowedUnits: 0,
    damagedUnits: 1,
    repairUnits: 0,
    borrowCount: 9,
    createdAt: '2026-02-02',
    clubName: 'ชมรมถ่ายภาพ',
    unitLabel: 'ชิ้น',
    maxPerRequest: 2,
    maxDays: 7,
    sourceLabel: 'บริจาค',
    addedLabel: '2 ก.พ. 2569',
    assetPrefix: 'LT-',
    units: units('LT-', 'รับ 2 ก.พ. 2569 · บริจาค', [['available'], ['available'], ['available'], ['damaged', 'ยังไม่ทราบ']]),
    openIssueCount: 0,
    reservedRequestCount: 0,
  },
  {
    id: 'pool-fn-002',
    name: 'เก้าอี้พับ',
    code: 'FN-002',
    trackingType: 'pool',
    category: 'furniture',
    quantity: 2,
    totalUnits: 40,
    availableUnits: 0,
    reservedUnits: 40,
    borrowedUnits: 0,
    damagedUnits: 0,
    repairUnits: 0,
    nextAvailableLabel: '20 มี.ค.',
    borrowCount: 30,
    createdAt: '2026-01-05',
    clubName: 'ชมรมถ่ายภาพ',
    unitLabel: 'ตัว',
    maxPerRequest: 20,
    maxDays: 3,
    sourceLabel: 'งบสโมสร 2569',
    addedLabel: '5 ม.ค. 2569',
    conditionLabel: 'ดี',
    lots: [
      { id: 'lot-fn-a', name: 'Lot A-2569', quantity: 20, receivedLabel: 'รับ 5 ม.ค. 2569 · งบสโมสร', unitPrice: null },
      { id: 'lot-fn-b', name: 'Lot B-2569', quantity: 20, receivedLabel: 'รับ 22 ม.ค. 2569 · งบสโมสร', unitPrice: null },
    ],
    openIssueCount: 0,
    reservedRequestCount: 2,
  },
]

/** MOCK: the signed-in staff in the seeded history rows. */
const MALAKO = 'มะละกอ'
const SOMKIAOWAN = 'ส้มเขียวหวาน'

type SeedRow = [
  itemId: string,
  date: string,
  time: string,
  type: Movement['type'],
  title: string,
  detail: string,
  actor: string,
  delta: number,
]

// Oldest first (insertion order). The MEM-010 rows follow Figma `1:6057` (drawn there as
// "เก้าอี้พับ CH-010"); the damage row's counts are shifted so they end at the current stock.
const seedRows: SeedRow[] = [
  ['pool-mem-010', '2026-03-05', '10:40', 'disposal', 'ตัดจำหน่าย · ซ่อมไม่ได้', 'ทั้งหมด 22→20', SOMKIAOWAN, -2],
  ['pool-mem-010', '2026-03-05', '11:00', 'repair', 'ซ่อมเสร็จ คืนเข้าพร้อมใช้', 'ชำรุด 2→1', SOMKIAOWAN, 1],
  ['trk-lt-004', '2026-03-07', '15:10', 'damage', 'ชำรุด · หลอดไฟไม่ติด', 'LT-004 · พร้อมใช้ 4→3 · ชำรุด 0→1', MALAKO, -1],
  ['pool-mem-010', '2026-03-08', '10:24', 'borrow', 'ส่งมอบ #TX001 · ส้มโอ', 'Lot A 12 · Lot B 8', MALAKO, -20],
  ['trk-dc-001', '2026-03-08', '13:00', 'borrow', 'ส่งมอบ #TX010 · ส้มโอ', 'CAM-003 · CAM-004', MALAKO, -2],
  ['pool-mem-010', '2026-03-09', '16:20', 'purchase', 'รับเข้า Lot C-2569', 'ทั้งหมด 20→30 · 350 บาท', MALAKO, 10],
  ['pool-mem-010', '2026-03-10', '09:30', 'return', 'คืน #TX001', 'พร้อมใช้ 8→26', MALAKO, 18],
  ['pool-mem-010', '2026-03-10', '14:05', 'damage', 'ชำรุด · ขาหัก', 'พร้อมใช้ 26→25 · ชำรุด 1→2', MALAKO, -1],
]

export const mockMovements: Movement[] = seedRows.map(
  ([itemId, date, time, type, title, detail, actor, delta], index) => ({
    id: `seed-${index + 1}`,
    itemId,
    type,
    title,
    detail,
    actor,
    date,
    time,
    quantity: Math.abs(delta),
    delta,
  }),
)
