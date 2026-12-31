import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { mockDelay } from '../../services/mockDelay'
import { searchPath } from './navigation'
import {
  clubTotals,
  countEquipment,
  hasStaff,
  isOverdue,
  isSuspended,
  loanLabel,
  overdueLabel,
  systemTotals,
  topRole,
  transferDaysLeft,
  transferRoles,
} from './rules'
import {
  approveClubRequest,
  approveTransfer,
  cancelNextRules,
  clearCase,
  correctLoan,
  grantSuperAdmin,
  liftSuspension,
  markNotificationsRead,
  MY_USER_ID,
  readSnapshot,
  rejectClubRequest,
  rejectTransfer,
  reopenClub,
  resetDemo,
  restoreEquipment,
  revokeSuperAdmin,
  saveRules,
  suspendClub,
  suspendUser,
  type Snapshot,
} from './store'
import type { User } from './types'

export const superAdminKeys = {
  all: ['super-admin'] as const,
  snapshot: ['super-admin', 'snapshot'] as const,
}

/**
 * MOCK: every hook below selects from one snapshot of the store. When the API exists, each hook
 * gets its own endpoint and the pages stay as they are.
 */
function useSnapshot<T>(select: (snapshot: Snapshot) => T) {
  return useQuery({
    queryKey: superAdminKeys.snapshot,
    queryFn: () => mockDelay(null).then(readSnapshot),
    // Members change their requests outside this feature, so a cached copy is never trusted.
    staleTime: 0,
    select,
  })
}

function selectPending(snapshot: Snapshot) {
  const waiting = (entries: { status: string }[]) =>
    entries.filter((entry) => entry.status === 'waiting').length
  const clubRequests =
    waiting(snapshot.clubRequests) +
    snapshot.memberRequests.filter((request) => !request.approved && !request.rejected).length
  const transfers = waiting(snapshot.transfers)
  const cases = waiting(snapshot.cases)
  return { clubRequests, transfers, cases, total: clubRequests + transfers + cases }
}

/** MOCK: how many items wait for a decision (menu badges and the overview). */
export function usePendingCounts() {
  return useSnapshot(selectPending)
}

function selectOverview(snapshot: Snapshot) {
  const { equipment, loans, users } = snapshot
  return {
    pending: selectPending(snapshot),
    totals: systemTotals(snapshot),
    clubs: clubTotals(snapshot),
    overdue: loans
      .filter((loan) => isOverdue(loan))
      .sort((a, b) => a.dueAt - b.dueAt)
      .map((loan) => ({
        id: loan.id,
        club: loan.club,
        quantity: loan.quantity,
        label: overdueLabel(loan),
        equipment: equipment.find((item) => item.id === loan.equipmentId)?.name ?? loan.equipmentId,
        borrower: users.find((user) => user.id === loan.userId)?.name ?? 'ไม่ได้ระบุ',
      })),
    latest: equipment
      .toSorted((a, b) => b.addedAt - a.addedAt)
      .slice(0, 10)
      .map((item) => ({ ...item, ready: countEquipment(item, loans).ready })),
  }
}

/** MOCK: everything on the overview page. */
export function useOverview() {
  return useSnapshot(selectOverview)
}

// ---------- Items that wait for a decision ----------

const personOf = (users: User[], id: string | null) => users.find((user) => user.id === id) ?? null

/** One shape for the sample requests and the real ones. `null`: the Member did not send it. */
function selectClubRequests({ clubRequests, memberRequests, users, clubs }: Snapshot) {
  const nameTaken = (name: string) => clubs.some((club) => club.name === name)
  return [
    ...memberRequests.map((request) => ({
      id: request.key,
      code: null,
      name: request.name,
      nameEn: null,
      type: null,
      purpose: request.description,
      requester: personOf(users, request.userId),
      submittedAt: null,
      document: null,
      maxItems: null,
      maxTime: request.days === null ? null : `${request.days} วัน`,
      guestAllowed: null,
      crossClubAllowed: null,
      access: request.access,
      status: request.approved
        ? ('approved' as const)
        : request.rejected
          ? ('rejected' as const)
          : ('waiting' as const),
      reason: request.reason,
      nameTaken: nameTaken(request.name),
    })),
    ...clubRequests.map((request) => ({
      ...request,
      code: request.id,
      requester: personOf(users, request.userId),
      maxTime: `${request.maxHours} ชม.`,
      access: null,
      reason: request.reason ?? '',
      nameTaken: nameTaken(request.name),
    })),
  ]
}
export type ClubRequestView = ReturnType<typeof selectClubRequests>[number]

/** MOCK: requests that a Member really sent come first, then the sample ones. */
export function useClubRequests() {
  return useSnapshot(selectClubRequests)
}

function selectTransfers({ transfers, users }: Snapshot) {
  return transfers.map((transfer) => ({
    ...transfer,
    from: personOf(users, transfer.fromId),
    to: personOf(users, transfer.toId),
    daysLeft: transferDaysLeft(transfer),
    /** Approving would leave the club without any Staff. */
    leavesNoStaff: !hasStaff(transferRoles(users, transfer), transfer.club),
  }))
}
export type TransferView = ReturnType<typeof selectTransfers>[number]

/** MOCK */
export function useTransfers() {
  return useSnapshot(selectTransfers)
}

function selectCases({ cases, users, equipment, archive, loans }: Snapshot) {
  return cases.map((entry) => {
    const userLoans = loans.filter((loan) => loan.userId === entry.userId)
    return {
      ...entry,
      borrower: personOf(users, entry.userId),
      equipmentName:
        [...equipment, ...archive].find((item) => item.id === entry.equipmentId)?.name ??
        entry.equipmentId,
      loanCount: userLoans.length,
      overdueCount: userLoans.filter((loan) => isOverdue(loan)).length,
      otherCases: cases.filter((other) => other.userId === entry.userId && other.id !== entry.id)
        .length,
    }
  })
}
export type CaseView = ReturnType<typeof selectCases>[number]

/** MOCK */
export function useCases() {
  return useSnapshot(selectCases)
}

// ---------- Data pages ----------

function loanViews({ loans, users, equipment, archive, clubs }: Snapshot) {
  const items = [...equipment, ...archive]
  return loans.map((loan) => ({
    ...loan,
    equipmentName: items.find((item) => item.id === loan.equipmentId)?.name ?? loan.equipmentId,
    borrower: personOf(users, loan.userId),
    clubId: clubs.find((club) => club.name === loan.club)?.id ?? null,
    label: loanLabel(loan),
    overdue: isOverdue(loan),
  }))
}
export type LoanView = ReturnType<typeof loanViews>[number]

/** MOCK */
export function useLoans() {
  return useSnapshot(loanViews)
}

const newestFirst = (loans: LoanView[]) => loans.toSorted((a, b) => b.pickedUpAt - a.pickedUpAt)

function selectClubs(snapshot: Snapshot) {
  const loans = newestFirst(loanViews(snapshot))
  return snapshot.clubs.map((club) => {
    const clubLoans = loans.filter((loan) => loan.club === club.name)
    return {
      ...club,
      admin: personOf(snapshot.users, club.adminId),
      staff: snapshot.users.filter((user) =>
        user.roles.some((entry) => entry.role === 'Staff' && entry.club === club.name),
      ),
      equipmentCount: snapshot.equipment
        .filter((item) => item.club === club.name)
        .reduce((sum, item) => sum + item.total, 0),
      openLoans: clubLoans.filter((loan) => loan.status === 'out').length,
      loans: clubLoans,
    }
  })
}
export type ClubView = ReturnType<typeof selectClubs>[number]

/** MOCK */
export function useClubs() {
  return useSnapshot(selectClubs)
}

const selectClubNames = ({ clubs }: Snapshot) => clubs.map((club) => club.name)

/** MOCK: choices of the club filter. */
export function useClubNames() {
  return useSnapshot(selectClubNames).data ?? []
}

function selectEquipment(snapshot: Snapshot) {
  const loans = newestFirst(loanViews(snapshot))
  return snapshot.equipment.map((item) => ({
    ...item,
    ...countEquipment(item, snapshot.loans),
    clubId: snapshot.clubs.find((club) => club.name === item.club)?.id ?? null,
    openLoans: loans.filter((loan) => loan.equipmentId === item.id && loan.status === 'out'),
  }))
}
export type EquipmentView = ReturnType<typeof selectEquipment>[number]

/** MOCK */
export function useEquipmentList() {
  return useSnapshot(selectEquipment)
}

function selectUsers(snapshot: Snapshot) {
  const loans = newestFirst(loanViews(snapshot))
  return snapshot.users.map((user) => ({
    ...user,
    topRole: topRole(user),
    suspended: isSuspended(user),
    isMe: user.id === MY_USER_ID,
    roles: user.roles.map((entry) => ({
      ...entry,
      clubId: snapshot.clubs.find((club) => club.name === entry.club)?.id ?? null,
    })),
    loans: loans.filter((loan) => loan.userId === user.id),
    /** The case that keeps this person suspended the longest. */
    suspendedCase:
      snapshot.cases
        .filter((entry) => entry.userId === user.id && entry.status === 'suspended')
        .toSorted((a, b) => (b.suspendedUntil ?? 0) - (a.suspendedUntil ?? 0))
        .at(0) ?? null,
  }))
}
export type UserView = ReturnType<typeof selectUsers>[number]

/** MOCK */
export function useUsers() {
  return useSnapshot(selectUsers)
}

const selectArchive = (snapshot: Snapshot) => snapshot.archive

/** MOCK */
export function useArchive() {
  return useSnapshot(selectArchive)
}

const selectRules = ({ rules, pastRules, nextRules }: Snapshot) => ({
  rules,
  pastRules,
  nextRules,
})

/** MOCK */
export function useRules() {
  return useSnapshot(selectRules)
}

/** The log has no numbers of its own, so the place in the list stands in for one. */
const selectAudit = (snapshot: Snapshot) =>
  snapshot.audit.map((entry, index) => ({
    ...entry,
    id: String(snapshot.audit.length - index),
  }))
export type AuditView = ReturnType<typeof selectAudit>[number]

/** MOCK: newest first. */
export function useAudit() {
  return useSnapshot(selectAudit)
}

const selectNotifications = (snapshot: Snapshot) => snapshot.notifications

export function useNotifications() {
  return useSnapshot(selectNotifications)
}

const MAX_RESULTS = 7

/** MOCK: searches clubs, equipment, people and loan numbers. An empty query finds nothing. */
export function useGlobalSearch(query: string) {
  const text = query.trim().toLowerCase()
  return useSnapshot((snapshot) => {
    if (!text) return []
    const matches = (...values: string[]) =>
      values.some((value) => value.toLowerCase().includes(text))
    return [
      ...snapshot.clubs
        .filter((club) => matches(club.name))
        .map((club) => ({ title: club.name, detail: 'ชมรม', to: searchPath('clubs', club.id) })),
      ...snapshot.equipment
        .filter((item) => matches(item.name, item.id))
        .map((item) => ({
          title: item.name,
          detail: item.id,
          to: searchPath('equipment', item.id),
        })),
      ...snapshot.users
        .filter((user) => matches(user.name, user.studentId))
        .map((user) => ({
          title: user.name,
          detail: user.studentId,
          to: searchPath('users', user.id),
        })),
      ...snapshot.loans
        .filter((loan) => matches(loan.id))
        .map((loan) => ({
          title: loan.id,
          detail: snapshot.equipment.find((item) => item.id === loan.equipmentId)?.name ?? '',
          to: searchPath('loans', loan.id),
        })),
    ].slice(0, MAX_RESULTS)
  })
}

/** Runs a store change, then shows the new snapshot at once in every open view. */
function useStoreMutation<T>(change: (input: T) => void) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (input: T) => change(input),
    onSuccess: async () => {
      // A read already in flight would put the old data back.
      await client.cancelQueries({ queryKey: superAdminKeys.all })
      client.setQueryData(superAdminKeys.snapshot, readSnapshot())
    },
  })
}

export function useMarkNotificationsRead() {
  return useStoreMutation(markNotificationsRead)
}

export function useApproveClubRequest() {
  return useStoreMutation(approveClubRequest)
}

export function useRejectClubRequest() {
  return useStoreMutation(rejectClubRequest)
}

export function useApproveTransfer() {
  return useStoreMutation(approveTransfer)
}

export function useRejectTransfer() {
  return useStoreMutation(rejectTransfer)
}

export function useClearCase() {
  return useStoreMutation(clearCase)
}

export function useSuspendUser() {
  return useStoreMutation(suspendUser)
}

export function useLiftSuspension() {
  return useStoreMutation(liftSuspension)
}

export function useSuspendClub() {
  return useStoreMutation(suspendClub)
}

export function useReopenClub() {
  return useStoreMutation(reopenClub)
}

export function useCorrectLoan() {
  return useStoreMutation(correctLoan)
}

export function useGrantSuperAdmin() {
  return useStoreMutation(grantSuperAdmin)
}

export function useRevokeSuperAdmin() {
  return useStoreMutation(revokeSuperAdmin)
}

export function useRestoreEquipment() {
  return useStoreMutation(restoreEquipment)
}

export function useSaveRules() {
  return useStoreMutation(saveRules)
}

export function useCancelNextRules() {
  return useStoreMutation<void>(cancelNextRules)
}

export function useResetDemo() {
  return useStoreMutation<void>(resetDemo)
}
