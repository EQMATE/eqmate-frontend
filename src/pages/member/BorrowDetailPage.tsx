import MemberFlowHeading from '../../components/common/MemberFlowHeading'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import RequestCancelDialog from '../../features/borrowing/components/RequestCancelDialog'
import ActivePickupLoan from '../../features/borrowing/components/ActivePickupLoan'
import ReducedRequestReceipt from '../../features/borrowing/components/ReducedRequestReceipt'
import BookingSchedule from '../../features/borrowing/components/BookingSchedule'
import { RequestLocation } from '../../features/borrowing/components/RequestCard'
import pendingClock from '../../assets/member/transactions/request-pending-clock.svg'
import { reapplicationCase } from '../../features/borrowing/booking'
import { borrowingCaseQuery, readBorrowingCase } from '../../features/borrowing/booking-policy'
import { readSubmissions } from '../../features/borrowing/submission'
import { approvedQuantity, formatRequestPeriod, getActivities, getRequestLocation } from '../../features/borrowing/tracking'
import type { TrackedActivity, TrackedRequest } from '../../features/borrowing/tracking'
import { getNoShowCase } from '../../features/reliability-score/review-outcomes'
import { getEquipment, photographyClub } from '../../features/equipment/catalog'
import { cancellationHistoryFilter } from '../../features/returns/return-history'

const pendingExample: TrackedActivity = {
  id: 'ACT-261126-01', title: 'บันทึกภาพกิจกรรมนักศึกษา',
  requests: [{
    id: 'TX-PH-002', activityId: 'ACT-261126-01', club: photographyClub, status: 'รออนุมัติ',
    items: [{ equipmentId: 'EQ-CAM-442', day: 26, start: '09:00', end: '15:00', quantity: 2 }],
  }],
}

export default function BorrowDetailPage({ cancel = false }: { cancel?: boolean }) {
  const { requestId } = useParams()
  const [params] = useSearchParams()
  const scenario = params.get('case')
  const submissionId = params.get('submission')
  const submission = submissionId ? readSubmissions().find((entry) => entry.id === submissionId && entry.requests.some((entry) => entry.id === requestId)) : undefined
  const reapplicationOf = submission?.items.find((item) => item.reapplicationOf)?.reapplicationOf
  const cancelDemo = scenario === 'cancel-retry' || scenario === 'cancel-review' ? scenario : undefined
  const demoPending = requestId === 'TX-PH-002' && scenario === 'pending-request'
  const activity = demoPending ? pendingExample : getActivities(true).find((entry) => entry.requests.some((request) => request.id === requestId))
  const tracked = activity?.requests.find((entry) => entry.id === requestId)
  const noShow = requestId === 'TX-PH-003' ? getNoShowCase(scenario) : undefined
  const request = noShow && tracked ? { ...tracked, status: 'ยกเลิกแล้ว' as const } : tracked
  const waiting = request?.status === 'รออนุมัติ'
  const backTo = submission
    ? `/member/borrow/success${borrowingCaseQuery(readBorrowingCase(scenario), { activity: submission.id })}`
    : waiting ? '/member?tab=pending' : '/member/borrowings'
  const backLabel = submission ? 'กลับไปหน้าผลการส่งคำขอ' : 'กลับไปรายการของฉัน'
  const first = request?.items[0]
  const purpose = request?.purpose ?? activity?.reason
  const canChange = !demoPending && (waiting || request?.status === 'อนุมัติบางส่วน' || request?.status === 'รอรับอุปกรณ์')

  if (!noShow && activity && request?.cancellation?.state === 'settled') {
    return <CancellationReceipt request={request} cancellation={request.cancellation} activity={activity} backTo={backTo} backLabel={backLabel} />
  }
  if (!noShow && activity && request?.pickup) {
    return <ActivePickupLoan activity={activity} request={{ ...request, pickup: request.pickup }} cancel={cancel} cancelDemo={cancelDemo} />
  }
  if (!noShow && activity && request?.reduction && (request.status === 'อนุมัติบางส่วน' || request.status === 'รอรับอุปกรณ์')) {
    return <ReducedRequestReceipt request={request} reduction={request.reduction} activityTitle={activity.title} cancel={cancel} cancelDemo={cancelDemo} />
  }


  return (
    <>
      <MemberFlowHeading title="รายละเอียดคำขอยืม" backTo={backTo} backLabel={backLabel} />
      <div className={`member-booking-content${waiting && submission ? ' member-submitted-detail' : ''}`}>
        {activity && request ? (
          <>
            <section className="member-booking-panel">
              <p>เลขคำขอยืม</p><h2 className="member-request-id">{request.id}</h2>
              <div className="member-submitted-status">{waiting && submission && <img src={pendingClock} alt="" />}
                <strong className="member-request-status" data-status={request.status}>{request.status}</strong>
              </div>
              {waiting && <p>คำขออยู่ระหว่างการพิจารณาของชมรม</p>}
              {!noShow && !request.reduction && request.detail && <p>{request.detail}</p>}
            </section>
            <section className="member-booking-panel">
              <h2>{request.club}</h2>
              {request.items.map((item) => (
                <div key={item.equipmentId} className="member-booking-facts">
                  <div className="member-detail-name"><strong>{getEquipment(item.equipmentId)?.name}</strong><b>×{request.pickup ? request.pickup.quantities[item.equipmentId] ?? 0 : request.approved?.[item.equipmentId] ?? item.quantity}</b></div>
                  {request.approved && !noShow && !request.pickup && <p>ขอ {item.quantity} · อนุมัติ {request.approved[item.equipmentId] ?? 0} · สำรอง {request.status === 'ยกเลิกแล้ว' ? 0 : request.approved[item.equipmentId] ?? 0} ชิ้น</p>}
                  {(!submission || request.items.length > 1) && <p>{item.day}/11/26 · {item.start} น. → {request.returnDay ?? item.day}/11/26 · {item.end} น.</p>}
                </div>
              ))}
              {submission && <>
                <div className="member-booking-facts member-submitted-quantity"><p>จำนวนทั้งหมด</p><strong>{request.items.reduce((count, item) => count + item.quantity, 0)} ชิ้น</strong></div>
                {first && request.items.length === 1 && <div className="member-booking-facts"><p>วันและเวลาที่ยืม</p>
                  <strong>{first.day}/11/26 · {first.start}{request.returnDay && request.returnDay !== first.day ? ` ถึง ${request.returnDay}/11/26 · ` : '–'}{first.end} น.</strong>
                </div>}
              </>}
              <RequestLocation location={getRequestLocation(request)} />
              <div className="member-booking-facts"><p>ชื่อกิจกรรม</p><strong>{activity.title}</strong></div>
              {purpose && <div className="member-booking-facts"><p>วัตถุประสงค์</p><strong>{purpose}</strong></div>}
            </section>
            {!noShow && first && request.proposedPeriod && request.status === 'รอพิจารณาการแก้ไข' && <section className="member-booking-panel">
              <h2>วันเวลาที่เปลี่ยน · รอพิจารณาใหม่</h2>
              <p>เดิม: {formatRequestPeriod({ ...first, returnDay: request.returnDay ?? first.day })}</p>
              <p>ใหม่: {formatRequestPeriod(request.proposedPeriod)}</p>
              <p>สำรองเดิม {approvedQuantity(request)} ชิ้นคงอยู่</p>
              <p>ยังไม่สำรองช่วงใหม่ซ้ำจนกว่าชมรมยืนยัน</p>
            </section>}
            {!noShow && request.reduction && request.status !== 'ยกเลิกแล้ว' && <section className="member-booking-panel">
              <h2>ลดจำนวนสำเร็จ</h2>
              <p>อนุมัติเดิม {request.reduction.previous} · จำนวนล่าสุด {request.reduction.remaining} · คืนยอดสำรอง {request.reduction.released} ชิ้น</p>
            </section>}
            {request.id === reapplicationCase.originalId && request.status === 'ถูกปฏิเสธ' && (
              <div className="member-flow-actions"><Link className="member-flow-primary" to={`/member/equipment/${reapplicationCase.equipmentId}/availability?reapply=${request.id}`}>เปลี่ยนเวลาและส่งคำขอใหม่</Link></div>
            )}
            {noShow && <section className="member-booking-panel">
              <h2>{noShow.title}</h2><p>ครบ 24 ชม. และตรวจสอบแล้ว</p><p>{noShow.detail}</p>
              <div className="member-flow-actions"><Link to={`/member/reliability-score/events/${noShow.event}?case=${noShow.scoreCase}`}>ดูรายละเอียดคะแนน</Link></div>
            </section>}
            {!noShow && request.cancellation?.state === 'pending' && <section className="member-booking-panel">
              <h2>ผลการยกเลิกและยอดสำรอง</h2>
              <p>อยู่ระหว่างรอชมรมตรวจสอบ ยอดสำรอง {approvedQuantity(request)} ชิ้นคงอยู่</p>
              <h2>เหตุผลในการยกเลิก</h2><p>{request.cancellation.reason}</p>
            </section>}
            {!noShow && request.cancellation && <div className="member-flow-actions">
              <Link to={`/member/history?filter=${encodeURIComponent(cancellationHistoryFilter)}`}>{cancellationHistoryFilter}</Link>
            </div>}
            {canChange && !submission && <div className="member-flow-actions">
              <Link to={`/member/borrowings/${request.id}/edit`}>แก้ไขคำขอ</Link>
              {request.approved && <Link to={`/member/borrowings/${request.id}/reduce`}>ลดจำนวนอุปกรณ์</Link>}
              <Link to={`/member/borrowings/${request.id}/cancel`}>ยกเลิกคำขอ</Link>
            </div>}
            {(request.status === 'อนุมัติบางส่วน' || request.status === 'รอรับอุปกรณ์') && <div className="member-flow-actions"><Link className="member-flow-primary" to={`/member/borrowings/${request.id}/pickup`}>ยืนยันการรับอุปกรณ์</Link></div>}
            {!noShow && request.pickupIssue && <section className="member-booking-panel">
              <h2>แจ้งปัญหาแล้ว</h2><p>{request.pickupIssue.reason}</p>
              <p>รับจริง 0 ชิ้น · คงยอดสำรอง {approvedQuantity(request)} ชิ้น</p>
              {request.pickupIssue.note && <p>{request.pickupIssue.note}</p>}
            </section>}
            {cancel && canChange && <RequestCancelDialog key={request.id} request={request} demoCase={cancelDemo} />}
            <div className="member-flow-actions">{reapplicationOf ? <>
              <Link to={`/member/borrowings/${reapplicationOf}`}>ดูคำขอเดิมที่ถูกปฏิเสธ</Link>
              <Link to={`/member/activities/${activity.id}`}>ดูกิจกรรมและประวัติคำขอ</Link>
            </> : submission ? <Link to={backTo}>{backLabel}</Link> : <Link to={`/member/activities/${activity.id}`}>ดูรายละเอียดกิจกรรม</Link>}</div>
          </>
        ) : <p className="member-catalog-empty">ไม่พบคำขอยืม</p>}
      </div>
    </>
  )
}

function CancellationReceipt({ request, cancellation, activity, backTo, backLabel }: {
  request: TrackedRequest
  cancellation: Extract<NonNullable<TrackedRequest['cancellation']>, { state: 'settled' }>
  activity: TrackedActivity
  backTo: string
  backLabel: string
}) {
  const requested = request.items.reduce((sum, item) => sum + item.quantity, 0)
  const originalApproval = approvedQuantity(request)
  const firstItem = getEquipment(request.items[0]?.equipmentId)

  return <>
    <MemberFlowHeading title="รายละเอียดคำขอยืม" backTo={backTo} backLabel={backLabel} />
    <div className="member-booking-content member-cancel-receipt">
      <section className="member-booking-panel member-cancel-receipt-summary">
        {firstItem && <img src={firstItem.image} alt="" />}
        <div><h2 className="member-request-id">{request.id}</h2><p>{request.club}</p>
          <strong>ขอ {requested} · อนุมัติ {originalApproval} · สำรอง 0</strong><p>{activity.title}</p></div>
        <strong className="member-request-status" data-status={request.status}>{request.status}</strong>
      </section>
      <h2>รายการอุปกรณ์เดิม</h2>
      {request.items.map((line) => {
        const item = getEquipment(line.equipmentId)
        const approved = request.approved?.[line.equipmentId] ?? 0
        return <section className="member-booking-panel member-cancel-receipt-item" key={line.equipmentId}>
          {item && <img src={item.image} alt="" />}
          <div>
            <div className="member-detail-name"><h3>{item?.name ?? line.equipmentId}</h3><span>ข้อมูลเดิม</span></div>
            <p>#{line.equipmentId}</p>
            <strong>ขอ {line.quantity} · อนุมัติ {approved} · สำรอง 0</strong>
          </div>
        </section>
      })}
      <section className="member-booking-panel member-cancel-receipt-note">
        <h2>ผลการยกเลิกและยอดสำรอง</h2>
        <div>
          {cancellation.releasedQuantity === 0 && <p>คำขอนี้ยังไม่ได้สำรองอุปกรณ์</p>}
          <p>จำนวนสำรองที่คืนกลับ: {cancellation.releasedQuantity} ชิ้น</p>
        </div>
      </section>
      <BookingSchedule items={request.items} returnDay={request.returnDay} />
      <section className="member-booking-panel member-cancel-receipt-note">
        <h2>เหตุผลในการยกเลิก</h2>
        <div><p>{cancellation.reason}</p></div>
      </section>
      <div className="member-flow-actions">
        <Link to="/member">กลับหน้าแรก</Link>
        <Link className="member-flow-primary" to={`/member/activities/${activity.id}`}>ดูกิจกรรม</Link>
      </div>
      <Link className="member-cancel-history-link" to={`/member/history?filter=${encodeURIComponent(cancellationHistoryFilter)}`}>{cancellationHistoryFilter}</Link>
    </div>
  </>
}
