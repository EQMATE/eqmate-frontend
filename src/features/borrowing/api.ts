import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { mockDelay } from '../../services/mockDelay'
import { MOCK_NOW_TIME, MOCK_TODAY } from '../../services/mockToday'
import { dashboardAfterHandovers } from './handover'
import { mockHandovers } from './handoverMocks'
import { mockDashboard, mockRequests } from './mocks'
import { buildRequestListItems } from './requestList'
import type { ApprovePayload, BorrowRequest, RejectPayload } from './types'

export const borrowingKeys = {
  dashboard: ['borrowing', 'dashboard'] as const,
  /** Request list (all tabs): requests and handovers together, so one snapshot feeds every tab. */
  list: ['borrowing', 'request-list'] as const,
  request: (id: string) => ['borrowing', 'requests', id] as const,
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
    queryFn: () => mockDelay(dashboardAfterHandovers(mockDashboard, mockHandovers, mockRequests)),
  })
}

/** MOCK: every request-list record (รออนุมัติ / กำลังยืม / ประวัติ), built from the same stores as the dashboard. */
export function useRequestList() {
  return useQuery({
    queryKey: borrowingKeys.list,
    queryFn: () => mockDelay(buildRequestListItems(structuredClone(mockRequests), structuredClone(mockHandovers))),
  })
}

/** MOCK: one borrow request for the review page; `null` when the id is unknown. */
export function useBorrowRequest(id: string) {
  return useQuery({
    queryKey: borrowingKeys.request(id),
    queryFn: () => {
      const request = mockRequests.find((entry) => entry.id === id)
      return mockDelay(request ? structuredClone(request) : null)
    },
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
    await queryClient.invalidateQueries({ queryKey: borrowingKeys.list })
  }
}

/**
 * MOCK: approve with the chosen quantities. The quantities are stored; the stock check, reservation and
 * waiting handover are round E (AC-E1), so an approved request is not yet listed in รับของ.
 */
export function useApproveRequest(id: string) {
  const onSuccess = useDecisionSuccess(id)
  return useMutation({
    mutationFn: (payload: ApprovePayload) =>
      decide(id, (request) => {
        request.status = 'approved'
        request.approvedQuantities = { ...payload.quantities }
      }),
    onSuccess,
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
