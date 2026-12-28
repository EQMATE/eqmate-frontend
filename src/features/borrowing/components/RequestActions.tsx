import { Link } from 'react-router-dom'
import { approvedQuantity, canChangeRequest, type TrackedRequest } from '../tracking'

export default function RequestActions({ request }: { request: TrackedRequest }) {
  if (
    request.status !== 'รออนุมัติ' &&
    request.status !== 'อนุมัติบางส่วน' &&
    request.status !== 'รอรับอุปกรณ์'
  )
    return null
  if (request.evidence) return <p role="status">ส่งหลักฐานแล้ว · รอ Staff ยืนยันการส่งมอบ</p>
  const base = `/member/borrowings/${request.id}`
  return (
    <section className="member-booking-panel">
      <p>
        {canChangeRequest(request)
          ? 'แก้ไข ลดจำนวน หรือยกเลิกได้ก่อนนัดรับอย่างน้อย 1 วัน'
          : 'เหลือเวลาน้อยกว่า 1 วันก่อนนัดรับ จึงแก้ไข ลดจำนวน หรือยกเลิกไม่ได้'}
      </p>
      {canChangeRequest(request) && (
        <div className="member-flow-actions">
          <Link to={`${base}/edit`}>แก้ไขคำขอ</Link>
          {approvedQuantity(request) > 1 && <Link to={`${base}/reduce`}>ลดจำนวนอุปกรณ์</Link>}
          <Link to={`${base}/cancel`}>ยกเลิกคำขอ</Link>
        </div>
      )}
    </section>
  )
}
