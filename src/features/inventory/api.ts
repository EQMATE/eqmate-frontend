import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { mockDelay } from '../../services/mockDelay'
import { mockEquipment, mockInventorySummary, removeMockEquipment } from './mocks'
import type { EquipmentDetail, TrackingType } from './types'
import { getDeleteChecks } from './utils'

export const inventoryKeys = {
  summary: ['inventory', 'summary'] as const,
  equipment: ['inventory', 'equipment'] as const,
  detail: (id: string) => ['inventory', 'equipment', id] as const,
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
    queryFn: () => mockDelay([...mockEquipment]),
  })
}

/**
 * MOCK: one item for the pool / trackable detail page. Resolves `null` when the id is unknown or
 * belongs to the other tracking type (the page shows its not-found state).
 */
export function useEquipmentDetail(id: string, trackingType: TrackingType) {
  return useQuery({
    queryKey: inventoryKeys.detail(id),
    queryFn: () => mockDelay(mockEquipment.find((item) => item.id === id) ?? null),
    select: (item): EquipmentDetail | null => (item && item.trackingType === trackingType ? item : null),
  })
}

/**
 * MOCK: deletes an item from the in-memory store (nothing is persisted; a reload restores it).
 * Re-checks the delete rules like a server would and rejects with a Thai message.
 */
export function useDeleteEquipment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      await mockDelay(null)
      const item = mockEquipment.find((entry) => entry.id === id)
      if (!item) throw new Error('ไม่พบอุปกรณ์นี้ อาจถูกลบไปแล้ว')
      if (getDeleteChecks(item).some((check) => !check.ok)) throw new Error('ยังลบอุปกรณ์นี้ไม่ได้')
      removeMockEquipment(id)
      return id
    },
    onSuccess: (id) => {
      queryClient.setQueryData<EquipmentDetail[]>(inventoryKeys.equipment, (list) =>
        list?.filter((item) => item.id !== id),
      )
      queryClient.removeQueries({ queryKey: inventoryKeys.detail(id), exact: true })
    },
  })
}
