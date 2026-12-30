import { clubs, getClubMembershipDecisions } from '../clubs/club-directory'
import { getDueLoans } from '../borrowing/home-summary'
import { getActivities, getRequestLocation } from '../borrowing/tracking'
import { getEquipment } from '../equipment/catalog'
import { getScoreCase, scoreCaseQuery } from '../reliability-score/score-data'

const readKey = 'eqmate-member-read-notifications'
export const noticeCategories = ['ทั้งหมด', 'คำขอ', 'ยืม–คืน', 'คะแนน'] as const
export type NoticeKind =
  'return' | 'overdue' | 'pickup' | 'partial' | 'request' | 'rejected' | 'cancelled' | 'score' | 'verified'
export type Notice = {
  id: string
  category: Exclude<(typeof noticeCategories)[number], 'ทั้งหมด'>
  meta: string
  title: string
  body: string
  to: string
  action: string
  kind: NoticeKind
  todo?: { title: string; time?: string; badge: string; note: string; quantity?: number }
  applicationClubId?: string
  verified?: boolean
  date?: string
}

export function getMemberNotices(scenario: string | null = null): Notice[] {
  const activities = getActivities()
  const loans: Notice[] = getDueLoans(activities)
    .filter((loan) => !loan.pendingInspection)
    .map((loan) => {
      const overdue = loan.countdown.tone === 'danger'
      const due = loan.heading.replace('คืน · ', '')
      const items = loan.items.map((item) => item.name).join(' · ')
      const quantity = loan.items.reduce((total, item) => total + item.remaining, 0)
      return {
        id: `return:${loan.id}:${loan.time}:${loan.items.map((item) => item.remaining).join(',')}`,
        category: 'ยืม–คืน',
        meta: loan.club,
        kind: overdue ? 'overdue' : 'return',
        title: overdue ? 'เกินกำหนดคืนอุปกรณ์แล้ว' : `ต้องคืนอุปกรณ์${due}`,
        body: `คืน ${items} ${quantity} ชิ้น ก่อน ${loan.time} น. ที่${loan.location}`,
        to: loan.returnTo,
        action: 'คืนของ',
        todo: {
          title: loan.title,
          time: loan.time,
          badge: overdue ? 'เกินกำหนด' : due,
          note: loan.countdown.label,
          quantity,
        },
      }
    })
  const requests: Notice[] = activities.flatMap(({ title, requests }) =>
    requests.map((request): Notice => {
      const verified = request.cancellation?.state === 'settled' && request.cancellation.verified
      const pickup = request.status === 'รอรับอุปกรณ์' || request.status === 'อนุมัติบางส่วน'
      const partial = request.status === 'อนุมัติบางส่วน'
      const rejected = request.status === 'ถูกปฏิเสธ'
      const cancelled = request.status === 'ยกเลิกแล้ว' || request.cancellation?.state === 'settled'
      return {
        id: `request:${request.id}:${request.status}:${request.revision ?? 0}`,
        category: 'คำขอ',
        meta: request.club,
        title: verified
          ? 'มีผลตรวจสอบจากชมรม'
          : request.cancellation?.state === 'settled'
            ? 'ยกเลิกคำขอแล้ว'
            : request.status,
        body: `${request.id} · ${title}${request.cancellation ? ' · ' + request.cancellation.reason : ''}`,
        to: `/member/borrowings/${request.id}`,
        action: verified ? 'ดูผลล่าสุด' : pickup ? 'ดูจุดรับ' : 'ดูคำขอ',
        verified,
        kind: verified
          ? 'verified'
          : rejected
            ? 'rejected'
            : cancelled
              ? 'cancelled'
              : partial
                ? 'partial'
                : pickup
                  ? 'pickup'
                  : 'request',
        todo: pickup
          ? {
              title: `ไปรับ${getEquipment(request.items[0]?.equipmentId)?.name ?? 'อุปกรณ์'}`,
              time: request.pickupUntil,
              badge: 'ไปรับได้',
              note: getRequestLocation(request),
              quantity: request.items.reduce((total, item) => total + item.quantity, 0),
            }
          : undefined,
      }
    }),
  )
  const scores: Notice[] = getScoreCase(scenario).events.map((event) => ({
    id: `score:${event.id}`,
    category: 'คะแนน',
    meta: event.reference,
    title: event.title,
    date: event.date,
    kind: 'score',
    body: `${event.detail} · ${event.impact}`,
    action: 'ดูรายละเอียดคะแนน',
    to: `/member/reliability-score/events/${event.id}${scoreCaseQuery(scenario)}`,
  }))
  const memberships: Notice[] = clubs.flatMap((club) =>
    getClubMembershipDecisions(club.id).map(({ decision, applicationId }): Notice => ({
      id: `membership:${club.id}:${applicationId}:${decision}`,
      category: 'คำขอ',
      meta: club.name,
      kind: decision === 'approved' ? 'pickup' : 'rejected',
      title: decision === 'approved' ? `เป็นสมาชิก${club.name}แล้ว` : `คำขอเข้า${club.name}ไม่ได้รับอนุมัติ`,
      body:
        decision === 'approved'
          ? 'คุณสามารถยืมอุปกรณ์ที่เปิดให้สมาชิกชมรมได้แล้ว'
          : 'ดูรายละเอียดชมรม หรือลองหาอุปกรณ์จากชมรมอื่น',
      to: `/member/notifications?application=${encodeURIComponent(club.id)}`,
      applicationClubId: club.id,
      action: 'ดูชมรม',
    })),
  )
  return [...loans, ...memberships, ...requests, ...scores]
}

export function readNoticeIds(): string[] {
  try {
    const value: unknown = JSON.parse(sessionStorage.getItem(readKey) ?? '[]')
    return Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string') : []
  } catch {
    return []
  }
}

export function markNoticesRead(ids: string[]) {
  const next = [...new Set([...readNoticeIds(), ...ids])]
  try {
    sessionStorage.setItem(readKey, JSON.stringify(next))
  } catch {
    /* The current view retains its read state. */
  }
  return next
}

export function unreadNotificationCount() {
  const read = new Set(readNoticeIds())
  return getMemberNotices().filter((notice) => !read.has(notice.id)).length
}
