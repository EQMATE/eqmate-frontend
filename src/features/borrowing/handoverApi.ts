import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { mockDelay } from '../../services/mockDelay'
import { MOCK_NOW_TIME, MOCK_TODAY } from '../../services/mockToday'
import { formatNumericDate } from '../../utils/date'
import { borrowingKeys, handoverKeys } from './api'
import { validateHandover } from './handover'
import { mockHandovers } from './handoverMocks'
import { mockRequests } from './mocks'
import type { ConfirmHandoverPayload, Handover, HandoverStatus } from './handoverTypes'

/** MOCK: every handover record; the list tabs filter on the client. */
export function useHandovers() {
  return useQuery({
    queryKey: handoverKeys.all,
    queryFn: () => mockDelay(structuredClone(mockHandovers)),
  })
}

/** MOCK: one handover; `null` when the id is unknown. */
export function useHandover(id: string) {
  return useQuery({
    queryKey: handoverKeys.detail(id),
    queryFn: () => {
      const handover = mockHandovers.find((entry) => entry.id === id)
      return mockDelay(handover ? structuredClone(handover) : null)
    },
  })
}

/** MOCK: changes the in-memory store only (nothing is persisted; a reload resets it). */
async function update(id: string, expected: HandoverStatus, apply: (handover: Handover) => void) {
  await mockDelay(null)
  const handover = mockHandovers.find((entry) => entry.id === id)
  if (!handover) throw new Error('ไม่พบรายการส่งมอบนี้')
  if (handover.status !== expected) throw new Error('รายการนี้ถูกดำเนินการไปแล้ว')
  apply(handover)
  return structuredClone(handover)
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
      // The linked request may change too (no-show cancel → cancelled).
      queryClient.removeQueries({ queryKey: ['borrowing', 'requests'] })
    },
  })
}

/** MOCK: records the handover (status → completed, lot quantities and photos). */
export function useConfirmHandover(id: string) {
  return useHandoverMutation(id, (payload: ConfirmHandoverPayload) =>
    update(id, 'waiting', (handover) => {
      const invalid = validateHandover(handover.items, payload)
      if (invalid) throw new Error(invalid)
      for (const item of handover.items) {
        if (item.trackingType !== 'pool') continue
        for (const lot of item.lots) lot.quantity = payload.lotQuantities[item.code]?.[lot.id] ?? 0
      }
      handover.status = 'completed'
      handover.handedOver = {
        date: formatNumericDate(MOCK_TODAY),
        time: '10:24:18',
        receiverTime: '10:24:41',
        photos: payload.photos,
      }
    }),
  )
}

/** MOCK: cancels a request that was not picked up (status → cancelled; the linked request too). */
export function useCancelNoShow(id: string) {
  return useHandoverMutation(id, () =>
    update(id, 'no-show', (handover) => {
      handover.status = 'cancelled'
      handover.cancelledAt = MOCK_TODAY
      const request = mockRequests.find((entry) => entry.code === handover.requestCode)
      if (request) {
        request.status = 'cancelled'
        request.decidedAt = `${MOCK_TODAY}T${MOCK_NOW_TIME}`
      }
    }),
  )
}
