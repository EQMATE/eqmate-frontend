import { useQuery } from '@tanstack/react-query'
import { mockDelay } from '../../services/mockDelay'
import { mockCurrentStaff } from './mocks'

export const authKeys = {
  me: ['auth', 'me'] as const,
}

/** MOCK: resolves the hard-coded staff profile until auth exists. */
export function useCurrentStaff() {
  return useQuery({
    queryKey: authKeys.me,
    queryFn: () => mockDelay(mockCurrentStaff),
    staleTime: Infinity,
  })
}
