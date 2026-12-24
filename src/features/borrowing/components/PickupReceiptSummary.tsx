import { Link } from 'react-router-dom'
import { formatPickupTime } from '../pickup'
import { getRequestLocation, pickupSummary, type TrackedRequest } from '../tracking'
import { RequestLocation } from './RequestCard'

export default function PickupReceiptSummary({ request }: { request: TrackedRequest }) {
  const { received, released, reserved } = pickupSummary(request)
  const first = request.items[0]
  return (
    <>
      <section className="member-booking-panel">
        <h2>ผู้ยืนยันรับ · CMU Account</h2>
        <div className="member-request-period">
          <p>สมชาย ใจดี · 660610999 · {request.activityId}</p>
          {reserved > 0 ? (
            <p>
              รับจริง {received} ชิ้น · คงยอดสำรอง {reserved} ชิ้นไว้จนกว่าชมรมตรวจสอบ
            </p>
          ) : (
            <p>รับด้วยตนเอง · รับจริง {received} ชิ้น</p>
          )}
        </div>
      </section>
      {released > 0 && (
        <section className="member-booking-panel">
          <h2>รับอุปกรณ์สำเร็จ</h2>
          <p>
            รับจริง {received} ชิ้น · คืนยอดสำรอง {released} ชิ้นแล้ว
          </p>
          <p>ไม่ถือเป็น No-show</p>
        </section>
      )}
      {first && (
        <section className="member-booking-panel">
          <h2>วันและเวลาที่ยืม</h2>
          <dl className="member-booking-fields">
            {request.pickup?.confirmedAt && (
              <div>
                <dt>เวลารับจริง</dt>
                <dd>{formatPickupTime(request.pickup.confirmedAt)} น.</dd>
              </div>
            )}
            <div>
              <dt>กำหนดคืน</dt>
              <dd>
                {request.returnDay ?? first.day}/11/26 · {first.end} น.
              </dd>
            </div>
          </dl>
          <RequestLocation location={getRequestLocation(request)} />
        </section>
      )}
      <div className="member-flow-actions">
        <Link to={`/member/borrowings/${request.id}`}>กลับรายละเอียด</Link>
        <Link className="member-flow-primary" to="/member/borrowings">
          รายการของฉัน
        </Link>
      </div>
    </>
  )
}
