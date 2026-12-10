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

/** MOCK: staff dashboard summary (pending approvals, today's overview, pickups, returns). */
export function useDashboardSummary() {
  return useQuery({
    queryKey: borrowingKeys.dashboard,
    queryFn: () => mockDelay(dashboardAfterHandovers(mockDashboard, mockHandovers)),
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
  return structuredClone(request)
}

/** MOCK: approve with the chosen quantities (quantities are accepted but not stored). */
export function useApproveRequest(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: ApprovePayload) => {
      void payload
      return decide(id, 'approved')
    },
    onSuccess: (request) => queryClient.setQueryData(borrowingKeys.request(id), request),
  })
}

/** MOCK: reject with a reason (the reason is accepted but not stored). */
export function useRejectRequest(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: RejectPayload) => {
      void payload
      return decide(id, 'rejected')
    },
    onSuccess: (request) => queryClient.setQueryData(borrowingKeys.request(id), request),
  })
}
