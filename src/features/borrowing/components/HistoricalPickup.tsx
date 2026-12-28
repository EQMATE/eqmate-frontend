import { Link } from 'react-router-dom'
import MemberFlowHeading from '../../../components/common/MemberFlowHeading'
import { getEquipment } from '../../equipment/catalog'
import { returnHistory, returnSummary } from '../../returns/return-history'
import type { TrackedActivity, TrackedRequest } from '../tracking'
import BookingSchedule from './BookingSchedule'
import PickupEquipmentCard from './PickupEquipmentCard'
import RequestCard from './RequestCard'

export default function HistoricalPickup({
  activity,
  request,
  receipt = false,
}: {
  activity: TrackedActivity
  request: TrackedRequest
  receipt?: boolean
}) {
  const record = returnHistory.find(({ requestId }) => requestId === request.id)
  const first = request.items[0]
  if (!record || !first) return null

  const base = `/member/borrowings/${request.id}`
  const items = record.items.map((item) => {
    const camera = item.id === 'EQ-CAM-004'
    const equipmentId = camera ? 'EQ-CAM-108' : item.id
    return {
      ...item,
      equipmentId,
      code: camera
        ? [item.id, item.tracking].filter(Boolean).join(' · ')
        : (item.tracking ?? item.id),
      image: getEquipment(equipmentId)?.image,
    }
  })
  const { received, returned, remaining } = returnSummary(record)
  const returnDay = request.returnDay ?? first.day
  const receivedAt = `${first.day}/11/26 · ${first.start} น.`

  return (
    <>
      <MemberFlowHeading
        title={receipt ? 'หลักฐานรับอุปกรณ์' : 'รายละเอียดคำขอยืม'}
        subtitle={receipt ? undefined : activity.id}
        backTo={receipt ? base : '/member'}
        backLabel={receipt ? 'กลับรายละเอียด' : 'กลับรายการของฉัน'}
      />
      <div
        className="member-booking-content member-pickup-content member-active-pickup member-partial-approval-detail member-single-request-detail member-historical-pickup"
        data-historical-receipt={receipt || undefined}
      >
        <RequestCard
          request={request}
          statusLabel={receipt ? 'รับด้วยตนเองแล้ว' : 'กำลังยืม'}
          thumbnail={receipt ? undefined : items[0]?.image}
          overview={{
            activityTitle: activity.title,
            summary: `${items.length} รายการ · ${receipt ? 'รับจริง' : 'รับแล้ว'} ${received} ชิ้น`,
            static: true,
          }}
        />
        <h2 className="member-partial-approval-heading">
          {receipt ? 'อุปกรณ์ที่รับจริง' : 'อุปกรณ์ที่กำลังยืม'}
        </h2>
        {items.map((item) => (
          <PickupEquipmentCard
            key={item.id}
            equipmentId={item.equipmentId}
            equipmentName={item.name}
            equipmentCode={item.code}
            requested={item.received}
            approved={item.received}
            badgeLabel={receipt && item.id !== 'EQ-CAM-004' ? 'ตามที่อนุมัติ' : undefined}
            summary={`รับจริง ${item.received} ชิ้น`}
          />
        ))}
        {receipt ? (
          <>
            <section className="member-booking-panel member-historical-evidence">
              <h2>ภาพหลักฐานการรับ · 1 ชุด</h2>
              <div className="member-pickup-photos">
                {items.map(
                  (item) => item.image && <img key={item.id} src={item.image} alt={item.name} />,
                )}
              </div>
              <p>
                อนุมัติ 25/11 16:00 → สำรองอุปกรณ์
                <br />
                ยืนยันรับ {first.day}/11 {first.start} → กำลังยืม
                <br />
                กำหนดคืน {returnDay}/11 {first.end} น.
              </p>
            </section>
            <section className="member-booking-panel member-pickup-reminder">
              <h2>ผู้ยืนยันรับ · CMU Account</h2>
              <p>
                สมชาย ใจดี · 660610999
                <br />
                รับด้วยตนเอง {receivedAt}
              </p>
            </section>
          </>
        ) : (
          <section className="member-booking-panel member-pickup-reminder">
            <h2>วัตถุประสงค์</h2>
            <p>
              {activity.reason}
              <br />
              รับด้วยตนเอง {receivedAt}
            </p>
          </section>
        )}
        <BookingSchedule
          items={items.map((item) => ({
            ...first,
            equipmentId: item.equipmentId,
            quantity: item.received,
          }))}
          returnDay={returnDay}
        />
        <div className="member-flow-actions member-active-pickup-primary">
          <Link to={receipt ? base : '/member'}>{receipt ? 'กลับรายละเอียด' : 'กลับรายการของฉัน'}</Link>
          <Link className="member-flow-primary" to={receipt ? '/member' : `${base}/pickup/receipt`}>
            {receipt ? 'รายการของฉัน' : 'เปิดหลักฐานรับอุปกรณ์'}
          </Link>
        </div>
        <div className="member-flow-actions">
          <Link to={`${base}/return`}>
            ดูการคืนล่าสุด · คืนแล้ว {returned} ชิ้น · ค้าง {remaining} ชิ้น
          </Link>
        </div>
      </div>
    </>
  )
}
