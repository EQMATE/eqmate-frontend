import { Link, Navigate, useLocation, useParams, useSearchParams } from 'react-router-dom'
import MemberFlowHeading from '../../components/common/MemberFlowHeading'
import HistoricalPickup from '../../features/borrowing/components/HistoricalPickup'
import PickupArrival from '../../features/borrowing/components/PickupArrival'
import PickupCompletion from '../../features/borrowing/components/PickupCompletion'
import PickupDetails from '../../features/borrowing/components/PickupDetails'
import PickupForm from '../../features/borrowing/components/PickupForm'
import PickupInspection from '../../features/borrowing/components/PickupInspection'
import {
  approvedQuantity,
  getActivities,
  getRequestExample,
  partialChoiceDeadline,
} from '../../features/borrowing/tracking'

export default function EquipmentPickupPage({ receipt = false }: { receipt?: boolean }) {
  const { requestId } = useParams()
  const { state } = useLocation()
  const [params] = useSearchParams()
  const scenario = params.get('case')
  const example = getRequestExample(requestId, scenario)
  const activity =
    example ??
    getActivities(true).find((entry) => entry.requests.some((request) => request.id === requestId))
  const request = activity?.requests.find((entry) => entry.id === requestId)
  const backTo = `/member/borrowings/${requestId ?? ''}${receipt && example ? `?case=${scenario}` : ''}`
  const fromArrival = params.get('from') === 'arrival'

  if (!receipt && request && partialChoiceDeadline(request) !== undefined)
    return <Navigate to={backTo} replace state={state} />

  if (
    !receipt &&
    activity &&
    request &&
    (request.pickup || request.evidence) &&
    (fromArrival || params.get('step') === 'done')
  ) {
    return <PickupCompletion activityTitle={activity.title} request={request} backTo="/member" />
  }

  if (!receipt && request?.evidence) {
    return (
      <section className="member-booking-content">
        <h1>ส่งหลักฐานแล้ว</h1>
        <p>รอ Staff ยืนยันการส่งมอบก่อนเริ่มการยืม</p>
        <Link to={backTo}>กลับไปที่คำขอ</Link>
      </section>
    )
  }
  if (receipt && activity && request?.id === 'TX-PH-001' && request.status === 'คืนบางส่วน') {
    return <HistoricalPickup activity={activity} request={request} receipt />
  }
  if (
    activity &&
    request &&
    (receipt
      ? request.pickup
      : request.pickupIssue || request.status === 'รอรับอุปกรณ์' || request.status === 'อนุมัติบางส่วน')
  ) {
    if (
      !receipt &&
      !request.pickupIssue &&
      request.items.length > 0 &&
      params.get('step') === 'arrival'
    ) {
      return (
        <PickupArrival
          activityTitle={activity.title}
          request={request}
          backTo="/member"
          nextTo={`${backTo}/pickup?from=arrival`}
        />
      )
    }
    if (
      !receipt &&
      !request.pickupIssue &&
      fromArrival &&
      !params.has('window') &&
      approvedQuantity(request) > 0
    ) {
      return (
        <PickupInspection
          key={request.id}
          activityTitle={activity.title}
          request={request}
          backTo={`${backTo}/pickup?step=arrival`}
          doneTo={`${backTo}/pickup?step=done`}
        />
      )
    }
    if (!receipt && !request.pickupIssue && params.get('step') === 'details') {
      const windowHint = params.get('window')
      return (
        <PickupDetails
          activityTitle={activity.title}
          request={request}
          windowHint={windowHint === 'early' || windowHint === 'late' ? windowHint : undefined}
        />
      )
    }
    return (
      <PickupForm
        key={`${request.id}-${receipt}-${Boolean(request.pickupIssue)}`}
        activityTitle={activity.title}
        request={request}
        receipt={receipt}
      />
    )
  }
  return (
    <>
      <MemberFlowHeading
        title={receipt ? 'หลักฐานรับอุปกรณ์' : 'ยืนยันการรับอุปกรณ์'}
        backTo={backTo}
        backLabel="กลับไปที่คำขอ"
      />
      <section className="member-booking-content">
        <p className="member-catalog-empty">
          {receipt ? 'ไม่พบหลักฐานรับอุปกรณ์' : 'คำขอนี้ยังไม่พร้อมให้รับอุปกรณ์'}
        </p>
      </section>
    </>
  )
}
