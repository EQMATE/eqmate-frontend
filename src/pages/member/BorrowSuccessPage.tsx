import StatusBadge from '../../components/member/StatusBadge'
import MemberFlowHeading from '../../components/common/MemberFlowHeading'
import ScrollToTop from '../../components/common/ScrollToTop'
import RequestWindowsSummary from '../../components/member/cart-form/RequestWindowsSummary'
import BookingSchedule from '../../features/borrowing/components/BookingSchedule'
import { ArrowRight, ChevronLeft, Hourglass } from 'lucide-react'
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
              <h2>รอ Staff คนเดิมพิจารณา</h2>
              <strong className="member-score-impact">ยังไม่ปรับคะแนน</strong>
              <p>บันทึกหลักฐานเพิ่มเติมแล้ว</p>
              <small>
                {appealedRequest.id} · ISS-{appealedRequest.id.replace(/^TX-/, '')}
              </small>
            </section>
            <section className="member-booking-panel">
              <h2>รายละเอียดเหตุการณ์</h2>
              <p>รับคำชี้แจงแล้ว</p>
              <p>Staff คนที่ตรวจครั้งแรกจะทบทวนหลักฐาน</p>
              <strong>รอผลการพิจารณา</strong>
              <p>ถ้าหลักฐานไม่พอ จะไม่หักคะแนน</p>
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

  if (submission && params.get('view') === 'summary') {
    const pendingPath = `/member/history${borrowingCaseQuery(scenario, { status: 'รออนุมัติ' })}`
    const groups = new Map(submission.requests.map((request) => [request.club, request.items]))

    return (
      <div className="member-request-r3 mx-auto flex min-h-dvh w-full max-w-[560px] flex-col gap-3 px-4 pt-[max(16px,env(safe-area-inset-top))] pb-[max(24px,env(safe-area-inset-bottom))] font-thai text-ink">
        <ScrollToTop />
        <header className="grid grid-cols-[48px_1fr_48px] items-center">
          <Link
            to={home}
            aria-label="กลับหน้าแรก"
            className="tap grid size-12 place-items-center rounded-full bg-white/70"
          >
            <ChevronLeft size={21} aria-hidden />
          </Link>
          <h1 className="text-center text-2xl leading-8 font-semibold">กรอกคำขอยืม</h1>
        </header>

        <section className="grid justify-items-center gap-4 rounded-[28px] bg-white px-5 py-5 text-center">
          <span className="grid size-16 place-items-center rounded-full bg-accent-soft text-accent">
            <Hourglass size={26} aria-hidden />
          </span>
          <h2 className="text-2xl leading-8 font-bold">ส่ง {submission.requests.length} คำขอแล้ว</h2>
          <p className="max-w-[280px] text-sm leading-5 text-ink-muted">
            ดูกำหนดรับ–คืนของแต่ละชมรมได้ในรายการคำขอ กรุณารอ Staff อนุมัติก่อนไปรับของ
          </p>
        </section>
        <RequestWindowsSummary groups={groups} isUnfinished={() => false} />

        <div className="mt-auto grid gap-2 pt-4">
          <p className="text-center text-[13px] text-ink-muted">ติดตามได้ที่แท็บคำขอ ตัวกรองรออนุมัติ</p>
          <Link
            to={pendingPath}
            className="tap relative flex h-16 items-center justify-center rounded-full bg-accent px-14 text-base font-semibold text-white shadow-[0_14px_32px_#1e286438]"
          >
            ดูคำขอของฉัน
            <span
              aria-hidden
              className="absolute right-1.5 grid size-[52px] place-items-center rounded-full bg-white text-accent"
            >
              <ArrowRight size={20} />
            </span>
          </Link>
        </div>
      </div>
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
