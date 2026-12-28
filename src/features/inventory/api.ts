import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { mockDelay } from '../../services/mockDelay'
import {
  decorateItem,
  readEquipment,
  readEquipmentList,
  sweepNoShows,
} from '../../services/staffWorkflow'
import {
  addUnits,
  createEquipment,
  getEquipment,
  getSummary,
  listEquipment,
  listMovements,
  receiveLot,
  removeEquipment,
  saveEquipment,
  type AddUnits,
  type NewEquipment,
  type ReceiveLot,
  type SaveEquipment,
} from './store'
import type { EquipmentDetail, TrackingType } from './types'
import { getDeleteChecks } from './utils'

/**
 * Query-key roots of borrowing views that read live stock (features do not import each other):
 * the handover records (= borrowing `handoverKeys.all`, pickup lots) and the review-page requests.
 */
export const HANDOVER_QUERY_ROOT = ['borrowing', 'handovers'] as const
export const REVIEW_QUERY_ROOT = ['borrowing', 'requests'] as const

export const inventoryKeys = {
  all: ['inventory'] as const,
  summary: ['inventory', 'summary'] as const,
  equipment: ['inventory', 'equipment'] as const,
  detail: (id: string) => ['inventory', 'equipment', id] as const,
  movements: ['inventory', 'movements'] as const,
}

/** MOCK: every stock read runs the no-show sweep first, so released reservations never show as held. */
function read<T>(value: () => T): Promise<T> {
  return mockDelay(null).then(() => {
    sweepNoShows()
    return value()
  })
}

/** MOCK: stock totals for the stat cards and the out-of-stock banner. */
export function useInventorySummary() {
  return useQuery({
    queryKey: inventoryKeys.summary,
    queryFn: () => read(getSummary),
  })
}

/** MOCK: full equipment list; search/filter/sort run client-side on it (see filters.ts). */
export function useEquipmentList() {
  return useQuery({
    queryKey: inventoryKeys.equipment,
    queryFn: () => read(readEquipmentList),
  })
}

/**
 * MOCK: one item for the pool / trackable detail and edit pages. Resolves `null` when the id is
 * unknown or belongs to the other tracking type (the page shows its not-found state).
 */
export function useEquipmentDetail(id: string, trackingType: TrackingType) {
  return useQuery({
    queryKey: inventoryKeys.detail(id),
    queryFn: () => read(() => readEquipment(id)),
    select: (item): EquipmentDetail | null =>
      item && item.trackingType === trackingType ? item : null,
  })
}

/** MOCK: the movement log (newest first) plus the current items, for names and totals. */
export function useMovementHistory() {
  return useQuery({
    queryKey: inventoryKeys.movements,
    queryFn: () => read(() => ({ rows: listMovements(), items: listEquipment() })),
  })
}

/** A write that returns the saved item, with the cached views brought up to date. */
function useItemMutation<T>(write: (input: T) => EquipmentDetail) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: T) => mockDelay(null).then(() => decorateItem(write(input))),
    onSuccess: (item) => {
      // Drop the other cached views so none of them flashes old counts, then seed the detail page.
      queryClient.removeQueries({ queryKey: inventoryKeys.all, type: 'inactive' })
      // The pickup screen reads live lots and stock (services/staffWorkflow.ts), e.g. a lot just received.
      queryClient.removeQueries({ queryKey: HANDOVER_QUERY_ROOT, type: 'inactive' })
      queryClient.removeQueries({ queryKey: REVIEW_QUERY_ROOT, type: 'inactive' })
      queryClient.setQueryData(inventoryKeys.detail(item.id), item)
      // The forms keep the list query active, so patch it instead of relying on the removal.
      queryClient.setQueryData<EquipmentDetail[]>(inventoryKeys.equipment, (list) => {
        if (!list) return list
        return list.some((entry) => entry.id === item.id)
          ? list.map((entry) => (entry.id === item.id ? item : entry))
          : [...list, item]
      })
    },
  })
}

/** MOCK: saves the edit screens to the in-memory store (a reload restores the seed). */
export function useSaveEquipment() {
  return useItemMutation<SaveEquipment>(saveEquipment)
}

/** MOCK: the create wizard. */
export function useCreateEquipment() {
  return useItemMutation<NewEquipment>(createEquipment)
}

/** MOCK: "เพิ่มชิ้น" on a trackable item. */
export function useAddUnits() {
  return useItemMutation<AddUnits>(addUnits)
}

/** MOCK: the receive form. */
export function useReceiveLot() {
  return useItemMutation<ReceiveLot>(receiveLot)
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
      const item = getEquipment(id)
      if (!item) throw new Error('ไม่พบอุปกรณ์นี้ อาจถูกลบไปแล้ว')
      if (getDeleteChecks(item).some((check) => !check.ok)) throw new Error('ยังลบอุปกรณ์นี้ไม่ได้')
      removeEquipment(id)
      return id
    },
    onSuccess: (id) => {
      queryClient.removeQueries({ queryKey: inventoryKeys.detail(id), exact: true })
      queryClient.removeQueries({ queryKey: inventoryKeys.all, type: 'inactive' })
      queryClient.removeQueries({ queryKey: HANDOVER_QUERY_ROOT, type: 'inactive' })
      queryClient.removeQueries({ queryKey: REVIEW_QUERY_ROOT, type: 'inactive' })
    },
  })
}
