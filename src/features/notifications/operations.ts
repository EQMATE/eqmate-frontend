import { MOCK_NOW, MOCK_TODAY } from '../../services/mockToday'
import { isNoShow, pickupWindowEnd } from '../../services/pickupRule'
import { mockNotificationOutbox } from '../../services/staffNotifier'
import { readHandovers, readRequests } from '../../services/staffWorkflow'
import { currentClub } from '../auth/session'
import { getActivities } from '../borrowing/tracking'
import { readSubmissions } from '../borrowing/submission'
import { activationRequests } from '../clubs/club-directory'
import { getEquipment, photographyClub } from '../equipment/catalog'
import { getJoinRequests } from '../group-admin/joinRequests'
import { findDropoff, multiClubDropoffKey, pendingDropoffReceipt } from '../returns/dropoff'

export const staffNoticesKey = (club = currentClub()) => ['staff', 'notifications', club] as const

export type InboxRole = 'staff' | 'group-admin'
export type OperationNotice = {
  id: string
  tag: 'คำขอ' | 'ยืม–คืน' | 'ตรวจสอบ' | 'ชมรม'
  title: string
  description: string
  detail?: string
  photos?: string[]
  files?: File[]
  date?: string
  to?: string
}

export function operationReadIds(role: InboxRole, club = currentClub()) {
  const key = `eqmate-${role}-read-notifications:${club}`
  return new Set(sessionStorage.getItem(key)?.split(','))
}

export function saveOperationReadIds(role: InboxRole, ids: Set<string>, club = currentClub()) {
  const key = `eqmate-${role}-read-notifications:${club}`
  sessionStorage.setItem(key, [...ids].join(','))
}

function memberRequestNotices(club: string): OperationNotice[] {
  const repeats = readSubmissions().filter((submission) => typeof submission.repeatId === 'string')
  return getActivities().flatMap(({ title, requests }) =>
    requests.flatMap((request): OperationNotice[] => {
      if (request.club !== club) return []
      const cancellation = request.cancellation
      const cancelledAt =
        cancellation?.state === 'settled' ? cancellation.pendingCancelledAt : undefined
      const repeat =
        request.status === 'รออนุมัติ'
          ? repeats.find((entry) => entry.requests.some((item) => item.id === request.id))
          : undefined
      if (!cancelledAt && !repeat) return []
      const schedule = request.items.map((item) => {
        const endDay = item.returnDay ?? request.returnDay ?? item.day
        return `${getEquipment(item.equipmentId)?.name ?? item.equipmentId} ×${item.quantity} · รับ ${item.day} พ.ย. ${item.start} · คืน ${endDay} พ.ย. ${item.end}`
      })
      if (cancelledAt && cancellation) {
        return [
          {
            id: `member-cancelled:${request.id}:${cancelledAt}`,
            tag: 'คำขอ',
            title: 'สมาชิกยกเลิกคำขอก่อนอนุมัติ',
            description: `${request.id} · ${title}`,
            date: new Date(cancelledAt).toISOString(),
            detail: [...schedule, `เหตุผล · ${cancellation.reason}`].join('\n'),
          },
        ]
      }
      if (!repeat) return []
      return [
        {
          id: `member-request:${request.id}:${request.revision ?? 0}`,
          tag: 'คำขอ',
          title: 'สมาชิกขอยืมอีกครั้ง',
          description: `${request.id} · ${repeat.title}`,
          detail: [
            `ใบคำขอเดิม ${repeat.repeatId}`,
            ...schedule,
            request.purpose ?? repeat.reason,
          ].join('\n'),
        },
      ]
    }),
  )
}

function multiClubIssueNotices(club: string): OperationNotice[] {
  try {
    const reports = JSON.parse(
      sessionStorage.getItem('eqmate-multi-club-loan-reports') ?? '[]',
    ) as {
      id: number
      requestId?: string
      entries: {
        club: string
        code: string
        name: string
        kind: string
        note: string
        photos: string[]
      }[]
    }[]
    return reports.flatMap(({ id, entries, requestId }) =>
      entries
        .filter((entry) => entry.club === club)
        .map((entry) => ({
          id: `multi-club-report:${id}:${entry.code}`,
          tag: 'ตรวจสอบ',
          title: 'สมาชิกแจ้งปัญหาก่อนคืน',
          description: `${requestId ?? 'TX-HK-002'} · ${entry.name} · ${entry.kind}`,
          detail: entry.note,
          photos: entry.photos,
        })),
    )
  } catch {
    return []
  }
}

async function dropoffNotice(
  requestId: string,
  club: string,
  receiptKey = requestId,
): Promise<OperationNotice | null> {
  const id = pendingDropoffReceipt(receiptKey)
  if (!id) return null
  const dropoff = await findDropoff(id).catch(() => undefined)
  if (!dropoff || dropoff.club !== club || dropoff.requestId !== requestId) return null
  return {
    id: `dropoff:${dropoff.id}`,
    tag: 'ตรวจสอบ',
    title: 'สมาชิกวางคืนอุปกรณ์แล้ว รอตรวจรับ',
    description: `${dropoff.requestId} · ${dropoff.title} · ${dropoff.units.length} ชิ้น`,
    detail: [
      dropoff.location,
      ...dropoff.units.map((unit) =>
        unit.issue
          ? `${unit.name} (${unit.code}) · ${unit.issue.note}`
          : `${unit.name} (${unit.code})`,
      ),
    ].join('\n'),
    files: [
      dropoff.placement,
      ...(dropoff.additionalPlacementPhotos ?? []),
      ...dropoff.units.flatMap((unit) => [
        ...unit.photos,
        ...(unit.issue?.photo ? [unit.issue.photo] : []),
        ...(unit.issue?.additionalPhotos ?? []),
      ]),
    ],
    date: new Date(dropoff.submittedAt).toISOString(),
  }
}

export async function getStaffNotices(club = currentClub()): Promise<OperationNotice[]> {
  const clubNotices = [...memberRequestNotices(club), ...multiClubIssueNotices(club)]
  const multiClubDropoff = await dropoffNotice('TX-HK-002', club, multiClubDropoffKey(club))
  if (multiClubDropoff) clubNotices.unshift(multiClubDropoff)
  if (club !== photographyClub) return clubNotices

  const handovers = readHandovers()
  const submissions = readSubmissions()
  const memberRequests = getActivities(true)
    .flatMap(({ requests }) => requests)
    .filter((request) => request.club === club)
  const notices: OperationNotice[] = [...clubNotices]

  for (const request of readRequests()) {
    if (request.status !== 'pending') continue
    notices.push({
      id: `request:${request.id}`,
      tag: 'คำขอ',
      title: request.scope === 'cross-club' ? 'คำขอยืมข้ามชมรมรอพิจารณา' : 'คำขอยืมใหม่รอพิจารณา',
      description: `${request.code} · ${request.borrower.name} · ${request.activityName}`,
      date: request.submittedAt,
      to: `/staff/requests/${request.id}`,
    })
  }

  for (const handover of handovers) {
    const pickupMissed = isNoShow(handover, MOCK_NOW)
    const returnDue = handover.status === 'completed' && handover.returnDate <= MOCK_TODAY
    if (!pickupMissed && !returnDue) continue
    notices.push({
      id: `${pickupMissed ? 'pickup-missed' : 'return-due'}:${handover.id}`,
      tag: 'ยืม–คืน',
      title: pickupMissed
        ? 'ผู้ยืมยังไม่มารับอุปกรณ์'
        : handover.returnDate < MOCK_TODAY
          ? 'อุปกรณ์เกินกำหนดคืน'
          : 'อุปกรณ์มีกำหนดคืนวันนี้',
      description: `${handover.code} · ${handover.borrower.name}`,
      date: pickupMissed ? pickupWindowEnd(handover.borrowDate) : handover.returnDate,
      to: `/staff/${pickupMissed ? 'handovers' : 'returns'}/${handover.id}`,
    })
  }

  for (const notice of mockNotificationOutbox) {
    notices.push({
      id: `released:${notice.handoverId}`,
      tag: 'ยืม–คืน',
      title: 'ระบบคืนยอดจองเข้าคลังแล้ว',
      description: `${notice.code} · ${notice.borrowerName} ไม่มารับอุปกรณ์ภายในกำหนด`,
      date: notice.releasedAt,
      to: `/staff/handovers/${notice.handoverId}`,
    })
  }

  for (const request of memberRequests) {
    const submission = submissions.find(({ requests }) =>
      requests.some(({ id }) => id === request.id),
    )
    const description = `${request.id} · ${submission?.title ?? 'สมชาย ใจดี'}`
    if (
      (submission && !submission.repeatId && request.status === 'รออนุมัติ') ||
      request.status === 'รอพิจารณาการแก้ไข' ||
      request.cancellation?.state === 'pending'
    ) {
      const title =
        request.cancellation?.state === 'pending'
          ? 'สมาชิกขอยกเลิกการยืม'
          : request.status === 'รอพิจารณาการแก้ไข'
            ? 'สมาชิกขอแก้ไขคำขอยืม'
            : 'สมาชิกส่งคำขอยืม'
      notices.push({
        id: `member-request:${request.id}:${request.revision ?? 0}`,
        tag: 'คำขอ',
        title,
        description,
        detail: request.cancellation?.reason || submission?.reason || request.detail,
      })
    }
    if (request.evidence && !request.pickup && !request.pickupIssue && !request.cancellation) {
      notices.push({
        id: `pickup-evidence:${request.id}`,
        tag: 'ตรวจสอบ',
        title: 'สมาชิกส่งหลักฐานการรับอุปกรณ์',
        description,
        photos: request.evidence.photos,
      })
    }
    if (request.pickupIssue) {
      notices.push({
        id: `pickup-issue:${request.id}`,
        tag: 'ตรวจสอบ',
        title: 'สมาชิกแจ้งปัญหาตอนรับอุปกรณ์',
        description,
        detail: [request.pickupIssue.reason, request.pickupIssue.note].filter(Boolean).join(' · '),
        photos: request.pickupIssue.photos,
      })
    }
    if (request.damageReport && !request.clarification) {
      notices.push({
        id: `equipment-issue:${request.id}`,
        tag: 'ตรวจสอบ',
        title: 'สมาชิกแจ้งปัญหาอุปกรณ์ระหว่างยืม',
        description,
        detail: request.damageReport.note,
        photos: request.damageReport.photos,
      })
    }
  }

  notices.push(
    {
      id: 'inspection:pickup-example',
      tag: 'ตรวจสอบ',
      title: 'สมาชิกแจ้งว่าอุปกรณ์ไม่ตรงกับรหัสตอนรับ',
      description: 'ตัวอย่าง · TX-PH-EX01 · กล้องถ่ายภาพ',
      detail: 'รหัสบนตัวกล้องต่างจากรหัสในใบรับอุปกรณ์ รอ Staff ตรวจสอบก่อนส่งมอบ',
    },
    {
      id: 'inspection:dropoff-example',
      tag: 'ตรวจสอบ',
      title: 'สมาชิกวางคืนอุปกรณ์บางส่วน รอตรวจรับ',
      description: 'ตัวอย่าง · TX-PH-EX02 · คืนขาตั้งกล้อง 1 จาก 2 ชิ้น',
      detail: 'สมาชิกระบุว่าขาตั้งกล้องอีก 1 ชิ้นยังอยู่ระหว่างใช้งาน',
    },
  )

  const dropoffs = await Promise.all(
    memberRequests.map((request) => dropoffNotice(request.id, club)),
  )

  return [...dropoffs.filter((notice) => notice !== null), ...notices].sort((a, b) =>
    (b.date ?? '').localeCompare(a.date ?? ''),
  )
}

export function getGroupAdminNotices(club = currentClub()): OperationNotice[] {
  if (!club) return []
  const notices: OperationNotice[] = getJoinRequests(club).map((request) => ({
    id: `join:${request.id}`,
    tag: 'ชมรม',
    title: 'มีคำขอเข้าร่วมชมรม',
    description: `${request.name} · สมัคร ${request.appliedAt}`,
    to: '/group-admin/join-requests',
  }))
  notices.unshift(...memberRequestNotices(club))
  if (activationRequests().some((activation) => activation.approved && activation.name === club)) {
    notices.push({
      id: 'activation:approved',
      tag: 'ชมรม',
      title: 'อนุมัติให้เปิดใช้ชมรมแล้ว',
      description: club,
      to: '/group-admin/dashboard',
    })
  }
  for (const { title, requests } of getActivities(true)) {
    for (const request of requests) {
      if (request.club !== club || !request.clarification) continue
      notices.unshift({
        id: `appeal:${request.id}`,
        tag: 'ตรวจสอบ',
        title: 'สมาชิกส่งเรื่องโต้แย้ง รอพิจารณา',
        description: `${request.id} · ${title}`,
        detail: request.clarification.note,
        photos: request.clarification.photos,
      })
    }
  }
  if (club === photographyClub) {
    notices.push({
      id: 'appeal:example',
      tag: 'ตรวจสอบ',
      title: 'Staff ส่งเรื่องโต้แย้งให้พิจารณา',
      description: 'TX-PH-004 · รอยที่ขาตั้งกล้อง',
      detail: 'กรณีตัวอย่าง สมาชิกแจ้งว่ารอยสึกมีอยู่ตั้งแต่รับอุปกรณ์ Staff ขอให้ตรวจหลักฐานก่อนสรุปผลคะแนน',
    })
  }
  return notices
}
