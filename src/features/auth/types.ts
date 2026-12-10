import type { Role } from '../../types/auth'

export type CurrentStaff = {
  id: string
  name: string
  role: Role
  roleLabel: string
  clubName: string
  hasUnreadNotifications: boolean
}
