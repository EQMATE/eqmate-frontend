/** Every time in this feature is epoch milliseconds. Format it with the helpers in `rules.ts`. */
export type ClubRole = 'Super Admin' | 'Group Admin' | 'Staff' | 'Member'

export type Club = {
  id: string
  name: string
  type: string
  /** `null`: the club has no president. */
  adminId: string | null
  members: number
  active: boolean
  suspendedReason: string
}

export type User = {
  id: string
  name: string
  studentId: string
  /** `null`: staff accounts that do not borrow have no score. */
  score: number | null
  roles: { role: ClubRole; club: string }[]
  suspendedUntil: number | null
  phone: string
}

export type Equipment = {
  id: string
  name: string
  club: string
  category: string
  total: number
  broken: number
  addedAt: number
}

export type ArchivedEquipment = Equipment & {
  reason: string
  archivedAt: number
  archivedBy: string
}

export type Loan = {
  id: string
  userId: string
  club: string
  equipmentId: string
  quantity: number
  pickedUpAt: number
  dueAt: number
  returnedAt: number | null
  status: 'out' | 'returned' | 'cancelled'
  /** Points this loan has already added to or taken from the borrower's score. */
  scoreDelta: number
  /** Why a Super Admin corrected this loan. */
  correction?: string
}

export type ClubRequest = {
  id: string
  userId: string
  name: string
  nameEn: string
  type: string
  purpose: string
  submittedAt: number
  maxItems: number
  maxHours: number
  guestAllowed: boolean
  crossClubAllowed: boolean
  document: string
  status: 'waiting' | 'approved' | 'rejected'
  reason?: string
}

export type OwnershipTransfer = {
  id: string
  club: string
  /** `null`: the club has no president, so `votes` is shown instead. */
  fromId: string | null
  toId: string
  reason: string
  submittedAt: number
  confirmedAt: number
  votes?: { inFavour: number; total: number }
  document: string
  status: 'waiting' | 'approved' | 'rejected'
  rejectReason?: string
}

export type SeriousCase = {
  id: string
  userId: string
  kind: string
  club: string
  loanId: string
  equipmentId: string
  art: 'camera' | 'tent'
  photos: { label: string; takenAt: string }[]
  flag: string
  staffStatement: string
  borrowerStatement: string
  submittedAt: number
  status: 'waiting' | 'cleared' | 'suspended' | 'lifted'
  suspendedUntil?: number
  days?: number
  reason?: string
  /** Why the suspension was lifted early. */
  liftReason?: string
}

export type CentralRules = {
  maxItems: number
  maxHours: number
  guestAllowed: boolean
  crossClubAllowed: boolean
  graceMinutes: number
  /** Points taken off, as positive numbers. */
  lateUpTo1h: number
  lateUpTo24h: number
  lateUpTo72h: number
  lateOver72h: number
  /** Borrowing stops below this score. */
  minScore: number
}

/** The central rules over time: a change never touches what happened before its first day. */
export type RuleBook = {
  /** In use now. */
  rules: CentralRules
  /** Rules that were replaced, oldest first. `until` is the first moment they no longer count. */
  pastRules: { until: number; values: CentralRules }[]
  /** Saved, but not in use yet. */
  nextRules: { from: number; values: CentralRules } | null
}

export type AuditEntry = {
  at: number
  who: string
  action: string
  target: string
  type: 'ชมรม' | 'โอนประธาน' | 'เคส' | 'ยืม–คืน' | 'อุปกรณ์' | 'สิทธิ์' | 'กติกา'
}

export type AdminNotification = {
  id: string
  title: string
  detail: string
  page: 'cases' | 'club-requests' | 'transfers' | 'loans'
  read: boolean
}

export type SuperAdminState = RuleBook & {
  clubs: Club[]
  users: User[]
  equipment: Equipment[]
  archive: ArchivedEquipment[]
  loans: Loan[]
  clubRequests: ClubRequest[]
  transfers: OwnershipTransfer[]
  cases: SeriousCase[]
  audit: AuditEntry[]
  notifications: AdminNotification[]
}
