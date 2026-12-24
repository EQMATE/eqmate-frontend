export type Role = 'MEMBER' | 'GUEST' | 'STAFF' | 'GROUP_ADMIN' | 'SUPER_ADMIN'

// export interface AuthUser {
//   id: string
//   name: string
//   role: Role
// }

export const ROLE: Record<Role, string> = {
  GUEST: '/guest',
  MEMBER: '/member',
  STAFF: '/staff',
  GROUP_ADMIN: '/group-admin',
  SUPER_ADMIN: '/super-admin',
}
