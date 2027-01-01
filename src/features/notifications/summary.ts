import { clubs, getClubApplicationDate, getClubMembershipDecisions } from '../clubs/club-directory'
import { getDueLoans } from '../borrowing/home-summary'
import { getActivities, getRequestLocation } from '../borrowing/tracking'
import { readSubmissions } from '../borrowing/submission'
import { pendingDropoffReceipt } from '../returns/dropoff'
import { getMemberDemoNotices } from './demo'
import { getEquipment } from '../equipment/catalog'
import { getScoreCase, isScoreScenario, scoreCaseQuery } from '../reliability-score/score-data'

const readKey = 'eqmate-member-read-notifications'
const dayFormat = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bangkok' })
const timeFormat = new Intl.DateTimeFormat('th-TH', {
  timeZone: 'Asia/Bangkok',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

function noticeDate(at: number): Pick<Notice, 'group' | 'date'> {
  if (!Number.isFinite(new Date(at).getTime())) return {}
  const now = Date.now()
  const group =
    dayFormat.format(at) === dayFormat.format(now)
      ? 'วันนี้'
      : dayFormat.format(at) === dayFormat.format(now - 86_400_000)
        ? 'เมื่อวาน'
        : 'ก่อนหน้านี้'
  return { group, date: timeFormat.format(at) }
}
export const noticeCategories = ['ทั้งหมด', 'คำขอ', 'ยืม–คืน', 'ตรวจสอบ', 'คะแนน', 'ชมรม'] as const
export type NoticeKind =
  | 'return'
  | 'overdue'
  | 'pickup'
  | 'partial'
  | 'request'
  | 'rejected'
  | 'cancelled'
  | 'score'
  | 'verified'
  | 'info'
  | 'waiting'
  | 'photo'
  | 'damage'
  | 'penalty'
export type Notice = {
  id: string
  category: Exclude<(typeof noticeCategories)[number], 'ทั้งหมด'>
  secondaryCategory?: Notice['category']
  group?: 'วันนี้' | 'เมื่อวาน' | 'ก่อนหน้านี้'
  initiallyRead?: boolean
  meta: string
  title: string
  body: string
  to: string
  action: string
  kind: NoticeKind
  todo?: {
    title: string
    time?: string
    badge: string
    note: string
    quantity?: number
    clubs?: string[]
  }
  applicationClubId?: string
  verified?: boolean
  demoDetail?: boolean
  date?: string
}

export function getMemberNotices(scenario: string | null = null): Notice[] {
  const demo = getMemberDemoNotices(scenario)
  if (scenario === 'demo-empty') return demo

  const submittedIds = new Set(
    readSubmissions().flatMap(({ requests }) => requests.map(({ id }) => id)),
  )
  const activities = getActivities(true).map((activity) => ({
    ...activity,
    requests: activity.requests.filter(
      (request) =>
        submittedIds.has(request.id) || request.revision || pendingDropoffReceipt(request.id),
    ),
  }))
  const loans: Notice[] = getDueLoans(activities)
    .filter((loan) => !loan.pendingInspection)
    .map((loan) => {
      const overdue = loan.countdown.tone === 'danger'
      const due = loan.heading.replace('คืน · ', '')
      const items = loan.items.map((item) => item.name).join(' · ')
      const quantity = loan.items.reduce((total, item) => total + item.remaining, 0)
      return {
        id: `return:${loan.id}:${overdue ? 'late' : 'due'}:${loan.time}:${loan.items.map((item) => item.remaining).join(',')}`,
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
    requests.flatMap((request): Notice[] => {
      const verified = request.cancellation?.state === 'settled' && request.cancellation.verified
      const pickup = request.status === 'รอรับอุปกรณ์' || request.status === 'อนุมัติบางส่วน'
      const loanStatus = ['คืนแล้ว', 'คืนบางส่วน', 'กำลังยืม', 'เกินกำหนด'].includes(request.status)
      const lastReturn = request.returns?.at(-1)
      const inspection =
        verified || request.status === 'รอตรวจสอบปัญหา' || Boolean(lastReturn?.issue)
      const receipt = pendingDropoffReceipt(request.id)
      const to = `/member/borrowings/${request.id}`
      const receiptNotice: Notice[] = receipt
        ? [
            {
              id: `dropoff:${receipt}`,
              category: 'ยืม–คืน',
              meta: request.club,
              kind: 'verified',
              title: 'บันทึกการคืนแล้ว รอ Staff ตรวจรับ',
              body: `${request.id} · ${title}`,
              to: `/member/returns/${receipt}`,
              action: 'ดูใบรับคืน',
            },
          ]
        : []
      if (!request.revision && !submittedIds.has(request.id)) return receiptNotice
      const issueNotices: Notice[] = [
        ...(request.clarification
          ? [
              {
                kind: 'waiting' as const,
                name: 'ส่งคำชี้แจงแล้ว รอชมรมตรวจสอบ',
                note: request.clarification.note,
              },
            ]
          : []),
        ...(request.damageReport
          ? [
              {
                kind: 'partial' as const,
                name: 'ส่งแจ้งปัญหาให้ Staff แล้ว',
                note: request.damageReport.note,
              },
            ]
          : []),
      ].map((issue) => ({
        id: `inspection:${request.id}:${issue.kind}`,
        category: 'ตรวจสอบ',
        meta: request.club,
        kind: issue.kind,
        title: issue.name,
        body: issue.note,
        to: `${to}/issue/status`,
        action: 'ดูสถานะการตรวจสอบ',
      }))
      const partial = request.status === 'อนุมัติบางส่วน'
      const rejected = request.status === 'ถูกปฏิเสธ'
      const cancelled = request.status === 'ยกเลิกแล้ว' || request.cancellation?.state === 'settled'
      return [
        ...receiptNotice,
        ...issueNotices,
        {
          id: `request:${request.id}:${request.status}:${request.revision ?? 0}`,
          category: inspection ? 'ตรวจสอบ' : loanStatus ? 'ยืม–คืน' : 'คำขอ',
          meta: request.club,
          title: verified
            ? 'มีผลตรวจสอบจากชมรม'
            : request.cancellation?.state === 'settled'
              ? 'ยกเลิกคำขอแล้ว'
              : request.status === 'รออนุมัติ'
                ? 'ส่งคำขอแล้ว รอ Staff ตรวจ'
                : request.status,
          body: `${request.id} · ${title}${request.cancellation ? ' · ' + request.cancellation.reason : request.detail ? ' · ' + request.detail : ''}`,
          to: pickup ? `${to}/pickup?step=arrival` : to,
          action: verified ? 'ดูผลล่าสุด' : pickup ? 'ดูจุดรับ' : 'ดูคำขอ',
          verified,
          ...noticeDate(lastReturn?.at ?? request.rejectedAt ?? request.pickup?.confirmedAt ?? NaN),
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
                quantity: request.items.reduce(
                  (total, item) => total + (request.approved?.[item.equipmentId] ?? item.quantity),
                  0,
                ),
              }
            : undefined,
        },
      ]
    }),
  )
  const scores: Notice[] = (isScoreScenario(scenario) ? getScoreCase(scenario).events : []).map(
    (event) => ({
      id: `score:${event.id}`,
      category: 'คะแนน',
      meta: event.reference,
      title: event.title,
      date: event.date,
      group: 'ก่อนหน้านี้',
      kind: 'score',
      body: `${event.detail} · ${event.impact}`,
      action: 'ดูรายละเอียดคะแนน',
      to: `/member/reliability-score/events/${event.id}${scoreCaseQuery(scenario)}`,
    }),
  )
  const memberships: Notice[] = clubs.flatMap((club) => {
    const appliedAt = getClubApplicationDate(club.id)
    const decisions = getClubMembershipDecisions(club.id, false)
    const to = `/member/notifications?application=${encodeURIComponent(club.id)}`
    return [
      ...(appliedAt
        ? [
            {
              ...noticeDate(appliedAt.valueOf()),
              id: `membership:${club.id}:${appliedAt.toISOString()}:submitted`,
              category: 'ชมรม' as const,
              meta: club.name,
              kind: 'info' as const,
              title: 'ส่งคำขอเข้าชมรมแล้ว',
              body: 'รอชมรมตรวจสอบใบสมัคร',
              to,
              applicationClubId: club.id,
              action: 'ดูสถานะใบสมัคร',
            },
          ]
        : []),
      ...decisions.map(({ decision, applicationId, rejectionReason, decidedAt }): Notice => ({
        ...noticeDate(Date.parse(decidedAt ?? applicationId)),
        id: `membership:${club.id}:${applicationId}:${decision}`,
        category: 'ชมรม',
        meta: club.name,
        kind: decision === 'approved' ? 'pickup' : 'rejected',
        title:
          decision === 'approved' ? `เป็นสมาชิก${club.name}แล้ว` : `คำขอเข้า${club.name}ไม่ได้รับอนุมัติ`,
        body:
          decision === 'approved'
            ? 'คุณสามารถยืมอุปกรณ์ที่เปิดให้สมาชิกชมรมได้แล้ว'
            : rejectionReason || 'ดูรายละเอียดชมรม หรือลองหาอุปกรณ์จากชมรมอื่น',
        to,
        applicationClubId: club.id,
        action: 'ดูชมรม',
      })),
    ]
  })
  const pickupChanged = activities.some(({ requests }) =>
    requests.some(
      ({ id, status }) => id === 'TX-MU-002' && status !== 'รอรับอุปกรณ์' && status !== 'อนุมัติบางส่วน',
    ),
  )
  // After a choice, the request's own notice above replaces the sample one.
  const partialChanged = activities.some(({ requests }) => requests.some(({ id }) => id === 'TX-PH-003'))
  const samples = partialChanged ? demo.filter(({ id }) => id !== 'demo:partial-approval') : demo
  const reference = pickupChanged
    ? samples.map((notice) =>
        notice.id === 'demo:pickup-reminder'
          ? { ...notice, todo: undefined, demoDetail: true }
          : notice,
      )
    : samples
  return [...memberships, ...requests, ...loans, ...reference, ...scores]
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
  return getMemberNotices().filter((notice) => !notice.initiallyRead && !read.has(notice.id)).length
}
