import { specialApprovalEnabled } from './special-approval'
import { requiresGuarantor, validGuarantor } from './guest-policy'
import { getEquipment, photographyClub } from '../equipment/catalog'
import { equipmentQuantityError, isBooking, minimumBorrowReasonLength, reapplicationCase } from './booking'
import type { Booking } from './booking'

export type RequestContent = {
  repeatId?: string
  items: Booking[]
  title: string
  reason: string
  guarantor?: string
}

export type SubmittedRequest = {
  id: string
  guarantor?: string
  club: string
  returnDay?: number
  items: Booking[]
}

export type Submission = RequestContent & {
  id: string
  requests: SubmittedRequest[]
}

const submissionKey = 'eqmate-member-submissions'

export function itemClub(item: Booking) {
  return getEquipment(item.equipmentId)?.club ?? photographyClub
}

export function groupItems(items: Booking[]) {
  const groups = new Map<string, Booking[]>()
  for (const item of items) {
    const club = itemClub(item)
    const entries = groups.get(club)
    if (entries) entries.push(item)
    else groups.set(club, [item])
  }
  return groups
}

export function isBookingList(value: unknown): value is Booking[] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every(isBooking) &&
    new Set(value.map((item) => item.equipmentId)).size === value.length
  )
}

function isRequestContent(value: unknown): value is RequestContent {
  return (
    typeof value === 'object' &&
    value !== null &&
    (!('guarantor' in value) || typeof value.guarantor === 'string') &&
    'items' in value &&
    isBookingList(value.items) &&
    'title' in value &&
    typeof value.title === 'string' &&
    Boolean(value.title.trim()) &&
    'reason' in value &&
    typeof value.reason === 'string' &&
    value.reason.trim().length >= 10
  )
}

function isSubmittedRequest(value: unknown): value is SubmittedRequest {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    typeof value.id === 'string' &&
    'club' in value &&
    typeof value.club === 'string' &&
    (!('guarantor' in value) || typeof value.guarantor === 'string') &&
    'items' in value &&
    isBookingList(value.items)
  )
}

function isSubmission(value: unknown): value is Submission {
  return (
    isRequestContent(value) &&
    'id' in value &&
    typeof value.id === 'string' &&
    'requests' in value &&
    Array.isArray(value.requests) &&
    value.requests.every(isSubmittedRequest)
  )
}

export function readSubmissions(): Submission[] {
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem(submissionKey) ?? '[]')
    return Array.isArray(saved) ? saved.filter(isSubmission) : []
  } catch {
    return []
  }
}

export function submitMockRequest(content: RequestContent): Submission {
  if (
    !isRequestContent(content) ||
    content.reason.trim().length < minimumBorrowReasonLength ||
    (requiresGuarantor(content.items) && !validGuarantor(content.guarantor ?? ''))
  ) {
    throw new Error('Incomplete borrowing request')
  }
  const quota = content.items.map(equipmentQuantityError).find(Boolean)
  if (quota) throw new Error(quota)
  const previous = readSubmissions()
  const next =
    Math.max(
      6,
      ...previous.flatMap((submission) =>
        submission.requests.map((request) => Number(request.id.split('-').at(-1)) || 0),
      ),
    ) + 1
  const reapplication = content.items.some(
    (item) => item.reapplicationOf === reapplicationCase.originalId,
  )
  const firstReapplication =
    reapplication &&
    !previous.some((submission) =>
      submission.requests.some((request) => request.id === 'TX-PH-006'),
    )
  const requests = Array.from(groupItems(content.items), ([club, items], index) => ({
    ...(items[0].returnDay !== undefined &&
    items.every((item) => item.returnDay === items[0].returnDay)
      ? { returnDay: items[0].returnDay }
      : {}),
    ...(requiresGuarantor(items) ? { guarantor: content.guarantor?.trim() } : {}),
    id: `TX-${club === photographyClub ? 'PH' : 'CL'}-${String(firstReapplication && index === 0 ? 6 : next + index).padStart(3, '0')}`,
    club,
    items,
  }))
  const { guarantor, ...requestContent } = content
  const submission = {
    ...requestContent,
    ...(specialApprovalEnabled && guarantor !== undefined ? { guarantor } : {}),
    id: `ACT-261126-${String(firstReapplication ? 6 : next).padStart(2, '0')}`,
    requests,
  }
  sessionStorage.setItem(submissionKey, JSON.stringify([submission, ...previous]))
  return submission
}
