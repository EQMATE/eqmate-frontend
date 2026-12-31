import { ROLE } from '../../types/auth'
import { activationRequests, clubs } from '../clubs/club-directory'

export const accounts = {
  MEMBER: 'สมชาย ใจดี · Member / Guest',
  STAFF: 'เจ้าหน้าที่ · Staff',
  GROUP_ADMIN: 'ผู้ดูแลชมรม · Group Admin',
  SUPER_ADMIN: 'ผู้ดูแลระบบ · Super Admin',
}
export type Account = keyof typeof accounts

/**
 * MOCK: `users.id` of the accounts that stand for one known person. The Staff and Group Admin
 * accounts stand for a role in any club, so they have none.
 * TODO(backend): use the id of the signed-in user.
 */
const accountUserIds: Partial<Record<Account, string>> = { MEMBER: 'u15', SUPER_ADMIN: 'me' }

export function currentUserId() {
  const role = currentRole()
  return (role && accountUserIds[role]) ?? null
}

export function clubOptions(role: Account) {
  if (role === 'SUPER_ADMIN' || role === 'MEMBER') return []
  const available = clubs.filter((club) => club.status !== 'รอเปิดใช้')
  const names = available.map((club) => club.name)
  if (role === 'GROUP_ADMIN') {
    names.push(
      ...activationRequests()
        .filter((entry) => entry.approved)
        .map((entry) => entry.name),
    )
  }
  return names.sort((a, b) => Number(b === 'ชมรมถ่ายภาพ') - Number(a === 'ชมรมถ่ายภาพ'))
}

export function currentRole() {
  const role = sessionStorage.getItem('eqmate-role')
  return (Object.keys(accounts) as Account[]).find((value) => value === role)
}

export function currentClub() {
  return sessionStorage.getItem('eqmate-context') ?? ''
}

export function signIn(role: Account, club: string) {
  const options = clubOptions(role)
  if (options.length && !options.includes(club)) throw Error('กรุณาเลือกชมรม')
  sessionStorage.setItem('eqmate-context', options.length ? club : '')
  sessionStorage.setItem('eqmate-role', role)
  return ROLE[role]
}

export function signOut() {
  sessionStorage.removeItem('eqmate-role')
  sessionStorage.removeItem('eqmate-context')
}
