import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { saveRequestChange, undoPendingCancellation } from '../request-changes'
import { approvedQuantity, type TrackedRequest } from '../tracking'
import PendingRequestCancelSheet from './PendingRequestCancelSheet'
import PendingRequestTicket from './PendingRequestTicket'

export default function PendingRequestFlow({
  request,
  activityTitle,
  backTo,
  canChange,
  showSheet,
  cancelledAt,
}: {
  request: TrackedRequest
  activityTitle: string
  backTo: string
  canChange: boolean
  showSheet: boolean
  cancelledAt?: number
}) {
  const navigate = useNavigate()
  const { state, search } = useLocation()
  const [error, setError] = useState('')
  const [expiredCancellation, setExpiredCancellation] = useState<number>()
  const base = `/member/borrowings/${request.id}`
  const query = new URLSearchParams(search)
  query.delete('sheet')
  const suffix = query.size ? `?${query}` : ''
  query.set('sheet', '1')
  const undoWindow = 10_000
  const recent =
    cancelledAt !== undefined &&
    state?.pendingCancelledAt === cancelledAt &&
    expiredCancellation !== cancelledAt
  const closeSheet = () => {
    setError('')
    navigate(base + suffix, { replace: true, state })
  }

  useEffect(() => {
    if (cancelledAt === undefined) return
    const timer = window.setTimeout(
      () => setExpiredCancellation(cancelledAt),
      Math.max(0, cancelledAt + undoWindow - Date.now()),
    )
    return () => window.clearTimeout(timer)
  }, [cancelledAt])

  function confirmCancellation(reason: string) {
    if (!canChange || !showSheet || request.status !== 'รออนุมัติ' || approvedQuantity(request) !== 0)
      return
    const pendingCancelledAt = Date.now()
    try {
      saveRequestChange(
        request.id,
        { kind: 'cancel', reason, pendingCancelledAt },
        request.revision ?? 0,
      )
      navigate(base + suffix, { replace: true, state: { ...state, pendingCancelledAt } })
    } catch {
      setError('บันทึกการยกเลิกไม่ได้ กรุณาเปิดข้อมูลล่าสุดแล้วลองอีกครั้ง')
    }
  }

  function undo() {
    if (!recent || cancelledAt === undefined || Date.now() >= cancelledAt + undoWindow) return
    try {
      undoPendingCancellation(request.id, request.revision ?? 0, cancelledAt)
      setError('')
      navigate(base + suffix, { replace: true, state: { ...state, pendingCancelledAt: undefined } })
    } catch {
      setError('เลิกทำไม่ได้ กรุณาเปิดข้อมูลล่าสุด')
    }
  }

  return (
    <PendingRequestTicket
      request={request}
      activityTitle={activityTitle}
      backTo={backTo}
      canChange={canChange}
      cancelTo={`${base}/cancel?${query}`}
      editTo={`${base}/edit${suffix}`}
      reapplyTo={
        request.items.length === 1
          ? `/member/equipment/${request.items[0].equipmentId}/availability`
          : '/member/equipment'
      }
      cancelledAt={cancelledAt}
      onUndo={recent ? undo : undefined}
      undoError={showSheet ? undefined : error}
    >
      {showSheet && (
        <PendingRequestCancelSheet
          request={request}
          activityTitle={activityTitle}
          onClose={closeSheet}
          onConfirm={confirmCancellation}
          error={error}
        />
      )}
    </PendingRequestTicket>
  )
}
