export type ClubType =
  | 'วิชาการ'
  | 'กีฬา'
  | 'ศิลปะ'
  | 'อาสาสมัคร'
  | 'เทคโนโลยี'
  | 'ได้ตึก'
  | 'บำเพ็ญประโยชน์'
  | 'อื่นๆ'

export type ClubRequestStatus =
  | 'draft'
  | 'submitted'
  | 'reviewing'
  | 'approved'
  | 'rejected'

export type TransferStatus = 'pending' | 'success' | 'cancelled'

export type MemberRole = 'member' | 'staff'
export type MembershipStatus = 'active' | 'pending' | 'inactive'

export interface ClubInfo {
  id: string
  name: string
  type: ClubType
  description: string
  logoUrl?: string
  memberCount: number
  establishedYear: number
}

export interface ClubRequest {
  id: string
  status: ClubRequestStatus
  applicantName: string
  applicantEmail: string
  applicantPhone: string
  clubName: string
  clubType: ClubType
  description: string
  documents: string[]
  policy: BorrowPolicy
  createdAt: string
  reviewNote?: string
}

export interface ClubMember {
  id: string
  name: string
  studentId: string
  email: string
  avatarUrl?: string
  role: MemberRole
  status: MembershipStatus
  joinedAt: string
  borrowCount: number
}

export interface ClubStaff {
  id: string
  name: string
  studentId: string
  email: string
  roleName: 'หัวหน้าชมรม' | 'ผู้ดูแลคลัง' | 'ผู้อนุมัติ'
  permissions: string[]
  active: boolean
}

export interface BorrowPolicy {
  academicYear: string
  term: 'เทอม 1' | 'เทอม 2' | 'ฤดูร้อน'
  memberAllowed: boolean
  staffAllowed: boolean
  externalAllowed: boolean
  maxItems: number
  maxHours: number
  borrowConditions: string
  reminderHours: number
  penaltyLevel: 'ปกติ' | 'ปานกลาง' | 'เข้มงวด'
}

export interface TransferRequest {
  id: string
  clubId: string
  recipientId: string
  recipientName: string
  reason: string
  status: TransferStatus
  requestedAt: string
}
