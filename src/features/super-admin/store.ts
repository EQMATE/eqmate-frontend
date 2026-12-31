import { activationRequests, approveActivation, rejectActivation } from '../clubs/club-directory'
import {
  correctScore,
  countEquipment,
  formatDate,
  isValidReturn,
  LOAN_STATUS_LABELS,
  ruleChanges,
  rulesAt,
  scoreDelta,
  startOfToday,
  SUPER_ADMIN_NOW,
  suspensionEnd,
  topRole,
  transferDaysLeft,
  transferRoles,
} from './rules'
import { createSeed } from './seed'
import type {
  AuditEntry,
  CentralRules,
  Equipment,
  Loan,
  SeriousCase,
  SuperAdminState,
} from './types'

/**
 * MOCK ONLY: no Super Admin API exists yet. Changes live in `sessionStorage`, so they survive a
 * refresh and end with the tab. Pages never import this file; they use the hooks in `api.ts`.
 */
const STORAGE_KEY = 'eqmate-super-admin'

function read(): SuperAdminState {
  const saved = sessionStorage.getItem(STORAGE_KEY)
  // The seed fills in parts that a copy saved by an older version does not have.
  return { ...createSeed(), ...(saved ? (JSON.parse(saved) as Partial<SuperAdminState>) : null) }
}

function write(state: SuperAdminState) {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

/** The sample data plus the club requests a Member really sent from `/member/clubs/new`. */
export function readSnapshot() {
  return { ...read(), memberRequests: activationRequests() }
}
export type Snapshot = ReturnType<typeof readSnapshot>

export function markNotificationsRead(ids: string[]) {
  const state = read()
  write({
    ...state,
    notifications: state.notifications.map((entry) =>
      ids.includes(entry.id) ? { ...entry, read: true } : entry,
    ),
  })
}

function audited(
  state: SuperAdminState,
  type: AuditEntry['type'],
  action: string,
  target: string,
): SuperAdminState {
  return {
    ...state,
    audit: [{ at: SUPER_ADMIN_NOW, who: 'พี่บี', action, target, type }, ...state.audit],
  }
}

const nameOf = (state: SuperAdminState, userId: string) =>
  state.users.find((user) => user.id === userId)?.name ?? userId

/** The item to decide on. It throws when another tab has decided already. */
function waiting<T extends { id: string; status: string }>(items: T[], id: string): T {
  const item = items.find((entry) => entry.id === id)
  if (item?.status !== 'waiting') throw new Error('เรื่องนี้พิจารณาไปแล้ว')
  return item
}

function requireReason(reason: string): string {
  const text = reason.trim()
  if (!text) throw new Error('กรุณาระบุเหตุผล')
  return text
}

function change<T extends { id: string }>(items: T[], id: string, patch: Partial<T>): T[] {
  return items.map((item) => (item.id === id ? { ...item, ...patch } : item))
}

// ---------- Club requests ----------

/** Adds the approved club and makes the person who asked for it its first Group Admin. */
function openClub(
  state: SuperAdminState,
  request: { name: string; userId: string | null; type?: string },
): SuperAdminState {
  // Equipment and loans find their club by name, so two clubs cannot share one.
  if (state.clubs.some((club) => club.name === request.name)) throw new Error('มีชมรมชื่อนี้แล้ว')
  const requester = state.users.find((user) => user.id === request.userId)
  const lastNumber = Math.max(...state.clubs.map((club) => Number(club.id.replace('CL-', ''))))
  const next: SuperAdminState = {
    ...state,
    clubs: [
      ...state.clubs,
      {
        id: `CL-${String(lastNumber + 1).padStart(2, '0')}`,
        name: request.name,
        type: request.type ?? 'ไม่ได้ระบุ',
        adminId: requester?.id ?? null,
        members: requester ? 1 : 0,
        active: true,
        suspendedReason: '',
      },
    ],
    users: state.users.map((user) =>
      user === requester
        ? { ...user, roles: [...user.roles, { role: 'Group Admin', club: request.name }] }
        : user,
    ),
  }
  return audited(next, 'ชมรม', 'อนุมัติเปิดชมรม', request.name)
}

/** A request that a Member really sent. Its id is the storage key. */
function memberRequest(id: string) {
  const request = activationRequests().find((entry) => entry.key === id)
  if (request && (request.approved || request.rejected)) throw new Error('เรื่องนี้พิจารณาไปแล้ว')
  return request
}

export function approveClubRequest(id: string) {
  const state = read()
  const sent = memberRequest(id)
  if (sent) {
    write(openClub(state, sent))
    approveActivation(id)
    return
  }
  const request = waiting(state.clubRequests, id)
  write({
    ...openClub(state, request),
    clubRequests: change(state.clubRequests, id, { status: 'approved' }),
  })
}

export function rejectClubRequest(input: { id: string; reason: string }) {
  const state = read()
  const reason = requireReason(input.reason)
  const sent = memberRequest(input.id)
  const { name } = sent ?? waiting(state.clubRequests, input.id)
  write(
    audited(
      {
        ...state,
        clubRequests: change(state.clubRequests, input.id, { status: 'rejected', reason }),
      },
      'ชมรม',
      'ไม่อนุมัติเปิดชมรม',
      `${name} · ${reason}`,
    ),
  )
  if (sent) rejectActivation(input.id, reason)
}

// ---------- President transfers ----------

export function approveTransfer(id: string) {
  const state = read()
  const transfer = waiting(state.transfers, id)
  if (transferDaysLeft(transfer) === 0) throw new Error('คำขอนี้หมดอายุแล้ว')
  write(
    audited(
      {
        ...state,
        transfers: change(state.transfers, id, { status: 'approved' }),
        clubs: state.clubs.map((club) =>
          club.name === transfer.club ? { ...club, adminId: transfer.toId } : club,
        ),
        users: transferRoles(state.users, transfer),
      },
      'โอนประธาน',
      'อนุมัติโอนประธาน',
      `${transfer.club} → ${nameOf(state, transfer.toId)}`,
    ),
  )
}

export function rejectTransfer(input: { id: string; reason: string }) {
  const state = read()
  const rejectReason = requireReason(input.reason)
  const transfer = waiting(state.transfers, input.id)
  write(
    audited(
      {
        ...state,
        transfers: change(state.transfers, input.id, { status: 'rejected', rejectReason }),
      },
      'โอนประธาน',
      'ไม่อนุมัติโอนประธาน',
      `${transfer.club} · ${rejectReason}`,
    ),
  )
}

// ---------- Serious cases ----------

export function clearCase(input: { id: string; reason: string }) {
  const state = read()
  const reason = requireReason(input.reason)
  const entry = waiting(state.cases, input.id)
  write(
    audited(
      { ...state, cases: change(state.cases, input.id, { status: 'cleared', reason }) },
      'เคส',
      'ปิดเคส ไม่ผิด',
      `${nameOf(state, entry.userId)} · ${input.id}`,
    ),
  )
}

/** The latest end of the suspensions that still count, so one case never shortens another. */
function suspendedUntil(cases: SeriousCase[], userId: string): number | null {
  const ends = cases
    .filter((entry) => entry.userId === userId && entry.status === 'suspended')
    .map((entry) => entry.suspendedUntil ?? 0)
  return ends.length ? Math.max(...ends) : null
}

export function suspendUser(input: { id: string; days: number; reason: string }) {
  const state = read()
  const reason = requireReason(input.reason)
  const { userId } = waiting(state.cases, input.id)
  const cases = change(state.cases, input.id, {
    status: 'suspended',
    days: input.days,
    suspendedUntil: suspensionEnd(input.days),
    reason,
  })
  write(
    audited(
      {
        ...state,
        cases,
        users: change(state.users, userId, { suspendedUntil: suspendedUntil(cases, userId) }),
      },
      'เคส',
      `ระงับสิทธิ์ ${input.days} วัน`,
      `${nameOf(state, userId)} · ${input.id}`,
    ),
  )
}

export function liftSuspension(input: { id: string; reason: string }) {
  const state = read()
  const liftReason = requireReason(input.reason)
  const entry = state.cases.find((item) => item.id === input.id)
  if (entry?.status !== 'suspended') throw new Error('เคสนี้ไม่ได้ระงับสิทธิ์อยู่')
  const cases = change(state.cases, input.id, { status: 'lifted', liftReason })
  write(
    audited(
      {
        ...state,
        cases,
        users: change(state.users, entry.userId, {
          suspendedUntil: suspendedUntil(cases, entry.userId),
        }),
      },
      'เคส',
      'ปลดระงับสิทธิ์',
      `${nameOf(state, entry.userId)} · ${liftReason}`,
    ),
  )
}

// ---------- Clubs ----------

export function suspendClub(input: { id: string; reason: string }) {
  const state = read()
  const suspendedReason = requireReason(input.reason)
  const club = state.clubs.find((entry) => entry.id === input.id)
  if (!club?.active) throw new Error('ชมรมนี้ถูกระงับอยู่แล้ว')
  write(
    audited(
      { ...state, clubs: change(state.clubs, input.id, { active: false, suspendedReason }) },
      'ชมรม',
      'ระงับชมรม',
      `${club.name} · ${suspendedReason}`,
    ),
  )
}

export function reopenClub(id: string) {
  const state = read()
  const club = state.clubs.find((entry) => entry.id === id)
  if (!club || club.active) throw new Error('ชมรมนี้เปิดใช้อยู่แล้ว')
  write(
    audited(
      { ...state, clubs: change(state.clubs, id, { active: true, suspendedReason: '' }) },
      'ชมรม',
      'เปิดใช้ชมรม',
      club.name,
    ),
  )
}

// ---------- Loans ----------

export type LoanCorrection = {
  id: string
  status: Loan['status']
  /** Required for `returned`, ignored for the others. */
  returnedAt: number | null
  reason: string
}

/** Fixes a loan that was recorded wrongly, and the borrower's score with it. */
export function correctLoan(input: LoanCorrection) {
  const state = read()
  const correction = requireReason(input.reason)
  const loan = state.loans.find((entry) => entry.id === input.id)
  if (!loan) throw new Error('ไม่พบรายการยืมนี้')
  const returnedAt = input.status === 'returned' ? input.returnedAt : null
  if (input.status === loan.status && returnedAt === loan.returnedAt)
    throw new Error('ยังไม่ได้เปลี่ยนอะไร')
  if (input.status === 'returned' && (returnedAt === null || !isValidReturn(loan, returnedAt)))
    throw new Error('เวลาคืนต้องอยู่หลังรับของ และไม่เกินตอนนี้')
  if (input.status === 'out') {
    const item = state.equipment.find((entry) => entry.id === loan.equipmentId)
    if (!item || countEquipment(item, state.loans).ready < loan.quantity)
      throw new Error('อุปกรณ์ที่พร้อมใช้ไม่พอ จึงเปลี่ยนเป็นกำลังยืมไม่ได้')
  }
  const points =
    returnedAt === null ? 0 : scoreDelta(loan.dueAt, returnedAt, rulesAt(state, returnedAt))
  const borrower = state.users.find((user) => user.id === loan.userId)
  // Accounts without a score keep none.
  const result =
    borrower?.score == null ? null : correctScore(borrower.score, points, loan.scoreDelta)
  write(
    audited(
      {
        ...state,
        loans: change(state.loans, loan.id, {
          status: input.status,
          returnedAt,
          scoreDelta: result?.applied ?? 0,
          correction,
        }),
        users: result ? change(state.users, loan.userId, { score: result.score }) : state.users,
      },
      'ยืม–คืน',
      `แก้สถานะเป็น${LOAN_STATUS_LABELS[input.status]}`,
      `${loan.id} · ${correction}`,
    ),
  )
}

// ---------- Users ----------

/** The signed-in Super Admin of the sample data. */
export const MY_USER_ID = 'me'

export function grantSuperAdmin(id: string) {
  const state = read()
  const user = state.users.find((entry) => entry.id === id)
  if (!user || topRole(user) === 'Super Admin') throw new Error('บัญชีนี้มีสิทธิ์อยู่แล้ว')
  const roles = [...user.roles, { role: 'Super Admin' as const, club: 'ทั้งระบบ' }]
  write(
    audited(
      { ...state, users: change(state.users, id, { roles }) },
      'สิทธิ์',
      'ให้สิทธิ์ Super Admin',
      user.name,
    ),
  )
}

export function revokeSuperAdmin(id: string) {
  if (id === MY_USER_ID) throw new Error('ถอนสิทธิ์บัญชีของตัวเองไม่ได้')
  const state = read()
  const user = state.users.find((entry) => entry.id === id)
  if (!user || topRole(user) !== 'Super Admin') throw new Error('บัญชีนี้ไม่มีสิทธิ์ Super Admin')
  const roles = user.roles.filter((entry) => entry.role !== 'Super Admin')
  write(
    audited(
      { ...state, users: change(state.users, id, { roles }) },
      'สิทธิ์',
      'ถอนสิทธิ์ Super Admin',
      user.name,
    ),
  )
}

// ---------- Archive ----------

export function restoreEquipment(id: string) {
  const state = read()
  const archived = state.archive.find((entry) => entry.id === id)
  if (!archived) throw new Error('รายการนี้ถูกกู้คืนไปแล้ว')
  const item: Equipment = {
    id: archived.id,
    name: archived.name,
    club: archived.club,
    category: archived.category,
    total: archived.total,
    broken: archived.broken,
    addedAt: archived.addedAt,
  }
  write(
    audited(
      {
        ...state,
        archive: state.archive.filter((entry) => entry.id !== id),
        equipment: [...state.equipment, item],
      },
      'อุปกรณ์',
      'กู้คืนอุปกรณ์',
      item.name,
    ),
  )
}

// ---------- Central rules ----------

/** Rules that start today count at once; a later day keeps them waiting and replaces the ones that wait. */
export function saveRules({ values, from }: { values: CentralRules; from: number }) {
  const state = read()
  const changes = ruleChanges(state.rules, values)
  if (!changes.length) throw new Error('ยังไม่ได้เปลี่ยนอะไร')
  // `!(>=)` also refuses an unreadable date.
  if (!(from >= startOfToday())) throw new Error('วันเริ่มใช้ต้องเป็นวันนี้หรือหลังจากนี้')
  const next: SuperAdminState =
    from <= SUPER_ADMIN_NOW
      ? {
          ...state,
          rules: values,
          pastRules: [...state.pastRules, { until: from, values: state.rules }],
          nextRules: null,
        }
      : { ...state, nextRules: { from, values } }
  write(audited(next, 'กติกา', 'แก้กติกากลาง', changes.map((change) => change.label).join(', ')))
}

export function cancelNextRules() {
  const state = read()
  if (!state.nextRules) throw new Error('ไม่มีกติกาที่ตั้งไว้')
  write(
    audited(
      { ...state, nextRules: null },
      'กติกา',
      'ยกเลิกกติกาที่ตั้งไว้',
      `เริ่ม ${formatDate(state.nextRules.from)}`,
    ),
  )
}

/** Back to the sample data. Requests sent by a Member keep their result, so their clubs stay. */
export function resetDemo() {
  const approved = activationRequests().filter((request) => request.approved)
  if (approved.length)
    write(approved.reduce((state, request) => openClub(state, request), createSeed()))
  else sessionStorage.removeItem(STORAGE_KEY)
}
