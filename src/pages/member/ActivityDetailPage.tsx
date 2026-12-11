import MemberFlowHeading from '../../components/common/MemberFlowHeading'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import RequestCard from '../../features/borrowing/components/RequestCard'
import { approvedQuantity, getActivities, pickupSummary, type TrackedRequest } from '../../features/borrowing/tracking'
import { getEquipment } from '../../features/equipment/catalog'
import schedule from '../../assets/member/home/Schedule.svg'

function describeRequest(request: TrackedRequest) {
  if (!request.pickup) return { request, status: request.status }
  const { received, reserved, released } = pickupSummary(request)
  const summary = reserved ? `รับ ${received} ชิ้น · อีก ${reserved} รอตรวจ`
    : released ? `รับจริง ${received} ชิ้น · คืนยอดสำรอง ${released} ชิ้น` : `รับจริง ${received} ชิ้น`
  return { request, status: reserved ? 'รับบางส่วน' : request.status, summary }
}

export default function ActivityDetailPage() {
  const { activityId } = useParams()
  const [params] = useSearchParams()
  const activity = getActivities(true).find((entry) => entry.id === activityId)
  const requests = activity?.requests.map(describeRequest) ?? []
  const awaiting = requests.filter(({ status }) => status === 'รออนุมัติ').map(({ request }) => request)
  const waiting = new Set(awaiting.map((request) => request.club)).size
  const pickup = requests.find(({ request }) => request.pickup)
  const primaryRequest = activity?.requests[0]
  const rejected = primaryRequest?.status === 'ถูกปฏิเสธ' && activity?.requests.length === 1
  const primaryItem = activity?.requests[0]?.items[0]
  const image = getEquipment(primaryItem?.equipmentId)?.image
  const statuses = new Map<string, number>()
  for (const { status } of requests) statuses.set(status, (statuses.get(status) ?? 0) + 1)
  const statusSummary = [...statuses].map(([status, count]) => `${status} ${count}`).join(' · ')
  const approved = pickup && approvedQuantity(pickup.request)
  const requested = pickup?.request.items.reduce((count, item) => count + item.quantity, 0)
  const pendingClubs = [...new Set(awaiting.map((request) => request.club))]
  const pickupContext = [
    pendingClubs.length ? `${pendingClubs.join(' และ ')}รอผล` : '',
    pickup && approved !== requested ? `${pickup.request.club.replace(/^ชมรม/, '')}อนุมัติ ${approved} จาก ${requested} ชิ้น` : '',
  ].filter(Boolean).join(' · ')
  const homeTab = params.get('tab')
  const backTo = homeTab === 'approved' ? '/member' : homeTab === 'rejected' ? '/member?tab=rejected'
    : homeTab === 'pending' || waiting ? '/member?tab=pending' : '/member'

  return (
    <>
      <MemberFlowHeading title="รายละเอียดกิจกรรม" backTo={backTo} backLabel="กลับไปรายการของฉัน" />
      <div className="member-booking-content member-activity-detail">
        {activity ? (
          <>
            <section className="member-booking-panel member-activity-summary">
              {image && <img src={image} alt="" />}
              <div>
                <div className="member-detail-name">
                  <h2>{activity.title}</h2>
                  {waiting > 0 && <span data-status="รออนุมัติ">รอตรวจ {waiting} ชมรม</span>}
                  {rejected && <span data-status="ถูกปฏิเสธ">ถูกปฏิเสธ</span>}
                  {!waiting && pickup && statuses.size === 1 && <span data-status={pickup.status}>{pickup.status}</span>}
                </div>
                <p>{activity.id}</p>
                <strong>{requests.length} คำขอ · {pickup ? statusSummary : rejected ? primaryRequest.club : `${new Set(activity.requests.map((request) => request.club)).size} ชมรม`}</strong>
                {pickup ? pickupContext && <p>{pickupContext}</p> : <p>{rejected ? primaryRequest.rejectionReason : statusSummary}</p>}
                {primaryItem && <p className="member-booking-facts member-activity-period">
                  <img src={schedule} alt="" />{primaryItem.day}/11/26 · {primaryItem.start}–{primaryItem.end} น.
                </p>}
              </div>
            </section>
            <h2 className="member-permission-note">คำขอยืมของกิจกรรมนี้</h2>
            {requests.map(({ request, status, summary }) => <RequestCard key={request.id} request={request} statusLabel={status} summary={summary}
              linkLabel={pickup || ['อนุมัติบางส่วน', 'ถูกปฏิเสธ'].includes(status) ? 'ดูรายละเอียดคำขอ' : undefined} />)}
            {activity.reason && <section className="member-booking-panel member-activity-purpose"><p>วัตถุประสงค์</p><strong>{activity.reason}</strong></section>}
          </>
        ) : <p className="member-catalog-empty">ไม่พบกิจกรรม</p>}
        <div className="member-flow-actions"><Link to={backTo}>กลับไปรายการของฉัน</Link></div>
      </div>
    </>
  )
}
