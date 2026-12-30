import MemberFlowHeading from '../../components/common/MemberFlowHeading'
import BookingSchedule from '../../features/borrowing/components/BookingSchedule'
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom'
import RequestCard from '../../features/borrowing/components/RequestCard'
import {
  approvedQuantity,
  getActivities,
  pickupSummary,
  type TrackedRequest,
} from '../../features/borrowing/tracking'
import { getEquipment } from '../../features/equipment/catalog'
import { returnHistory, returnSummary } from '../../features/returns/return-history'
import schedule from '../../assets/member/home/Schedule.svg'

function describeRequest(request: TrackedRequest) {
  const recordedReturn =
    request.id === 'TX-PH-001' && request.status === 'คืนบางส่วน'
      ? returnHistory.find((record) => record.requestId === request.id)
      : undefined
  if (recordedReturn) {
    const { received } = returnSummary(recordedReturn)
    const itemCounts = recordedReturn.items.map(
      (item) => `${item.id === 'EQ-CAM-004' ? 'กล้อง' : item.name} ${item.received}`,
    )
    return {
      request,
      status: 'กำลังยืม',
      summary: `${itemCounts.join(' · ')} · รวม ${received} ชิ้น`,
      context: `รับอุปกรณ์แล้ว ${received} ชิ้น · ครบกำหนด ${request.items[0]?.end} น.`,
      thumbnail: getEquipment('EQ-CAM-108')?.image,
    }
  }
  if (request.status === 'รอรับอุปกรณ์') {
    const first = getEquipment(request.items[0]?.equipmentId)
    const summary =
      request.items.length === 1 && first
        ? `${first.name} · อนุมัติ ${approvedQuantity(request)} ชิ้น`
        : `${request.items.length} รายการ · อนุมัติ ${approvedQuantity(request)} ชิ้น`
    return { request, status: 'พร้อมรับอุปกรณ์', summary, context: 'คำขอแยกตามชมรมด้านล่าง' }
  }
  if (!request.pickup) return { request, status: request.status }
  const { received, reserved, released } = pickupSummary(request)
  const summary = reserved
    ? `รับ ${received} ชิ้น · อีก ${reserved} รอตรวจ`
    : released
      ? `รับจริง ${received} ชิ้น · คืนยอดสำรอง ${released} ชิ้น`
      : `รับจริง ${received} ชิ้น`
  return { request, status: reserved ? 'รับบางส่วน' : request.status, summary }
}

export default function ActivityDetailPage() {
  const { state } = useLocation()
  const { activityId } = useParams()
  const [params] = useSearchParams()
  const activity = getActivities(true).find((entry) => entry.id === activityId)
  const requests = activity?.requests.map(describeRequest) ?? []
  const awaiting = requests
    .filter(({ status }) => status === 'รออนุมัติ')
    .map(({ request }) => request)
  const waiting = new Set(awaiting.map((request) => request.club)).size
  const pickup = requests.find(({ request }) => request.pickup)
  const primaryRequest = activity?.requests[0]
  const rejected = primaryRequest?.status === 'ถูกปฏิเสธ' && activity?.requests.length === 1
  const primaryItem = activity?.requests[0]?.items[0]
  const image = requests[0]?.thumbnail ?? getEquipment(primaryItem?.equipmentId)?.image
  const singleClubPreview = requests.length === 1 && requests[0].context ? requests[0] : undefined
  const statuses = new Map<string, number>()
  for (const { status } of requests) statuses.set(status, (statuses.get(status) ?? 0) + 1)
  const statusSummary = [...statuses].map(([status, count]) => `${status} ${count}`).join(' · ')
  const pendingSummary =
    waiting && statuses.has('อนุมัติบางส่วน')
      ? `${requests.length} คำขอ · ${statusSummary}`
      : statusSummary
  const approved = pickup && approvedQuantity(pickup.request)
  const requested = pickup?.request.items.reduce((count, item) => count + item.quantity, 0)
  const pendingClubs = [...new Set(awaiting.map((request) => request.club))]
  const pickupContext = [
    pendingClubs.length ? `${pendingClubs.join(' และ ')}รอผล` : '',
    pickup && approved !== requested
      ? `${pickup.request.club.replace(/^ชมรม/, '')}อนุมัติ ${approved} จาก ${requested} ชิ้น`
      : '',
  ]
    .filter(Boolean)
    .join(' · ')
  const homeTab = params.get('tab')
  const backTo =
    homeTab === 'approved'
      ? '/member/history?status=' + encodeURIComponent('อนุมัติแล้ว')
      : homeTab === 'rejected'
        ? '/member/history?status=' + encodeURIComponent('ปฏิเสธ')
        : homeTab === 'pending' || waiting
          ? '/member/history?status=' + encodeURIComponent('รออนุมัติ')
          : '/member'

  const clubs = new Set(requests.map(({ request }) => request.club))
  const chooseClub = !homeTab && !pickup && clubs.size > 1
  if (activity && chooseClub) {
    const source = requests.find(({ request }) => request.id === state?.fromRequest)
    const search =
      typeof state?.search === 'string' && state.search.startsWith('?') ? state.search : ''
    const previous = source ? `/member/borrowings/${source.request.id}${search}` : backTo
    return (
      <>
        <MemberFlowHeading title="คำขอในกิจกรรม" backTo={previous} backLabel="กลับหน้าก่อนหน้า" />
        <div className="member-booking-content member-activity-choices">
          <section className="member-booking-panel member-activity-summary">
            {image && <img src={image} alt="" />}
            <div>
              <div className="member-detail-name">
                <h2>{activity.id}</h2>
                {waiting > 0 && <span data-status="รออนุมัติ">รอตรวจ {waiting} ชมรม</span>}
              </div>
              <p>{activity.title}</p>
              <strong>
                {requests.length} คำขอ · {clubs.size} ชมรม
              </strong>
              <p>แยกคำขอตามชมรมเจ้าของอุปกรณ์</p>
            </div>
          </section>
          <h2>เลือกคำขอที่ต้องการดู</h2>
          {requests.map(({ request, status, summary }) => {
            const item = request.items.length === 1 && getEquipment(request.items[0].equipmentId)
            const label =
              item && status === 'รออนุมัติ'
                ? `${item.name} · ขอ ${request.items[0].quantity} ชิ้น`
                : summary
            return (
              <RequestCard
                key={request.id}
                request={request}
                statusLabel={status}
                summary={label}
                clubChoice
              />
            )
          })}
          <section className="member-booking-panel member-activity-explanation">
            <h2>ติดตามแยกตามชมรม</h2>
            <p>
              แต่ละชมรมพิจารณาแยกกัน
              <br />
              เลือกคำขอเพื่อดูรายการและสถานะของชมรมนั้น
            </p>
          </section>
          <BookingSchedule
            items={activity.requests.flatMap((request) =>
              request.items.map((item) => ({ ...item, returnDay: request.returnDay })),
            )}
          />
          <div className="member-flow-actions">
            <Link to={previous}>กลับหน้าก่อนหน้า</Link>
            <Link className="member-flow-primary" to="/member/borrowings">
              กลับรายการของฉัน
            </Link>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <MemberFlowHeading title="รายละเอียดกิจกรรม" backTo={backTo} backLabel="กลับไปรายการของฉัน" />
      <div
        className="member-booking-content member-activity-detail"
        data-single-club={Boolean(singleClubPreview)}
      >
        {activity ? (
          <>
            <section className="member-booking-panel member-activity-summary">
              {image && <img src={image} alt="" />}
              <div>
                <div className="member-detail-name">
                  <h2>{activity.title}</h2>
                  {waiting > 0 && <span data-status="รออนุมัติ">รอตรวจ {waiting} ชมรม</span>}
                  {rejected && <span data-status="ถูกปฏิเสธ">ถูกปฏิเสธ</span>}
                  {singleClubPreview && (
                    <span data-status={singleClubPreview.status}>{singleClubPreview.status}</span>
                  )}
                  {!waiting && pickup && statuses.size === 1 && (
                    <span data-status={pickup.status}>{pickup.status}</span>
                  )}
                </div>
                <p>{activity.id}</p>
                <strong>
                  {requests.length} คำขอ ·{' '}
                  {pickup
                    ? statusSummary
                    : singleClubPreview
                      ? singleClubPreview.request.club
                      : rejected
                        ? primaryRequest.club
                        : `${clubs.size} ชมรม`}
                </strong>
                {pickup ? (
                  pickupContext && <p>{pickupContext}</p>
                ) : (
                  <p>
                    {singleClubPreview?.context ??
                      (rejected ? primaryRequest.rejectionReason : pendingSummary)}
                  </p>
                )}
                {primaryItem && (
                  <p className="member-booking-facts member-activity-period">
                    <img src={schedule} alt="" />
                    {primaryItem.day}/11/26 · {primaryItem.start}–{primaryItem.end} น.
                  </p>
                )}
              </div>
            </section>
            <h2 className="member-permission-note">คำขอยืมของกิจกรรมนี้</h2>
            {requests.map(({ request, status, summary, context, thumbnail }) => (
              <RequestCard
                key={request.id}
                request={request}
                statusLabel={status}
                summary={summary}
                thumbnail={thumbnail}
                linkLabel={
                  pickup || context || ['อนุมัติบางส่วน', 'ถูกปฏิเสธ'].includes(status)
                    ? 'ดูรายละเอียดคำขอ'
                    : undefined
                }
              />
            ))}
            {activity.reason && (
              <section className="member-booking-panel member-activity-purpose">
                <p>วัตถุประสงค์</p>
                <strong>{activity.reason}</strong>
              </section>
            )}
          </>
        ) : (
          <p className="member-catalog-empty">ไม่พบกิจกรรม</p>
        )}
        <div className="member-flow-actions">
          <Link to={backTo}>กลับไปรายการของฉัน</Link>
        </div>
      </div>
    </>
  )
}
