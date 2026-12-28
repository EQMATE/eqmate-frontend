import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { mockDelay } from '../../services/mockDelay'
import {
  cancelNoShow,
  confirmHandover,
  INVENTORY_QUERY_ROOT,
  readHandover,
  readHandovers,
  REQUEST_QUERY_ROOT,
  recordReturn,
  type ReturnInput,
} from '../../services/staffWorkflow'
import { borrowingKeys, handoverKeys } from './api'
import type { ConfirmHandoverPayload, Handover } from './handoverTypes'

/** MOCK: every handover record; the list tabs filter on the client. */
export function useHandovers() {
  return useQuery({
    queryKey: handoverKeys.all,
    queryFn: () => mockDelay(null).then(readHandovers),
  })
}

/**
 * MOCK: one handover; `null` when the id is unknown. A waiting one carries the live lots of its pool
 * lines from the inventory store (services/staffWorkflow.ts `withPickupLots`).
 */
export function useHandover(id: string) {
  return useQuery({
    queryKey: handoverKeys.detail(id),
    queryFn: () => mockDelay(null).then(() => readHandover(id)),
  })
}

function useHandoverMutation<T>(id: string, mutationFn: (payload: T) => Promise<Handover>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: (handover) => {
      queryClient.setQueryData(handoverKeys.detail(id), handover)
      // Drop the cached list so a tab never flashes the pre-mutation rows.
      queryClient.removeQueries({ queryKey: handoverKeys.all, exact: true })
      queryClient.removeQueries({ queryKey: borrowingKeys.dashboard })
      queryClient.removeQueries({ queryKey: borrowingKeys.list })
      // The linked request may change too (no-show cancel → cancelled as a no-show), and every review
      // page shows live stock.
      queryClient.removeQueries({ queryKey: REQUEST_QUERY_ROOT })
      // Every workflow write moves stock (reserved / borrowed / available).
      queryClient.removeQueries({ queryKey: INVENTORY_QUERY_ROOT })
    },
  })
}

/**
 * MOCK: records the handover (status → completed, source lots and photos); the approved quantities move
 * from reserved to borrowed in inventory (AC-E2).
 */
export function useConfirmHandover(id: string) {
  return useHandoverMutation(id, (payload: ConfirmHandoverPayload) =>
    mockDelay(null).then(() => confirmHandover(id, payload)),
  )
}

/**
 * MOCK: staff release a no-show during its grace period (E2b-Q1): status → cancelled, the
 * linked request too, and the reservation goes back to available. Both are marked `cancelReason: 'no-show'`
 * so they read ไม่มารับ, not a borrower's ยกเลิก (U-3).
 */
export function useCancelNoShow(id: string) {
  return useHandoverMutation(id, () => mockDelay(null).then(() => cancelNoShow(id)))
}

/**
 * MOCK: records one return visit of a loan (round E1; the screens are round E3). Partial visits keep the
 * loan in กำลังยืม; the last one closes it as คืนแล้ว or เสร็จสิ้น.
 */
export function useRecordReturn(id: string) {
  return useHandoverMutation(id, (input: ReturnInput) =>
    mockDelay(null).then(() => recordReturn(id, input)),
  )
}
