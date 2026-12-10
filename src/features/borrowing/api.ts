import { useQuery } from '@tanstack/react-query'
import { mockDelay } from '../../services/mockDelay'
import { mockDashboard } from './mocks'

export const borrowingKeys = {
  dashboard: ['borrowing', 'dashboard'] as const,
}

/** MOCK: staff dashboard summary (pending approvals, today's overview, pickups, returns). */
export function useDashboardSummary() {
  return useQuery({
    queryKey: borrowingKeys.dashboard,
    queryFn: () => mockDelay(mockDashboard),
  })
}
