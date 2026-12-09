import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import MemberFlowHeading from '../../components/common/MemberFlowHeading'
import { getActivities } from '../../features/borrowing/tracking'

export default function NotificationsPage() {
  const dialog = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const [selectedId, setSelectedId] = useState<string>()
  const cancellations = getActivities().flatMap(({ requests }) => requests.flatMap((request) =>
    request.cancellation?.state === 'settled' ? [{ id: request.id, club: request.club, ...request.cancellation }] : [],
  ))
  return <>
    <MemberFlowHeading title="การแจ้งเตือน" backTo="/member" backLabel="กลับหน้าแรก" />
    <div className="member-booking-content">
      {cancellations.length ? cancellations.map((request) => request.verified ? (
        <button className="member-booking-panel member-notification" key={request.id} onClick={(event) => {
          trigger.current = event.currentTarget
          setSelectedId(request.id)
          dialog.current?.showModal()
        }}>
          <strong>มีผลตรวจสอบจากชมรม</strong><span>{request.id} · {request.club}</span>
        </button>
      ) : (
        <Link className="member-booking-panel" key={request.id} to={`/member/borrowings/${request.id}`}>
          <h2>ยกเลิกคำขอแล้ว</h2><p>{request.id} · {request.club}</p><p>{request.reason}</p>
        </Link>
      )) : <p className="member-catalog-empty">ยังไม่มีการแจ้งเตือน</p>}
    </div>
    <dialog ref={dialog} className="member-request-dialog member-verification-dialog" aria-labelledby="verification-title" aria-describedby="verification-description"
      onClose={() => trigger.current?.focus()}>
      <h2 id="verification-title">มีผลตรวจสอบจากชมรม</h2>
      <p id="verification-description">ชมรมตรวจสอบสถานะอุปกรณ์แล้ว<br />เปิดดูผลล่าสุดเพื่อดูสถานะคำขอและจำนวนสำรองที่คืนกลับ</p>
      <form className="member-flow-actions" method="dialog">
        <button>ปิด</button>
        {selectedId && <Link className="member-flow-primary" to={`/member/borrowings/${selectedId}`}>ดูผลล่าสุด</Link>}
      </form>
    </dialog>
  </>
}
