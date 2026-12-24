import { Link } from 'react-router-dom'
import MemberFlowHeading from '../../../components/common/MemberFlowHeading'
import { approvedQuantity, type TrackedRequest } from '../tracking'
import BookingSchedule from './BookingSchedule'
import PickupEquipmentCard from './PickupEquipmentCard'
import RequestCard from './RequestCard'

export default function PickupDetails({
  activityTitle,
  request,
  windowHint,
}: {
  activityTitle: string
  request: TrackedRequest
  windowHint?: 'early' | 'late'
}) {
  const base = `/member/borrowings/${request.id}`
  const pickup = `${base}/pickup?from=details${windowHint ? `&window=${windowHint}` : ''}`
  const approved = approvedQuantity(request)
  const requested = request.items.reduce((count, item) => count + item.quantity, 0)
  return (
    <>
      <MemberFlowHeading title="รายละเอียดการรับอุปกรณ์" backTo={base} backLabel="กลับไปที่คำขอ" />
      <div className="member-booking-content member-pickup-content member-active-pickup member-partial-approval-detail member-single-request-detail member-pickup-intro">
        <RequestCard
          request={request}
          statusLabel="พร้อมรับอุปกรณ์"
          overview={{
            activityTitle,
            summary: `ขอ ${requested} ชิ้น · อนุมัติ ${approved} ชิ้น`,
            static: true,
          }}
        />
        <h2 className="member-partial-approval-heading">อุปกรณ์ที่ได้รับอนุมัติ</h2>
        {request.items.map((item) => {
          const quantity = request.approved?.[item.equipmentId] ?? 0
          if (!quantity) return null
          const card = (
            <PickupEquipmentCard
              equipmentId={item.equipmentId}
              equipmentCode={`#${item.equipmentId}`}
              requested={item.quantity}
              approved={quantity}
              badgeLabel={quantity === item.quantity ? 'ครบจำนวน' : 'ตามผลอนุมัติ'}
              summary={`จำนวนที่ขอ ${item.quantity} ชิ้น\nอนุมัติ ${quantity} ชิ้น`}
            />
          )
          return item.equipmentId === 'EQ-CAM-442' ? (
            <Link
              key={item.equipmentId}
              className="member-partial-approval-item-link"
              to={`/member/equipment/${item.equipmentId}`}
            >
              {card}
            </Link>
          ) : (
            <div className="member-partial-approval-item" key={item.equipmentId}>
              {card}
            </div>
          )
        })}
        <section className="member-booking-panel member-pickup-reminder">
          <h2>รับอุปกรณ์ด้วยตนเอง</h2>
          <p>
            {request.pickupInstructions ?? `รับเองที่จุดรับ${request.club}`}
            <br />
            ตรวจของและถ่ายภาพก่อนยืนยันรับ
          </p>
        </section>
        <BookingSchedule
          pickupLocation={request.location}
          items={request.items}
          returnDay={request.returnDay}
          pickupUntil={request.pickupUntil}
        />
        <div className="member-flow-actions member-active-pickup-primary">
          {windowHint === 'early' ? (
            <button disabled>แจ้งปัญหา</button>
          ) : (
            <Link to={`${pickup}&mode=issue`}>แจ้งปัญหา</Link>
          )}
          <Link className="member-flow-primary" to={pickup}>
            {windowHint ? 'ดูช่วงเวลารับ' : 'รับอุปกรณ์'}
          </Link>
        </div>
        <div className="member-flow-actions member-active-pickup-primary">
          <Link to={`${base}/cancel`}>ยกเลิกคำขอ</Link>
          {!windowHint && approved > 1 && (
            <Link to={`${pickup}&quantity=voluntary`}>เปลี่ยนใจรับน้อยลง</Link>
          )}
        </div>
      </div>
    </>
  )
}
