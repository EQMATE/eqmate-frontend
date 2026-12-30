import StatusBadge from '../../components/member/StatusBadge'
import MemberFlowHeading from '../../components/common/MemberFlowHeading'
import BookingSchedule from '../../features/borrowing/components/BookingSchedule'
import { Link, useSearchParams } from 'react-router-dom'
import { reapplicationCase } from '../../features/borrowing/booking'
import { borrowingCaseQuery, readBorrowingCase } from '../../features/borrowing/booking-policy'
import { readSubmissions } from '../../features/borrowing/submission'
import { getTrackedRequest } from '../../features/borrowing/tracking'
import { getEquipment } from '../../features/equipment/catalog'
import successIcon from '../../assets/member/review/success.svg'
import clubIcon from '../../assets/member/detail/Svg1.svg'
import arrowIcon from '../../assets/member/review/success-arrow.svg'
import requestsIcon from '../../assets/member/detail/Svg8.svg'
import backIcon from '../../assets/member/detail/Svg7.svg'

export default function BorrowSuccessPage() {
  const [params] = useSearchParams()
  const scenario = readBorrowingCase(params.get('case'))
  const home = `/member${borrowingCaseQuery(scenario)}`
  const damageAppeal = params.get('case') === 'damage-appeal'
  const requestId = params.get('request') ?? undefined
  const appealedRequest = damageAppeal && requestId ? getTrackedRequest(requestId) : undefined
  const submission = readSubmissions().find((entry) => entry.id === params.get('activity'))
  const reapplicationOf = submission?.items.find((item) => item.reapplicationOf)?.reapplicationOf
  const total = submission?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0
  const detailQuery = submission ? borrowingCaseQuery(scenario, { submission: submission.id }) : ''
  const newRequest = reapplicationOf ? submission?.requests[0] : undefined

  if (damageAppeal) {
    return (
      <>
        <MemberFlowHeading
          title="ส่งคำชี้แจงสำเร็จ"
          subtitle="Reliability Score"
          backTo="/member/reliability-score"
          backLabel="กลับหน้าคะแนน"
        />
        {appealedRequest?.damageReport && appealedRequest.clarification ? (
          <div className="member-booking-content member-score member-damage-appeal-receipt">
            <div className="member-detail-name member-score-event-heading">
              <h2>รายละเอียดเหตุการณ์</h2>
              <StatusBadge label="รอ Staff ตรวจ" />
            </div>
            <section className="member-booking-panel">
              <h2>รอ Group Admin พิจารณา</h2>
              <strong className="member-score-impact">ยังไม่ปรับคะแนน</strong>
              <p>บันทึกหลักฐานเพิ่มเติมแล้ว</p>
              <small>
                {appealedRequest.id} · ISS-{appealedRequest.id.replace(/^TX-/, '')}
              </small>
            </section>
            <section className="member-booking-panel">
              <h2>รายละเอียดเหตุการณ์</h2>
              <p>รับคำชี้แจงแล้ว</p>
              <p>Group Admin ตรวจสอบ</p>
              <strong>รอผลการพิจารณา</strong>
              <p>หากอุทธรณ์สำเร็จ ให้แก้รายการคะแนนที่หักผิด</p>
              <small>ระบบแจ้งผลเมื่อพิจารณาเสร็จ</small>
            </section>
            <section className="member-booking-panel">
              <h2>ผลต่อสิทธิ์การยืม</h2>
              <div className="member-detail-name">
                <StatusBadge label="รอตรวจสอบ" />
              </div>
              <p>ข้อจำกัดเดิมมีผลจนกว่าจะมีผลยืนยัน</p>
            </section>
            <div className="member-flow-actions member-stacked-actions">
              <Link
                className="member-flow-primary"
                to={`/member/borrowings/${appealedRequest.id}/issue/status`}
              >
                ติดตามผล
              </Link>
              <Link to="/member/reliability-score">กลับหน้าคะแนน</Link>
            </div>
          </div>
        ) : (
          <div className="member-booking-content">
            <p className="member-catalog-empty">ไม่พบผลการส่งคำชี้แจง</p>
          </div>
        )}
      </>
    )
  }

  return (
    <>
      <MemberFlowHeading title="ผลการส่งคำขอ" backTo={home} backLabel="กลับหน้าแรก" />
      <div
        className="member-booking-content member-borrow-success"
        data-reapplication={Boolean(reapplicationOf)}
      >
        {submission ? (
          <>
            <section className="member-submit-result">
              <span>
                <img src={successIcon} alt="" />
              </span>
              <h2>
                {reapplicationOf ? 'ส่งคำขอใหม่สำเร็จ' : `ส่ง ${submission.requests.length} คำขอแล้ว`}
              </h2>
              <p>
                {reapplicationOf
                  ? `ส่งใหม่จาก ${reapplicationOf} · คำขอเดิมยังคงถูกปฏิเสธ`
                  : 'ติดตามกำหนดรับ–คืนของแต่ละชมรมได้ที่หน้าแรก กรุณารอชมรมอนุมัติก่อนไปรับของ'}
              </p>
            </section>
            <section className="member-booking-panel member-success-requests">
              <div className="member-success-section-heading">
                <h2>คำขอที่ส่งแล้ว</h2>
                <small>{submission.requests.length} คำขอ</small>
              </div>
              {submission.requests.map((request) => {
                const status = getTrackedRequest(request.id)?.status ?? 'รออนุมัติ'
                const units = request.items.reduce((sum, item) => sum + item.quantity, 0)
                const itemName =
                  reapplicationOf && request.items.length === 1
                    ? getEquipment(request.items[0].equipmentId)?.name
                    : undefined
                return (
                  <Link
                    className="member-success-request"
                    key={request.id}
                    to={`/member/borrowings/${request.id}${detailQuery}`}
                  >
                    <div>
                      <p>
                        <img src={clubIcon} alt="" />
                        {request.club}
                      </p>
                      <strong>{request.id}</strong>
                      <small>
                        {itemName && `${itemName} · `}
                        {request.items.length} รายการ · {units} ชิ้น
                      </small>
                    </div>
                    <StatusBadge label={status} />
                    <img className="member-success-request-arrow" src={arrowIcon} alt="" />
                  </Link>
                )
              })}
              <div className="member-success-total">
                <div>
                  <h3>จำนวนอุปกรณ์ทั้งหมด</h3>
                  <small>
                    {newRequest
                      ? `${submission.items.length} รายการ · ${newRequest.club}`
                      : `${submission.items.length} รายการจาก ${submission.requests.length} ชมรม`}
                  </small>
                </div>
                <strong>{total} ชิ้น</strong>
              </div>
            </section>
            {submission.requests.map((request, index) => (
              <BookingSchedule
                key={request.id}
                items={request.items}
                title={`คำขอ ${index + 1} · ${request.club}`}
              />
            ))}
            <div className="member-flow-actions member-success-actions">
              {newRequest ? (
                <>
                  <Link
                    to={`/member/activities/${reapplicationCase.activityId}${borrowingCaseQuery(scenario)}`}
                  >
                    ดูกิจกรรมหลังส่งใหม่
                  </Link>
                  <Link
                    className="member-flow-primary"
                    to={`/member/borrowings/${newRequest.id}${detailQuery}`}
                  >
                    ดูคำขอใหม่
                  </Link>
                </>
              ) : (
                <>
                  <Link to={home}>
                    <img src={backIcon} alt="" />
                    กลับหน้าแรก
                  </Link>
                  <Link
                    className="member-flow-primary"
                    to={`/member${borrowingCaseQuery(scenario, { tab: 'pending' })}`}
                  >
                    <img src={requestsIcon} alt="" />
                    ดูคำขอของฉัน
                  </Link>
                </>
              )}
            </div>
          </>
        ) : (
          <p className="member-catalog-empty">ไม่พบผลการส่งคำขอ</p>
        )}
      </div>
    </>
  )
}
