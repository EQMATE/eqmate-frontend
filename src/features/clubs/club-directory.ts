export const inventorsClubId = 'CL-08'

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

export function setClubApplication(clubId: string, submitted: boolean): Date | null {
  const key = `${membershipKey}:${clubId}`
  if (!submitted) {
    sessionStorage.removeItem(key)
    return null
  }

  const previous = getClubApplicationDate(clubId)
  if (previous) return previous
  const date = new Date()
  sessionStorage.setItem(key, date.toISOString())
  return date
}

export function membershipStatus(club: Club) {
  if (club.status !== 'ทั่วไป') return club.status
  if (getClubApplicationDate(club.id)) return 'รออนุมัติ'
  const decision = sessionStorage.getItem(`${membershipKey}:result:${club.id}`)
  if (decision === 'approved') return 'สมาชิก'
  if (decision === 'rejected') return 'ถูกปฏิเสธ'
  return 'Guest'
}

export function isClubMember(clubName: string) {
  return clubs.some((club) => club.name === clubName && membershipStatus(club) === 'สมาชิก')
}

export function decideMembership(clubId: string, decision: 'approved' | 'rejected') {
  if (!getClubApplicationDate(clubId)) return
  sessionStorage.setItem(`${membershipKey}:result:${clubId}`, decision)
  setClubApplication(clubId, false)
}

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
            name: String(entry.name),
            description: String(entry.description),
            approved: entry.status === 'approved',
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
