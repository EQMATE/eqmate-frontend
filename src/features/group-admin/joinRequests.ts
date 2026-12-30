import { clubs, getClubApplicationDate, getClubApplicationReason } from '../clubs/club-directory'
import { photographyClub } from '../equipment/catalog'

export interface JoinRequest {
  id: string
  initials: string
  name: string
  studentId: string
  faculty: string
  year: number
  appliedAt: string
  reason: string
  clubId?: string
}

const exampleRequests: JoinRequest[] = [
  {
    id: 'j1',
    initials: 'นภ',
    name: 'นภัสชนก แสงทอง',
    studentId: '67014021',
    faculty: 'คณะวิศวกรรมศาสตร์',
    year: 2,
    appliedAt: '12 ธ.ค. 2569',
    reason: 'สนใจการถ่ายภาพและอยากพัฒนาทักษะการเล่าเรื่องผ่านภาพ รวมถึงเรียนรู้การใช้อุปกรณ์ถ่ายภาพให้ถูกวิธี',
  },
  {
    id: 'j2',
    initials: 'อต',
    name: 'อติชาต นิลกานต์',
    studentId: '67014036',
    faculty: 'คณะวิศวกรรมศาสตร์',
    year: 1,
    appliedAt: '14 ธ.ค. 2569',
    reason: 'อยากเข้าร่วมกิจกรรมถ่ายภาพของชมรมและช่วยบันทึกภาพกิจกรรมของคณะ',
  },
  {
    id: 'j3',
    initials: 'พช',
    name: 'พิชชา ดวงใส',
    studentId: '66022018',
    faculty: 'คณะวิทยาศาสตร์',
    year: 3,
    appliedAt: '16 ธ.ค. 2569',
    reason: 'ชื่นชอบการถ่ายภาพแนวธรรมชาติและอยากแลกเปลี่ยนประสบการณ์กับสมาชิกในชมรม',
  },
]

const dismissedExamplesKey = 'eqmate-group-admin-reviewed-join-examples'

export function getJoinRequests(clubName: string): JoinRequest[] {
  const club = clubs.find(({ name }) => name === clubName)
  const dismissed = new Set(sessionStorage.getItem(dismissedExamplesKey)?.split(','))
  const examples =
    clubName === photographyClub ? exampleRequests.filter(({ id }) => !dismissed.has(id)) : []
  const appliedAt = club && getClubApplicationDate(club.id)
  if (!club || !appliedAt) return examples

  return [
    {
      id: `${club.id}-${appliedAt.getTime()}`,
      initials: 'สจ',
      name: 'สมชาย ใจดี',
      studentId: '660610999',
      faculty: '',
      year: 0,
      appliedAt: appliedAt.toLocaleDateString('th-TH', { timeZone: 'Asia/Bangkok' }),
      reason: getClubApplicationReason(club.id),
      clubId: club.id,
    },
    ...examples,
  ]
}

export function dismissJoinRequestExample(id: string) {
  const dismissed = new Set(sessionStorage.getItem(dismissedExamplesKey)?.split(','))
  dismissed.add(id)
  sessionStorage.setItem(dismissedExamplesKey, [...dismissed].join(','))
}
