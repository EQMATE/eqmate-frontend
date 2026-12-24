import { Link } from 'react-router-dom'
import MemberFlowHeading from '../../../components/common/MemberFlowHeading'
import RequestActions from './RequestActions'
import { canChangeRequest } from '../tracking'
import type { RequestReduction, TrackedRequest } from '../tracking'
import BookingSchedule from './BookingSchedule'
import PickupEquipmentCard from './PickupEquipmentCard'
import RequestCancelDialog from './RequestCancelDialog'
import RequestCard from './RequestCard'

export default function ReducedRequestReceipt({
  request,
  reduction,
  activityTitle,
  cancel,
  cancelDemo,
}: {
  request: TrackedRequest
  reduction: RequestReduction
  activityTitle: string
  cancel: boolean
  cancelDemo?: 'cancel-retry' | 'cancel-review'
}) {
  const base = `/member/borrowings/${request.id}`
  const history = request.reductionHistory ?? [reduction]

  return (
    <>
      <MemberFlowHeading
        title="รายละเอียดคำขอยืม"
        backTo="/member/borrowings"
        backLabel="กลับรายการของฉัน"
      />
      <div className="member-booking-content member-pickup-content member-active-pickup member-reduction-receipt">
        <RequestCard
          request={request}
          statusLabel="พร้อมรับอุปกรณ์"
          overview={{
            activityTitle,
            summary: `อนุมัติเดิม ${reduction.previous} · สำรอง ${reduction.remaining} ชิ้น`,
            static: true,
          }}
        />
        <h2>อุปกรณ์ที่ได้รับอนุมัติ</h2>
        {request.items.map((item) => {
          const approved = request.approved?.[item.equipmentId] ?? 0
          const previous = reduction.previousByItem[item.equipmentId] ?? 0
          const released = Math.max(0, previous - approved)
          const summary =
            released === 0
              ? `อนุมัติล่าสุด ${approved} · สำรอง ${approved} ชิ้น`
              : `อนุมัติล่าสุด ${approved} · สำรอง ${approved} · คืนยอดสำรอง ${released} ชิ้น`
          return (
            <PickupEquipmentCard
              key={item.equipmentId}
              equipmentId={item.equipmentId}
              requested={item.quantity}
              approved={approved}
              badgeLabel={released > 0 ? 'ลดจำนวนแล้ว' : undefined}
              summary={summary}
            />
          )
        })}
        <section className="member-booking-panel member-pickup-reminder">
          <h2>ลดจำนวนสำเร็จ</h2>
          <p>
            อนุมัติเดิม {reduction.previous} · จำนวนล่าสุด {reduction.remaining} · คืนยอดสำรอง{' '}
            {reduction.released} ชิ้นแล้ว
          </p>
        </section>
        <BookingSchedule
          pickupLocation={request.location}
          items={request.items}
          returnDay={request.returnDay}
          pickupUntil={request.pickupUntil}
        />
        <RequestActions request={request} />
        <div className="member-flow-actions member-active-pickup-primary">
          <Link to="/member/borrowings">กลับรายการของฉัน</Link>
          <Link className="member-flow-primary" to={`${base}/pickup`}>
            ไปหน้ารับอุปกรณ์
          </Link>
        </div>
        <details className="member-booking-panel member-reduction-history">
          <summary>ดูประวัติการแก้ไข</summary>
          <ol>
            {history.map((entry, index) => (
              <li key={index}>
                ลดจาก {entry.previous} เป็น {entry.remaining} ชิ้น · คืนยอดสำรอง {entry.released} ชิ้น
              </li>
            ))}
          </ol>
        </details>
        {cancel && canChangeRequest(request) && (
          <RequestCancelDialog key={request.id} request={request} demoCase={cancelDemo} />
        )}
      </div>
    </>
  )
}
