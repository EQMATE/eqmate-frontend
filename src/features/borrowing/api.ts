import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { mockDelay } from '../../services/mockDelay'
import { dashboardAfterHandovers } from './handover'
import { mockHandovers } from './handoverMocks'
import { mockDashboard, mockRequests } from './mocks'
import type { ApprovePayload, BorrowRequest, BorrowRequestStatus, RejectPayload } from './types'

export const borrowingKeys = {
  dashboard: ['borrowing', 'dashboard'] as const,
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

/** MOCK: changes the status in the in-memory store only (nothing is persisted; a reload resets it). */
async function decide(id: string, status: BorrowRequestStatus): Promise<BorrowRequest> {
  await mockDelay(null)
  const request = mockRequests.find((entry) => entry.id === id)
  if (!request) throw new Error('ไม่พบคำขอนี้')
  if (request.status !== 'pending') throw new Error('คำขอนี้ถูกดำเนินการไปแล้ว')
  request.status = status
  if (status === 'rejected') {
    // A rejected request leaves the handover flow entirely (not "cancelled": that shows in history).
    const index = mockHandovers.findIndex((entry) => entry.id === id)
    if (index !== -1) mockHandovers.splice(index, 1)
  }
  return structuredClone(request)
}

/** Stores the decided request and drops every cached view that depends on its status. */
function useDecisionSuccess(id: string) {
  const queryClient = useQueryClient()
  return (request: BorrowRequest) => {
    queryClient.setQueryData(borrowingKeys.request(id), request)
    queryClient.removeQueries({ queryKey: borrowingKeys.dashboard })
    queryClient.removeQueries({ queryKey: handoverKeys.all, exact: true })
    queryClient.removeQueries({ queryKey: handoverKeys.detail(id) })
  }
}

/** MOCK: approve with the chosen quantities (quantities are accepted but not stored). */
export function useApproveRequest(id: string) {
  const onSuccess = useDecisionSuccess(id)
  return useMutation({
    mutationFn: (payload: ApprovePayload) => {
      void payload
      return decide(id, 'approved')
    },
    onSuccess,
  })
}

/** MOCK: reject with a reason (the reason is accepted but not stored). */
export function useRejectRequest(id: string) {
  const onSuccess = useDecisionSuccess(id)
  return useMutation({
    mutationFn: (payload: RejectPayload) => {
      void payload
      return decide(id, 'rejected')
    },
    onSuccess,
  })
}
