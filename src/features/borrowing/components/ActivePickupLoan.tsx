import { Link } from 'react-router-dom'
import MemberFlowHeading from '../../../components/common/MemberFlowHeading'
import { formatPickupTime } from '../pickup'
import { pickupSummary, type TrackedActivity, type TrackedRequest } from '../tracking'
import BookingSchedule from './BookingSchedule'
import PickupEquipmentCard from './PickupEquipmentCard'
import RequestCancelDialog from './RequestCancelDialog'
import RequestCard from './RequestCard'

type ActiveRequest = TrackedRequest & { pickup: NonNullable<TrackedRequest['pickup']> }

export default function ActivePickupLoan({
  activity,
  request,
  cancel,
  cancelDemo,
}: {
  activity: TrackedActivity
  request: ActiveRequest
  cancel: boolean
  cancelDemo?: 'cancel-retry' | 'cancel-review'
}) {
  const base = `/member/borrowings/${request.id}`
  const activityPath = `/member/activities/${activity.id}?tab=approved`
  const { received, released, reserved } = pickupSummary(request)
  const approvedItems = request.items.filter(
    ({ equipmentId }) => (request.approved?.[equipmentId] ?? 0) > 0,
  )
  const confirmedAt = request.pickup.confirmedAt
  const reduced = Boolean(request.reduction && !reserved && !released)
  const summary = reduced
    ? `รับจริง ${received} ชิ้น`
    : reserved
      ? `รับ ${received} จาก ${received + reserved} ชิ้น · มีปัญหา ${reserved} ชิ้น`
      : released
        ? `รับจริง ${received} · สำรอง 0`
        : approvedItems.length === 1
          ? `1 รายการ · ${received} ชิ้น`
          : `รับจริง ${received} ชิ้น`
  const requestedCancellation = request.pickupRemainderCancellation
  const canCancelRemainder = reserved > 0 && !requestedCancellation

  return (
    <>
      <MemberFlowHeading title="รายละเอียดการยืม" backTo={activityPath} backLabel="กลับกิจกรรม" />
      <div
        className={`member-booking-content member-pickup-content member-active-pickup${reduced ? ' member-partial-approval-detail member-reduced-active' : ''}`}
      >
        <RequestCard
          request={request}
          statusLabel={reserved ? 'รับบางส่วน' : request.status}
          overview={{ activityTitle: activity.title, summary, static: true }}
        />
        <h2>
          {reserved || released || (!reduced && approvedItems.length === 1)
            ? 'อุปกรณ์ที่กำลังยืม'
            : 'อุปกรณ์ที่รับจริง'}
        </h2>
        {approvedItems.map((item) => {
          const count = request.pickup.quantities[item.equipmentId] ?? 0
          const approved = request.approved?.[item.equipmentId] ?? 0
          const itemSummary =
            released && count === 0
              ? 'สมัครใจไม่รับ · คืนยอดสำรองแล้ว'
              : reserved || (!reduced && approvedItems.length === 1)
                ? `อนุมัติ ${approved} ชิ้น · รับจริง ${count} ชิ้น`
                : `รับจริง ${count} ชิ้น`
          return (
            <PickupEquipmentCard
              key={item.equipmentId}
              equipmentId={item.equipmentId}
              equipmentCode={reduced ? `#${item.equipmentId}` : undefined}
              assetCode={reduced ? undefined : request.pickupAssetCodes?.[item.equipmentId]}
              requested={item.quantity}
              approved={approved}
              summary={itemSummary}
            />
          )
        })}
        <section className="member-booking-panel member-pickup-reminder">
          <h2>{reserved ? 'สมชาย ใจดี · 660610999' : 'รับอุปกรณ์สำเร็จ'}</h2>
          <p>
            {reduced ? (
              <>
                รับจริง {received} ชิ้น · สำรอง {reserved} · ไม่คืนยอดสำรองซ้ำ
              </>
            ) : (
              <>
                {!reserved && !released && (
                  <>
                    สมชาย ใจดี · 660610999
                    <br />
                  </>
                )}
                {!released && confirmedAt && (
                  <>
                    รับเอง {formatPickupTime(confirmedAt, 'th-TH-u-ca-gregory')} น. · {activity.id}
                    <br />
                  </>
                )}
                รับจริง {received} ชิ้น
                {reserved
                  ? ` · อีก ${reserved} ชิ้นรอตรวจสอบ`
                  : released
                    ? ` · คืนยอดสำรอง ${released} ชิ้นแล้ว`
                    : ''}
                {released > 0 && (
                  <>
                    <br />
                    ไม่ถือเป็น No-show
                  </>
                )}
              </>
            )}
          </p>
          {requestedCancellation && (
            <p role="status">ส่งคำขอยกเลิกส่วนที่ยังไม่ได้รับแล้ว · {requestedCancellation.reason}</p>
          )}
        </section>
        <BookingSchedule
          pickupLocation={request.location}
          items={approvedItems}
          returnDay={request.returnDay}
          actualPickup={request.pickup}
        />
        {reduced ? (
          <div className="member-flow-actions member-stacked-actions">
            <Link className="member-flow-primary" to={`${base}/return?state=early`}>
              แจ้งปัญหา / คืนก่อนกำหนด
            </Link>
            <Link to="/member/borrowings">กลับรายการของฉัน</Link>
            <Link to={`${base}/pickup/receipt`}>ดูหลักฐานการรับ</Link>
          </div>
        ) : (
          <>
            <div className="member-flow-actions member-active-pickup-primary">
              <Link to={activityPath}>กลับกิจกรรม</Link>
              <Link className="member-flow-primary" to={`${base}/pickup/receipt`}>
                ดูหลักฐานการรับ
              </Link>
            </div>
            <div className="member-flow-actions">
              <Link to={`${base}/return?state=current`}>รายละเอียดการคืน</Link>
              <Link to={`${base}/return?state=early`}>คืนอุปกรณ์ก่อนกำหนด</Link>
            </div>
            <div className="member-flow-actions">
              <Link to={`${base}/issue${request.damageReport ? '/status' : ''}`}>
                {request.damageReport ? 'ติดตามผลตรวจสอบ' : 'แจ้งปัญหาอุปกรณ์'}
              </Link>
              {canCancelRemainder && <Link to={`${base}/cancel`}>ขอยกเลิกส่วนที่ยังไม่ได้รับ</Link>}
            </div>
          </>
        )}
        {cancel && canCancelRemainder && (
          <RequestCancelDialog
            key={request.id}
            request={request}
            remainder={reserved}
            demoCase={cancelDemo}
          />
        )}
      </div>
    </>
  )
}
