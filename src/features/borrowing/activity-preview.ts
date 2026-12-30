import type { TrackedRequest } from './tracking'

export const activityTabs = [
  { key: 'approved', label: 'อนุมัติแล้ว' },
  { key: 'pending', label: 'รออนุมัติ' },
  { key: 'rejected', label: 'ถูกปฏิเสธ' },
] as const

export type ActivityTab = (typeof activityTabs)[number]['key']

const approvedStatuses = new Set<TrackedRequest['status']>([
  'อนุมัติบางส่วน',
  'รอรับอุปกรณ์',
  'กำลังยืม',
  'เกินกำหนด',
  'คืนบางส่วน',
  'รอตรวจสอบการยกเลิก',
  'รอพิจารณาการแก้ไข',
  'รอตรวจสอบปัญหา',
])

export function matchesTab(request: TrackedRequest, tab: ActivityTab) {
  if (tab === 'approved') return approvedStatuses.has(request.status)
  if (tab === 'pending') return request.status === 'รออนุมัติ'
  return request.status === 'ถูกปฏิเสธ'
}
