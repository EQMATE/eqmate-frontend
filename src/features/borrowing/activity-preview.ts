import { approvedQuantity, pickupSummary, type TrackedActivity, type TrackedRequest } from './tracking'

export const activityTabs = [
  { key: 'approved', label: 'อนุมัติแล้ว' },
  { key: 'pending', label: 'รออนุมัติ' },
  { key: 'rejected', label: 'ถูกปฏิเสธ' },
] as const

export type ActivityTab = typeof activityTabs[number]['key']

const approvedStatuses = new Set<TrackedRequest['status']>([
  'อนุมัติบางส่วน', 'รอรับอุปกรณ์', 'กำลังยืม', 'เกินกำหนด', 'คืนบางส่วน',
  'รอตรวจสอบการยกเลิก', 'รอพิจารณาการแก้ไข', 'รอตรวจสอบปัญหา',
])

function matchesTab(request: TrackedRequest, tab: ActivityTab) {
  if (tab === 'approved') return approvedStatuses.has(request.status)
  if (tab === 'pending') return request.status === 'รออนุมัติ'
  return request.status === 'ถูกปฏิเสธ'
}

export function getActivityPreview(activity: TrackedActivity, tab: ActivityTab) {
  const requests = activity.requests.filter((request) => matchesTab(request, tab))
  const request = requests[0]
  if (!request) return null

  const clubs = new Set(requests.map((entry) => entry.club)).size
  const count = `${requests.length} คำขอ · ${clubs === 1 ? request.club : `${clubs} ชมรม`}`
  let badge: string = request.status
  let detail: string = request.id
  let summary = count

  if (tab === 'pending') {
    const clubCount = new Set(activity.requests.map((entry) => entry.club)).size
    const partials = activity.requests.filter((entry) => entry.status === 'อนุมัติบางส่วน').length
    badge = `รอตรวจ ${clubs} ชมรม`
    summary = `${activity.requests.length} คำขอ · ${clubCount} ชมรม`
    detail = partials
      ? `${activity.requests.length} คำขอ · อนุมัติบางส่วน ${partials} · รออนุมัติ ${requests.length}`
      : `${request.id} · รออนุมัติ`
  } else if (tab === 'rejected') {
    if (request.id === 'TX-PH-004') detail = `${request.id} · อุปกรณ์ไม่เพียงพอ`
  } else if (request.returns?.length) {
    detail = `${request.id} · ${request.detail}`
  } else if (request.pickup) {
    const { received, reserved, released } = pickupSummary(request)
    badge = reserved ? 'รับบางส่วน' : 'กำลังยืม'
    summary = `อนุมัติแล้ว ${count}`
    detail = reserved ? `${request.id} · รับ ${received} ชิ้น · ${reserved} รอตรวจ`
      : released ? `${request.id} · รับ ${received} ชิ้น · คืนยอดสำรอง ${released} ชิ้น`
        : `${request.id} · รับอุปกรณ์แล้ว ${received} ชิ้น`
  } else if (request.status === 'อนุมัติบางส่วน') {
    const requested = request.items.reduce((total, item) => total + item.quantity, 0)
    summary = `อนุมัติแล้ว ${count}`
    detail = `${request.id} · อนุมัติ ${approvedQuantity(request)} จาก ${requested} ชิ้น`
  } else if (request.id === 'TX-PH-001') {
    // The Home frame shows this demo loan before the historical partial return.
    badge = 'กำลังยืม'
    detail = `${request.id} · รับอุปกรณ์แล้ว`
  } else if (request.status === 'รอรับอุปกรณ์') {
    badge = 'พร้อมรับอุปกรณ์'
    detail = `${request.id} · ${activity.title}`
  } else if (request.detail) {
    detail = `${request.id} · ${request.detail}`
  }

  return { id: activity.id, title: activity.title, request, badge, summary, detail }
}
