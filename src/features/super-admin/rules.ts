import type {
  CentralRules,
  ClubRole,
  Equipment,
  Loan,
  OwnershipTransfer,
  RuleBook,
  SuperAdminState,
  User,
} from './types'

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR
const BANGKOK_OFFSET = 7 * HOUR

/** "2026-12-21T10:00" in Bangkok → epoch milliseconds, whatever the device time zone is. */
export function bangkok(local: string): number {
  return Date.parse(`${local}:00+07:00`)
}

/** MOCK: the "now" of the Super Admin data. Separate from the Staff `MOCK_TODAY`. */
export const SUPER_ADMIN_NOW = bangkok('2026-12-21T10:00')

/** The 15 minutes of grace are not confirmed by the team yet. */
export const DEFAULT_RULES: CentralRules = {
  maxItems: 3,
  maxHours: 72,
  guestAllowed: true,
  crossClubAllowed: true,
  graceMinutes: 15,
  lateUpTo1h: 0.1,
  lateUpTo24h: 0.2,
  lateUpTo72h: 0.5,
  lateOver72h: 1,
  minScore: 2,
}

// Not confirmed by the team yet (SPEC §3): change them here only.
export const SUSPENSION_DAYS = [7, 30, 90] as const
export const DEFAULT_SUSPENSION_DAYS = 30
export const FORMER_PRESIDENT_ROLE: ClubRole = 'Member'

/** A president transfer must be decided within this many days after it was sent. */
export const TRANSFER_DAYS = 7

const ON_TIME_POINTS = 0.1
const MAX_SCORE = 5

// ---------- Score ----------

/** Points for returning at `returnedAt`. Every limit is inclusive: exactly 1 hour late is still "up to 1 hour". */
export function scoreDelta(dueAt: number, returnedAt: number, rules: CentralRules): number {
  const late = returnedAt - dueAt
  if (late <= 0) return ON_TIME_POINTS
  if (late <= rules.graceMinutes * MINUTE) return 0
  if (late <= HOUR) return -rules.lateUpTo1h
  if (late <= DAY) return -rules.lateUpTo24h
  if (late <= 3 * DAY) return -rules.lateUpTo72h
  return -rules.lateOver72h
}

/** Swaps the points a loan gave before for the new ones. The score stays within 0.0–5.0, one decimal. */
export function applyScore(score: number, delta: number, previousDelta = 0): number {
  const next = Math.round((score - previousDelta + delta) * 10) / 10
  return Math.min(MAX_SCORE, Math.max(0, next))
}

/**
 * The score after a loan is corrected. `applied` is what the loan really changed (less than the
 * points when the score stops at 0 or 5), so the next correction takes back exactly that.
 */
export function correctScore(score: number, delta: number, previousDelta: number) {
  const next = applyScore(score, delta, previousDelta)
  return { score: next, applied: Math.round((next - (score - previousDelta)) * 10) / 10 }
}

/** "+0.1", "0.0", "−0.2" */
export function formatPoints(points: number): string {
  return `${points > 0 ? '+' : points < 0 ? '−' : ''}${Math.abs(points).toFixed(1)}`
}

// ---------- Central rules ----------

/** The rules that count at `time`. A return is scored with the rules of the moment it came back. */
export function rulesAt({ rules, pastRules, nextRules }: RuleBook, time: number): CentralRules {
  if (nextRules && time >= nextRules.from) return nextRules.values
  return pastRules.find((entry) => time < entry.until)?.values ?? rules
}

type RuleField = {
  key: Exclude<keyof CentralRules, 'guestAllowed' | 'crossClubAllowed'>
  label: string
  unit: string
  step: number
  min: number
  max: number
}

/** Clubs start with these and may change them. */
export const BORROW_FIELDS: RuleField[] = [
  { key: 'maxItems', label: 'ยืมได้สูงสุดต่อคน', unit: 'ชิ้น', step: 1, min: 1, max: 20 },
  { key: 'maxHours', label: 'ยืมได้นานสุด', unit: 'ชม.', step: 24, min: 24, max: 720 },
]
export const BORROW_SWITCHES = [
  { key: 'guestAllowed', label: 'คนนอกชมรมยืมได้' },
  { key: 'crossClubAllowed', label: 'ยืมข้ามชมรมได้' },
] as const
const points = { unit: 'คะแนน', step: 0.1, min: 0, max: MAX_SCORE }
/** The same for every club. */
export const SCORE_FIELDS: RuleField[] = [
  { key: 'graceMinutes', label: 'ผ่อนผัน', unit: 'นาที', step: 5, min: 0, max: 60 },
  { key: 'lateUpTo1h', label: 'ช้าไม่เกิน 1 ชม.', ...points },
  { key: 'lateUpTo24h', label: 'ช้าไม่เกิน 24 ชม.', ...points },
  { key: 'lateUpTo72h', label: 'ช้าไม่เกิน 72 ชม.', ...points },
  { key: 'lateOver72h', label: 'ช้าเกิน 72 ชม.', ...points },
  { key: 'minScore', label: 'หยุดยืมเมื่อต่ำกว่า', ...points },
]
const RULE_FIELDS = [...BORROW_FIELDS, ...BORROW_SWITCHES, ...SCORE_FIELDS]

/** "3", "−0.2", "เปิด" */
export function formatRule(key: keyof CentralRules, values: CentralRules): string {
  const value = values[key]
  if (typeof value === 'boolean') return value ? 'เปิด' : 'ปิด'
  if (key === 'minScore') return value.toFixed(1)
  return key.startsWith('late') ? formatPoints(-value) : String(value)
}

/** What differs between two sets of rules, in the order of the page. */
export function ruleChanges(from: CentralRules, to: CentralRules) {
  return RULE_FIELDS.filter(({ key }) => from[key] !== to[key]).map(({ key, label }) => ({
    key,
    label,
    before: formatRule(key, from),
    after: formatRule(key, to),
  }))
}

/** MOCK: the start day that the rules page suggests. */
export const DEFAULT_RULES_START = '2027-01-01'

/** The first moment of today in Bangkok. New rules cannot start before it. */
export function startOfToday(now = SUPER_ADMIN_NOW): number {
  return bangkok(`${toDateInputs(now).date}T00:00`)
}

// ---------- Time ----------

const MONTHS = [
  'ม.ค.',
  'ก.พ.',
  'มี.ค.',
  'เม.ย.',
  'พ.ค.',
  'มิ.ย.',
  'ก.ค.',
  'ส.ค.',
  'ก.ย.',
  'ต.ค.',
  'พ.ย.',
  'ธ.ค.',
]

/** "21 ธ.ค." */
export function formatDay(time: number): string {
  const date = new Date(time + BANGKOK_OFFSET)
  return `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]}`
}

/** "20 ม.ค. 2570" */
export function formatDate(time: number): string {
  return `${formatDay(time)} ${new Date(time + BANGKOK_OFFSET).getUTCFullYear() + 543}`
}

/** "21 ธ.ค. · 08:05" */
export function formatDayTime(time: number): string {
  return `${formatDay(time)} · ${new Date(time + BANGKOK_OFFSET).toISOString().slice(11, 16)}`
}

/** Values for `<input type="date">` and `<input type="time">`, in Bangkok time. */
export function toDateInputs(time: number): { date: string; time: string } {
  const text = new Date(time + BANGKOK_OFFSET).toISOString()
  return { date: text.slice(0, 10), time: text.slice(11, 16) }
}

// ---------- Decisions ----------

/** "อื่น ๆ" says nothing alone, so it needs details. An empty result means: not ready to send. */
export const OTHER_REASON = 'อื่น ๆ'

export function fullReason(choice: string, details: string): string {
  const text = details.trim()
  if (choice === OTHER_REASON) return text
  return choice && text ? `${choice} · ${text}` : choice
}

export function suspensionEnd(days: number, now = SUPER_ADMIN_NOW): number {
  return now + days * DAY
}

export function transferDeadline(transfer: Pick<OwnershipTransfer, 'submittedAt'>): number {
  return transfer.submittedAt + TRANSFER_DAYS * DAY
}

/** Whole days left, rounded up. 0: the request has expired. */
export function transferDaysLeft(
  transfer: Pick<OwnershipTransfer, 'submittedAt'>,
  now = SUPER_ADMIN_NOW,
): number {
  return Math.max(0, Math.ceil((transferDeadline(transfer) - now) / DAY))
}

/** The new person takes the club over; the old president steps back. Other clubs stay as they are. */
export function transferRoles(users: User[], { club, fromId, toId }: OwnershipTransfer): User[] {
  const withRole = (user: User, role: ClubRole) => ({
    ...user,
    roles: [...user.roles.filter((entry) => entry.club !== club), { role, club }],
  })
  return users.map((user) => {
    if (user.id === toId) return withRole(user, 'Group Admin')
    return user.id === fromId ? withRole(user, FORMER_PRESIDENT_ROLE) : user
  })
}

export function hasStaff(users: User[], club: string): boolean {
  return users.some((user) =>
    user.roles.some((entry) => entry.role === 'Staff' && entry.club === club),
  )
}

// ---------- Loans ----------

export function isOverdue(loan: Loan, now = SUPER_ADMIN_NOW): boolean {
  return loan.status === 'out' && loan.dueAt < now
}

/** A loan cannot come back before it was picked up, or in the future. */
export function isValidReturn(loan: Loan, returnedAt: number, now = SUPER_ADMIN_NOW): boolean {
  return returnedAt >= loan.pickedUpAt && returnedAt <= now
}

/** "เกิน 17 ชม." below one day, then whole days. */
export function overdueLabel(loan: Loan, now = SUPER_ADMIN_NOW): string {
  const hours = Math.floor((now - loan.dueAt) / HOUR)
  if (hours < 1) return 'เกินไม่ถึง 1 ชม.'
  return hours < 24 ? `เกิน ${hours} ชม.` : `เกิน ${Math.floor(hours / 24)} วัน`
}

export const LOAN_STATUS_LABELS: Record<Loan['status'], string> = {
  returned: 'คืนแล้ว',
  out: 'กำลังยืม',
  cancelled: 'ยกเลิก',
}

export function loanLabel(loan: Loan): string {
  return isOverdue(loan) ? overdueLabel(loan) : LOAN_STATUS_LABELS[loan.status]
}

// ---------- Users ----------

export function isSuspended(user: User, now = SUPER_ADMIN_NOW): boolean {
  return user.suspendedUntil !== null && user.suspendedUntil > now
}

const ROLE_ORDER: ClubRole[] = ['Super Admin', 'Group Admin', 'Staff', 'Member']

/** `null`: a CMU account that is in no club yet. */
export function topRole(user: User): ClubRole | null {
  return ROLE_ORDER.find((role) => user.roles.some((entry) => entry.role === role)) ?? null
}

// ---------- Equipment totals ----------

export type EquipmentCounts = { total: number; ready: number; borrowed: number; broken: number }

/** total = ready + borrowed + broken */
export function countEquipment(item: Equipment, loans: Loan[]): EquipmentCounts {
  const borrowed = loans
    .filter((loan) => loan.equipmentId === item.id && loan.status === 'out')
    .reduce((sum, loan) => sum + loan.quantity, 0)
  return {
    total: item.total,
    ready: item.total - borrowed - item.broken,
    borrowed,
    broken: item.broken,
  }
}

function sumCounts(items: Equipment[], loans: Loan[]): EquipmentCounts {
  return items
    .map((item) => countEquipment(item, loans))
    .reduce(
      (sum, item) => ({
        total: sum.total + item.total,
        ready: sum.ready + item.ready,
        borrowed: sum.borrowed + item.borrowed,
        broken: sum.broken + item.broken,
      }),
      { total: 0, ready: 0, borrowed: 0, broken: 0 },
    )
}

/** The system total also counts archived equipment, so archiving or restoring never changes it. */
export function systemTotals(state: Pick<SuperAdminState, 'equipment' | 'archive' | 'loans'>) {
  const active = sumCounts(state.equipment, state.loans)
  const archived = state.archive.reduce((sum, item) => sum + item.total, 0)
  return { ...active, archived, total: active.total + archived }
}

/** Clubs that own equipment, largest first. */
export function clubTotals(state: Pick<SuperAdminState, 'clubs' | 'equipment' | 'loans'>) {
  return state.clubs
    .map((club) => ({
      name: club.name,
      ...sumCounts(
        state.equipment.filter((item) => item.club === club.name),
        state.loans,
      ),
    }))
    .filter((club) => club.total > 0)
    .sort((a, b) => b.total - a.total)
}

// ---------- Text ----------

/** Two letters for an avatar: "กันต์ธีร์" → "กน" (vowels and tone marks are dropped). */
export function initials(name: string): string {
  return name.replace(/[เแโใไ]|\p{M}/gu, '').slice(0, 2)
}
