import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { mockDelay } from '../../services/mockDelay'
import { MOCK_NOW_TIME, MOCK_TODAY } from '../../services/mockToday'
import {
  approveRequest,
  INVENTORY_QUERY_ROOT,
  readRequest,
  readRequests,
  REQUEST_QUERY_ROOT,
  sweepNoShows,
} from '../../services/staffWorkflow'
import { buildDashboard } from './handover'
import { mockHandovers } from './handoverMocks'
import { mockBorrowers, mockDashboard, mockRequests } from './mocks'
import { buildRequestListItems } from './requestList'
import type { ApprovePayload, BorrowRequest, RejectPayload } from './types'

export const borrowingKeys = {
  dashboard: ['borrowing', 'dashboard'] as const,
  /** Request list (all tabs): requests and handovers together, so one snapshot feeds every tab. */
  list: ['borrowing', 'request-list'] as const,
  request: (id: string) => [...REQUEST_QUERY_ROOT, id] as const,
  borrower: (id: string) => ['borrowing', 'borrowers', id] as const,
}

/** Defined here (not in handoverApi) so decisions can drop them without an import cycle. */
export const handoverKeys = {
  all: ['borrowing', 'handovers'] as const,
  detail: (id: string) => ['borrowing', 'handovers', id] as const,
}

/** MOCK: staff dashboard summary (pending approvals, today's overview, pickups, returns). */
export function useDashboardSummary() {
  return useQuery({
    queryKey: borrowingKeys.dashboard,
    queryFn: () => {
      sweepNoShows()
      return mockDelay(buildDashboard(mockDashboard, mockHandovers, mockRequests))
    },
  })
}

/**
 * MOCK: every request-list record (รออนุมัติ / กำลังยืม / ประวัติ), built from the same stores as the dashboard.
 * Pending requests carry live stock, so a card knows whether it is all-available (inline approve, D-Q2).
 */
export function useRequestList() {
  return useQuery({
    queryKey: borrowingKeys.list,
    queryFn: () =>
      mockDelay(null).then(() =>
        buildRequestListItems(readRequests(), structuredClone(mockHandovers)),
      ),
    // Stock screens do not invalidate this list; refetch on every visit so the all-available check is current.
    staleTime: 0,
  })
}

/**
 * MOCK: who a borrower is, with the score of the mock data; `null` when the id is unknown. Separate from the
 * records, so a borrower without any is not "not found" (BP-AC9).
 */
export function useBorrower(id: string) {
  return useQuery({
    queryKey: borrowingKeys.borrower(id),
    queryFn: () => mockDelay(Object.values(mockBorrowers).find((borrower) => borrower.id === id) ?? null),
  })
}

/**
 * MOCK: one borrow request for the review page; `null` when the id is unknown. A pending request carries
 * the live stock of each line from inventory (E0-Q1); a decided one keeps what was stored.
 */
export function useBorrowRequest(id: string) {
  return useQuery({
    queryKey: borrowingKeys.request(id),
    queryFn: () => mockDelay(null).then(() => readRequest(id)),
  })
}

/** MOCK: changes the in-memory store only (nothing is persisted; a reload resets it). */
async function decide(id: string, apply: (request: BorrowRequest) => void): Promise<BorrowRequest> {
  await mockDelay(null)
  const request = mockRequests.find((entry) => entry.id === id)
  if (!request) throw new Error('ไม่พบคำขอนี้')
  if (request.status !== 'pending') throw new Error('คำขอนี้ถูกดำเนินการไปแล้ว')
  apply(request)
  request.decidedAt = `${MOCK_TODAY}T${MOCK_NOW_TIME}`
  return structuredClone(request)
}

/** Stores the decided request and drops every cached view that depends on its status. */
function useDecisionSuccess(id: string) {
  const queryClient = useQueryClient()
  return async (request: BorrowRequest) => {
    queryClient.setQueryData(borrowingKeys.request(id), request)
    queryClient.removeQueries({ queryKey: borrowingKeys.dashboard })
    // A mounted list (inline reject) refetches before the mutation resolves, so the card leaves at once;
    // an unmounted one is dropped so it never flashes the old tab on return.
    queryClient.removeQueries({ queryKey: borrowingKeys.list, type: 'inactive' })
    queryClient.removeQueries({ queryKey: handoverKeys.all, exact: true })
    queryClient.removeQueries({ queryKey: handoverKeys.detail(id) })
    // Approve reserves stock: no stock screen, and no other request's review page (live stock), may show old counts.
    queryClient.removeQueries({ queryKey: INVENTORY_QUERY_ROOT, type: 'inactive' })
    queryClient.removeQueries({ queryKey: REQUEST_QUERY_ROOT, type: 'inactive' })
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: borrowingKeys.list }),
      queryClient.invalidateQueries({ queryKey: INVENTORY_QUERY_ROOT }),
    ])
  }
}

/**
 * MOCK: approve with the chosen quantities (services/staffWorkflow.ts, AC-E1): validated against live
 * stock (E-Q2, nothing is written when a line exceeds it), stock reserved, quantities and a before/after
 * snapshot stored, and the waiting handover created, so the request moves from รออนุมัติ to รับของ.
 */
export function useApproveRequest(id: string) {
  const queryClient = useQueryClient()
  const onSuccess = useDecisionSuccess(id)
  return useMutation({
    mutationFn: (payload: ApprovePayload) =>
      mockDelay(null).then(() => approveRequest(id, payload.quantities)),
    onSuccess,
    // A blocked approval (E-Q2) redraws the page with the live numbers its message quotes, and the list
    // re-checks which cards may still approve inline.
    onError: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: borrowingKeys.request(id) }),
        queryClient.invalidateQueries({ queryKey: borrowingKeys.list }),
      ]),
  })
}

/** MOCK: reject with a reason; the reason is stored and shown in the request list ประวัติ. */
export function useRejectRequest(id: string) {
  const onSuccess = useDecisionSuccess(id)
  return useMutation({
    mutationFn: (payload: RejectPayload) =>
      decide(id, (request) => {
        request.status = 'rejected'
        request.rejection = { reason: payload.reason, details: payload.details }
      }),
    onSuccess,
  })
}
