import { isClubMember } from '../clubs/club-directory'
import { getEquipment, photographyClub } from '../equipment/catalog'
import type { Booking } from './booking'

export const guestDailyLimit = 2

export function borrowingAccess(equipmentId: string) {
  const item = getEquipment(equipmentId)
  if (!item) return 'blocked'
  if (isClubMember(item.club ?? photographyClub)) return 'member'
  if (item.permission === 'members-only') return 'blocked'
  return item.permission === 'special' ? 'guarantor' : 'guest'
}

export function requiresGuarantor(items: Booking[]) {
  return items.some((item) => borrowingAccess(item.equipmentId) === 'guarantor')
}

export function validGuarantor(value: string) {
  return /^[^@\s]+@cmu\.ac\.th$/i.test(value.trim())
}
