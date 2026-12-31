export const inventorsClubId = 'CL-08'
export const creativeMediaClub = { id: 'CL-26', name: 'ชมรมสื่อสร้างสรรค์' }
export const filmClub = { id: 'CL-25', name: 'ชมรมภาพยนตร์' }

type Club = {
  id: string
  name: string
  category: string
  status: 'ทั่วไป' | 'สมาชิก' | 'รอเปิดใช้'
  equipment: number
  icon: string | null
}

export const clubs: Club[] = [
  {
    id: 'CL-01',
    name: 'ชมรมวิชาการ',
    category: 'วิชาการ',
    status: 'ทั่วไป',
    equipment: 1,
    icon: 'academic',
  },
  {
    id: 'CL-02',
    name: 'ชมรมคอมพิวเตอร์',
    category: 'เทคโนโลยี',
    status: 'สมาชิก',
    equipment: 1,
    icon: 'technology',
  },
  {
    id: 'CL-03',
    name: 'ชมรมถ่ายภาพ',
    category: 'สื่อและการถ่ายภาพ',
    status: 'สมาชิก',
    equipment: 7,
    icon: 'camera',
  },
  {
    id: 'CL-04',
    name: 'ชมรมดนตรี',
    category: 'ดนตรี',
    status: 'ทั่วไป',
    equipment: 2,
    icon: 'academic',
  },
  {
    id: 'CL-05',
    name: 'ชมรมวรรณศิลป์',
    category: 'ศิลปะ',
    status: 'ทั่วไป',
    equipment: 0,
    icon: 'academic',
  },
  {
    id: 'CL-06',
    name: 'ชมรมพุทธศิลป์',
    category: 'ศาสนาและวัฒนธรรม',
    status: 'ทั่วไป',
    equipment: 0,
    icon: 'academic',
  },
  {
    id: 'CL-07',
    name: 'ชมรมอาสาพัฒนาและบำเพ็ญประโยชน์',
    category: 'จิตอาสา',
    status: 'ทั่วไป',
    equipment: 1,
    icon: 'academic',
  },
  {
    id: inventorsClubId,
    name: 'ชมรมนักประดิษฐ์',
    category: 'เทคโนโลยีและนวัตกรรม',
    status: 'ทั่วไป',
    equipment: 2,
    icon: null,
  },
  {
    id: 'CL-09',
    name: 'ชมรมบาสเกตบอล',
    category: 'กีฬา',
    status: 'ทั่วไป',
    equipment: 0,
    icon: 'sports',
  },
  {
    id: 'CL-10',
    name: 'ชมรมรักบี้ฟุตบอล',
    category: 'กีฬา',
    status: 'ทั่วไป',
    equipment: 0,
    icon: 'sports',
  },
  {
    id: 'CL-11',
    name: 'ชมรมหมากกระดาน',
    category: 'กีฬา',
    status: 'ทั่วไป',
    equipment: 0,
    icon: 'sports',
  },
  {
    id: 'CL-12',
    name: 'ชมรมวอลเลย์บอล',
    category: 'กีฬา',
    status: 'รอเปิดใช้',
    equipment: 0,
    icon: 'sports',
  },
  {
    id: 'CL-13',
    name: 'ชมรมกีฬาทางน้ำ',
    category: 'กีฬา',
    status: 'ทั่วไป',
    equipment: 0,
    icon: 'sports',
  },
  { id: 'CL-14', name: 'ชมรมตะกร้อ', category: 'กีฬา', status: 'ทั่วไป', equipment: 0, icon: 'sports' },
  { id: 'CL-15', name: 'ชมรมฟุตบอล', category: 'กีฬา', status: 'ทั่วไป', equipment: 0, icon: 'sports' },
  { id: 'CL-16', name: 'ชมรมกรีฑา', category: 'กีฬา', status: 'ทั่วไป', equipment: 0, icon: 'sports' },
  { id: 'CL-17', name: 'ชมรมเปตอง', category: 'กีฬา', status: 'ทั่วไป', equipment: 0, icon: 'sports' },
  { id: 'CL-18', name: 'ชมรมเทนนิส', category: 'กีฬา', status: 'ทั่วไป', equipment: 0, icon: 'sports' },
  {
    id: 'CL-19',
    name: 'ชมรมมวยสากลสมัครเล่น',
    category: 'กีฬา',
    status: 'ทั่วไป',
    equipment: 0,
    icon: 'sports',
  },
  {
    id: 'CL-20',
    name: 'ชมรมซอฟท์บอล',
    category: 'กีฬา',
    status: 'ทั่วไป',
    equipment: 0,
    icon: 'sports',
  },
  {
    id: 'CL-21',
    name: 'ชมรมเทเบิลเทนนิส',
    category: 'กีฬา',
    status: 'ทั่วไป',
    equipment: 0,
    icon: 'sports',
  },
  {
    id: 'CL-22',
    name: 'ชมรมแบดมินตัน',
    category: 'กีฬา',
    status: 'ทั่วไป',
    equipment: 0,
    icon: 'sports',
  },
  {
    id: 'CL-23',
    name: 'ชมรมเทควันโด',
    category: 'กีฬา',
    status: 'ทั่วไป',
    equipment: 0,
    icon: 'sports',
  },
  {
    id: 'CL-24',
    name: 'ชมรมฟันดาบ',
    category: 'กีฬา',
    status: 'รอเปิดใช้',
    equipment: 0,
    icon: 'sports',
  },
  {
    ...filmClub,
    category: 'สื่อและภาพยนตร์',
    status: 'ทั่วไป',
    equipment: 2,
    icon: 'camera',
  },
  {
    ...creativeMediaClub,
    category: 'สื่อและการถ่ายภาพ',
    status: 'ทั่วไป',
    equipment: 3,
    icon: 'camera',
  },
]

const membershipKey = 'eqmate-member-club-applications'

export function getClubApplicationDate(clubId: string): Date | null {
  try {
    const value = sessionStorage.getItem(`${membershipKey}:${clubId}`)
    if (value === null) return null
    const date = new Date(value === 'pending' ? '2026-11-25T00:00:00+07:00' : value)
    return Number.isNaN(date.getTime()) ? null : date
  } catch {
    return null
  }
}

export function getClubApplicationReason(clubId: string) {
  return sessionStorage.getItem(`${membershipKey}:reason:${clubId}`) ?? ''
}

export function setClubApplication(
  clubId: string,
  submitted: boolean,
  reason = '',
  date = new Date(),
): Date | null {
  const key = `${membershipKey}:${clubId}`
  const reasonKey = `${membershipKey}:reason:${clubId}`
  if (!submitted) {
    sessionStorage.removeItem(reasonKey)
    sessionStorage.removeItem(key)
    return null
  }

  const previous = getClubApplicationDate(clubId)
  if (previous) return previous
  sessionStorage.setItem(reasonKey, reason)
  sessionStorage.setItem(key, date.toISOString())
  return date
}

type MembershipDecision = {
  decision: 'approved' | 'rejected'
  applicationId: string
  decidedAt?: string
  rejectionReason?: string
  demo?: true
}

const mockMembershipDecisions: Record<string, MembershipDecision[]> = {
  'CL-01': [
    {
      decision: 'rejected',
      demo: true,
      applicationId: '2026-12-26T10:00:00+07:00',
      decidedAt: '2026-12-27T14:00:00+07:00',
      rejectionReason:
        'ข้อมูลเกี่ยวกับความสนใจและกิจกรรมที่อยากทำกับชมรมยังไม่ครบตามเงื่อนไขการสมัคร กรุณาเพิ่มรายละเอียดก่อนส่งคำขออีกครั้งค่ะ',
    },
  ],
}

export function getClubMembershipDecisions(
  clubId: string,
  includeDemo = true,
): MembershipDecision[] {
  try {
    const saved = sessionStorage.getItem(`${membershipKey}:result:${clubId}`)
    if (saved === null) return includeDemo ? (mockMembershipDecisions[clubId] ?? []) : []
    if (saved === 'approved' || saved === 'rejected') {
      return [{ decision: saved, applicationId: 'legacy' }]
    }
    const decisions: unknown = JSON.parse(saved ?? '[]')
    return Array.isArray(decisions)
      ? decisions.filter(
          (entry): entry is MembershipDecision =>
            entry &&
            typeof entry.applicationId === 'string' &&
            (includeDemo || entry.demo !== true) &&
            (entry.decision === 'approved' || entry.decision === 'rejected'),
        )
      : []
  } catch {
    return []
  }
}

export function membershipStatus(club: Club) {
  if (club.status !== 'ทั่วไป') return club.status
  if (getClubApplicationDate(club.id)) return 'รออนุมัติ'
  const decision = getClubMembershipDecisions(club.id).at(-1)?.decision
  if (decision === 'approved') return 'สมาชิก'
  if (decision === 'rejected') return 'ถูกปฏิเสธ'
  return 'Guest'
}

export function isClubMember(clubName: string) {
  return clubs.some((club) => club.name === clubName && membershipStatus(club) === 'สมาชิก')
}

export function decideMembership(clubId: string, decision: 'approved' | 'rejected', reason = '') {
  const application = getClubApplicationDate(clubId)
  if (!application) return
  const rejectionReason = reason.trim()
  if (decision === 'rejected' && !rejectionReason) throw new Error('กรุณาระบุเหตุผลที่ไม่อนุมัติ')
  const applicationId = application.toISOString()
  const previous = getClubMembershipDecisions(clubId).filter(
    (entry) => entry.applicationId !== applicationId,
  )
  sessionStorage.setItem(
    `${membershipKey}:result:${clubId}`,
    JSON.stringify([
      ...previous,
      {
        decision,
        applicationId,
        decidedAt: new Date().toISOString(),
        ...(decision === 'rejected' ? { rejectionReason } : {}),
      },
    ]),
  )
  setClubApplication(clubId, false)
}

type ActivationAccess = 'members' | 'faculty'

export function activationRequests() {
  return Object.keys(sessionStorage)
    .filter((key) => key.startsWith('eqmate-club-activation:'))
    .flatMap((key) => {
      try {
        const entry = JSON.parse(sessionStorage.getItem(key) ?? 'null')
        if (typeof entry?.name !== 'string' || key !== 'eqmate-club-activation:' + entry.name)
          return []
        return [
          {
            key,
            /** Who sent it (DB `club_requests.applicant_id`). `null`: sent before this was saved. */
            userId: typeof entry.userId === 'string' ? entry.userId : null,
            name: String(entry.name),
            description: String(entry.description),
            approved: entry.status === 'approved',
            rejected: entry.status === 'rejected',
            reason: typeof entry.reason === 'string' ? entry.reason : '',
            access: (['members', 'faculty'].includes(entry.access)
              ? entry.access
              : null) as ActivationAccess | null,
            days: typeof entry.days === 'number' ? (entry.days as number) : null,
          },
        ]
      } catch {
        return []
      }
    })
}

export function approveActivation(key: string) {
  const entry = JSON.parse(sessionStorage.getItem(key) ?? 'null')
  if (entry?.status === 'pending')
    sessionStorage.setItem(key, JSON.stringify({ ...entry, status: 'approved' }))
}

export function rejectActivation(key: string, reason: string) {
  if (!reason.trim()) throw new Error('กรุณาระบุเหตุผลที่ไม่อนุมัติ')
  const entry = JSON.parse(sessionStorage.getItem(key) ?? 'null')
  if (entry?.status === 'pending')
    sessionStorage.setItem(
      key,
      JSON.stringify({ ...entry, status: 'rejected', reason: reason.trim() }),
    )
}
