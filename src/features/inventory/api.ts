import { useQuery } from '@tanstack/react-query'
import { mockDelay } from '../../services/mockDelay'
import { mockEquipment, mockInventorySummary } from './mocks'

export const inventoryKeys = {
  summary: ['inventory', 'summary'] as const,
  equipment: ['inventory', 'equipment'] as const,
}

/** MOCK: stock totals for the stat cards and the out-of-stock banner. */
export function useInventorySummary() {
  return useQuery({
    queryKey: inventoryKeys.summary,
    queryFn: () => mockDelay(mockInventorySummary),
  })
}

/** MOCK: full equipment list; search/filter/sort run client-side on it (see filters.ts). */
export function useEquipmentList() {
  return useQuery({
    queryKey: inventoryKeys.equipment,
    queryFn: () => mockDelay(mockEquipment),
  })
}
