import { Link } from 'react-router-dom'
import MemberFlowHeading from '../../../components/common/MemberFlowHeading'
import { getEquipment } from '../../equipment/catalog'
import { cancellationHistoryFilter } from '../../returns/return-history'
import { approvedQuantity, type TrackedActivity, type TrackedRequest } from '../tracking'
import BookingSchedule from './BookingSchedule'

export default function CancellationReceipt({
  request,
  cancellation,
  activity,
  backTo,
  backLabel,
}: {
  request: TrackedRequest
  cancellation: Extract<NonNullable<TrackedRequest['cancellation']>, { state: 'settled' }>
  activity: TrackedActivity
  backTo: string
  backLabel: string
}) {
  const requested = request.items.reduce((sum, item) => sum + item.quantity, 0)
  const originalApproval = approvedQuantity(request)
  const firstItem = getEquipment(request.items[0]?.equipmentId)

  return (
    <>
      <MemberFlowHeading title="รายละเอียดคำขอยืม" backTo={backTo} backLabel={backLabel} />
      <div className="member-booking-content member-cancel-receipt">
        <section className="member-booking-panel member-cancel-receipt-summary">
          {firstItem && <img src={firstItem.image} alt="" />}
          <div>
            <h2 className="member-request-id">{request.id}</h2>
            <p>{request.club}</p>
            <strong>
              ขอ {requested} · อนุมัติ {originalApproval} · สำรอง 0
            </strong>
            <p>{activity.title}</p>
          </div>
          <strong className="member-request-status" data-status={request.status}>
            {request.status}
          </strong>
        </section>
        <h2>รายการอุปกรณ์เดิม</h2>
        {request.items.map((line) => {
          const item = getEquipment(line.equipmentId)
          const approved = request.approved?.[line.equipmentId] ?? 0
          return (
            <section
              className="member-booking-panel member-cancel-receipt-item"
              key={line.equipmentId}
            >
              {item && <img src={item.image} alt="" />}
              <div>
                <div className="member-detail-name">
                  <h3>{item?.name ?? line.equipmentId}</h3>
                  <span>ข้อมูลเดิม</span>
                </div>
                <p>#{line.equipmentId}</p>
                <strong>
                  ขอ {line.quantity} · อนุมัติ {approved} · สำรอง 0
                </strong>
              </div>
            </section>
          )
        })}
        <section className="member-booking-panel member-cancel-receipt-note">
          <h2>ผลการยกเลิกและยอดสำรอง</h2>
          <div>
            {cancellation.releasedQuantity === 0 && <p>คำขอนี้ยังไม่ได้สำรองอุปกรณ์</p>}
            <p>จำนวนสำรองที่คืนกลับ: {cancellation.releasedQuantity} ชิ้น</p>
          </div>
        </section>
        <BookingSchedule
          pickupLocation={request.location}
          items={request.items}
          returnDay={request.returnDay}
        />
        <section className="member-booking-panel member-cancel-receipt-note">
          <h2>เหตุผลในการยกเลิก</h2>
          <div>
            <p>{cancellation.reason}</p>
          </div>
        </section>
        <div className="member-flow-actions">
          <Link to="/member">กลับหน้าแรก</Link>
          <Link className="member-flow-primary" to={`/member/activities/${activity.id}`}>
            ดูกิจกรรม
          </Link>
        </div>
        <Link
          className="member-cancel-history-link"
          to={`/member/history?filter=${encodeURIComponent(cancellationHistoryFilter)}`}
        >
          {cancellationHistoryFilter}
        </Link>
      </div>
    </>
  )
}
