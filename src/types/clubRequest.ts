import type { ClubType } from './groupAdmin'

export type RequestStatus = 'pending' | 'reviewing' | 'approved' | 'rejected'

export interface UploadedDocument {
  id: string
  name: string
  mimeType: string
  size: number
  verified: boolean
}

export interface DefaultPolicy {
  membersAllowed: boolean
  staffAllowed: boolean
  externalAllowed: boolean
  maxItems: number
  maxDurationHours: number
  returnBufferHours: number
  penaltyRule: 'ไม่บังคับ' | 'บังคับเมื่อยืมเกิน 24 ชม.' | 'บังคับทุกกรณี'
}

export interface ClubRequestForm {
  applicantName: string
  studentId: string
  applicantRole: string
  clubNameThai: string
  clubNameEnglish: string
  description: string
  category: ClubType
  documents: UploadedDocument[]
  policy: DefaultPolicy
  reviewerNote: string
  status: RequestStatus
  requestId: string
}
