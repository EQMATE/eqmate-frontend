import {
  getActivities,
  getRequestLocation,
  isOverdue,
  type TrackedActivity,
} from '../borrowing/tracking'
import { getEquipment } from '../equipment/catalog'

export const cancellationHistoryFilter = 'ประวัติการยกเลิกคำขอ'

type Condition = 'ปกติ' | 'ชำรุด'

type LoanItem = {
  id: string
  name: string
  tracking?: string
  received: number
}

type ReturnEntry = {
  itemId: string
  quantity: number
  condition: Condition
}

type ReturnBatch = {
  receiptId?: string
  inspection?: string
  date: string
  time: string
  entries: ReturnEntry[]
}

type ReturnFixture = {
  requestId: string
  title: string
  club: string
  location: string
  due: string
  late?: boolean
  items: LoanItem[]
  batches: ReturnBatch[]
}

const fixtures: ReturnFixture[] = [
  {
    requestId: 'TX-MU-002',
    title: 'สัมภาษณ์นักศึกษา',
    club: 'ชมรมดนตรี',
    location: 'ห้องชมรมดนตรี อาคารกิจกรรม',
    due: '27 พ.ย. 2569 · 15:00 น.',
    late: true,
    items: [{ id: 'EQ-AUD-122', name: 'ไมโครโฟนไร้สาย', tracking: 'MU-MIC-001', received: 1 }],
    batches: [
      {
        date: '28 พ.ย. 2569',
        time: '15:00 น.',
        entries: [{ itemId: 'EQ-AUD-122', quantity: 1, condition: 'ปกติ' }],
      },
    ],
  },
  {
    requestId: 'TX-PH-003',
    title: 'บันทึกภาพกิจกรรมนักศึกษา',
    club: 'ชมรมถ่ายภาพ',
    location: 'ห้องชมรมถ่ายภาพ',
    due: '26 พ.ย. 2569 · 15:00 น.',
    late: true,
    items: [
      { id: 'EQ-CAM-442', name: 'แบตเตอรี่สำรองกล้อง', tracking: 'PH-BAT-001', received: 1 },
      { id: 'EQ-SD-005', name: 'การ์ดหน่วยความจำ', tracking: 'Lot PH-SD-2611', received: 1 },
    ],
    batches: [
      {
        receiptId: 'RT-PH-003-01',
        date: '27 พ.ย. 2569',
        time: '15:40 น.',
        entries: [{ itemId: 'EQ-CAM-442', quantity: 1, condition: 'ปกติ' }],
      },
      {
        receiptId: 'RT-PH-003-02',
        date: '27 พ.ย. 2569',
        time: '15:50 น.',
        entries: [{ itemId: 'EQ-SD-005', quantity: 1, condition: 'ชำรุด' }],
      },
    ],
  },
  {
    requestId: 'TX-MU-001',
    title: 'บันทึกภาพกิจกรรมนักศึกษา',
    club: 'ชมรมดนตรี',
    location: 'ห้องชมรมดนตรี อาคารกิจกรรม',
    due: '26 พ.ย. 2569 · 15:00 น.',
    items: [{ id: 'EQ-AUD-122', name: 'ไมโครโฟนไร้สาย', received: 1 }],
    batches: [
      {
        date: '26 พ.ย. 2569',
        time: '14:55 น.',
        entries: [{ itemId: 'EQ-AUD-122', quantity: 1, condition: 'ปกติ' }],
      },
    ],
  },
  {
    requestId: 'TX-PH-001',
    title: 'ถ่ายภาพกิจกรรมชมรม',
    club: 'ชมรมถ่ายภาพ',
    location: 'ห้องชมรมถ่ายภาพ อาคารกิจกรรม',
    due: '26 พ.ย. 2569 · 15:00 น.',
    items: [
      { id: 'EQ-CAM-004', name: 'Canon EOS 5D Mark IV', tracking: 'EQ-CAM-005', received: 2 },
      { id: 'EQ-TRI-102', name: 'ขาตั้งกล้อง', tracking: 'PH-TRI-001', received: 1 },
    ],
    batches: [
      {
        date: '26 พ.ย. 2569',
        time: '14:30 น.',
        entries: [{ itemId: 'EQ-CAM-004', quantity: 2, condition: 'ปกติ' }],
      },
    ],
  },
]

function describeReturn({ batches, items, ...fixture }: ReturnFixture) {
  const entries = batches.flatMap((batch) => batch.entries)
  const totalReceived = items.reduce((sum, item) => sum + item.received, 0)
  let remaining = totalReceived
  const receipts = batches.flatMap(({ receiptId, date, time, entries, inspection }, index) => {
    const quantity = entries.reduce((sum, entry) => sum + entry.quantity, 0)
    remaining -= quantity
    return receiptId
      ? [{ id: receiptId, number: index + 1, date, time, quantity, remaining, entries, inspection }]
      : []
  })
  const last = batches.at(-1)

  return {
    ...fixture,
    returnedAt: last ? `${last.date} · ${last.time}` : '',
    receipts,
    items: items.map((item) => {
      const returned = entries.filter((entry) => entry.itemId === item.id)
      const condition: Condition = returned.some((entry) => entry.condition === 'ชำรุด')
        ? 'ชำรุด'
        : 'ปกติ'
      return {
        ...item,
        returned: returned.reduce((sum, entry) => sum + entry.quantity, 0),
        condition,
      }
    }),
  }
}

export const returnHistory = fixtures.map(describeReturn)

export function currentLoans(activities: TrackedActivity[]) {
  return activities
    .flatMap(({ title, requests }) =>
      requests.flatMap((request) => {
        const first = request.items[0]
        if (
          !first ||
          request.status === 'คืนแล้ว' ||
          (!request.pickup && request.status !== 'คืนบางส่วน')
        )
          return []

        const pickup = request.pickup
        const items = pickup
          ? request.items.map(({ equipmentId: id }) => ({
              id,
              name: getEquipment(id)?.name ?? id,
              remaining: (pickup.quantities[id] ?? 0) - (request.returned?.[id] ?? 0),
            }))
          : (returnHistory
              .find((record) => record.requestId === request.id)
              ?.items.map((item) => ({
                id: item.id,
                name: item.name,
                remaining: item.received - item.returned,
              })) ?? [])
        const outstanding = items.filter((item) => item.remaining > 0)
        const day = request.returnDay ?? first.day
        const due = `${day} พ.ย. 2569 · ${first.end} น.`
        const to = `/member/borrowings/${request.id}/return`
        const overdue = request.status !== 'รอตรวจสอบปัญหา' && isOverdue(request)
        return [{ request, outstanding, overdue, day, time: first.end, loan: { title, due, to } }]
      }),
    )
    .sort(
      (a, b) =>
        Number(b.overdue) - Number(a.overdue) || a.day - b.day || a.time.localeCompare(b.time),
    )
}

export function getReturnHistory() {
  const live = getActivities().flatMap(({ title, requests }) =>
    requests.flatMap((request) => {
      const pickup = request.pickup
      if (!pickup || !request.returns?.length) return []
      const first = request.items[0]
      return [
        describeReturn({
          requestId: request.id,
          title,
          club: request.club,
          location: getRequestLocation(request),
          due: `${request.returnDay ?? first.day} พ.ย. 2569 · ${first.end} น.`,
          late: isOverdue(request),
          items: request.items.flatMap(({ equipmentId: id }) => {
            const received = pickup.quantities[id]
            return received
              ? [
                  {
                    id,
                    received,
                    name: getEquipment(id)?.name ?? id,
                    tracking: request.pickupAssetCodes?.[id],
                  },
                ]
              : []
          }),
          batches: request.returns.map(({ quantities, inspection, issue, at }, index) => ({
            receiptId: `RT-${request.id}-${index + 1}`,
            inspection,
            date: new Date(at).toLocaleDateString('th-TH', {
              dateStyle: 'medium',
              timeZone: 'Asia/Bangkok',
            }),
            time:
              new Date(at).toLocaleTimeString('th-TH', {
                timeStyle: 'short',
                timeZone: 'Asia/Bangkok',
              }) + ' น.',
            entries: Object.entries(quantities).flatMap(([itemId, quantity]) =>
              quantity > 0 ? [{ itemId, quantity, condition: issue ? 'ชำรุด' : 'ปกติ' }] : [],
            ),
          })),
        }),
      ]
    }),
  )
  return [
    ...live,
    ...returnHistory.filter(
      (record) => !live.some((entry) => entry.requestId === record.requestId),
    ),
  ]
}

export function getReturnReceipt(receiptId?: string) {
  for (const record of getReturnHistory()) {
    const receipt = record.receipts.find((entry) => entry.id === receiptId)
    if (receipt) return { record, receipt }
  }
}

export function returnSummary(record: (typeof returnHistory)[number]) {
  const received = record.items.reduce((sum, item) => sum + item.received, 0)
  const returned = record.items.reduce((sum, item) => sum + item.returned, 0)
  return {
    received,
    returned,
    remaining: received - returned,
    complete: received === returned,
    hasIssue: record.items.some((item) => item.condition === 'ชำรุด'),
  }
}
