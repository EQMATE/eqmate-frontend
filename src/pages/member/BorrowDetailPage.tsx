import StatusBadge from '../../components/member/StatusBadge'
import LoanDetail from '../../features/returns/components/LoanDetail'
import { getReturnExample } from '../../features/borrowing/tracking'
import RejectedRequestTicket from '../../features/borrowing/components/RejectedRequestTicket'
import MemberOriginLink from '../../components/member/MemberOriginLink'
import MemberFlowHeading from '../../components/common/MemberFlowHeading'
import { Link, Navigate, useLocation, useParams, useSearchParams } from 'react-router-dom'
import RequestCancelDialog from '../../features/borrowing/components/RequestCancelDialog'
import PendingRequestFlow from '../../features/borrowing/components/PendingRequestFlow'
import CancellationReceipt from '../../features/borrowing/components/CancellationReceipt'
import ReducedRequestReceipt from '../../features/borrowing/components/ReducedRequestReceipt'
import BookingSchedule from '../../features/borrowing/components/BookingSchedule'
import PickupEquipmentCard from '../../features/borrowing/components/PickupEquipmentCard'
import RequestCard, { RequestLocation } from '../../features/borrowing/components/RequestCard'
import pendingClock from '../../assets/member/transactions/request-pending-clock.svg'
import PartialApproval from '../../features/borrowing/components/PartialApproval'
import RequestActions from '../../features/borrowing/components/RequestActions'
import { borrowingCaseQuery, readBorrowingCase } from '../../features/borrowing/booking-policy'
import { readSubmissions } from '../../features/borrowing/submission'
import {
  canChangeRequest,
  approvedQuantity,
  formatRequestPeriod,
  getActivities,
  getRequestExample,
  getRequestLocation,
  partialChoiceDeadline,
} from '../../features/borrowing/tracking'
import type { TrackedRequest } from '../../features/borrowing/tracking'
import { getNoShowCase } from '../../features/reliability-score/review-outcomes'
import { getEquipment } from '../../features/equipment/catalog'
import { cancellationHistoryFilter } from '../../features/returns/return-history'

function hasSharedSchedule(request?: TrackedRequest) {
  const first = request?.items[0]
  return request?.items.every(
    (item) => item.day === first?.day && item.start === first.start && item.end === first.end,
  )
}

export default function BorrowDetailPage({ cancel = false }: { cancel?: boolean }) {
  const { state, search } = useLocation()
  const { requestId } = useParams()
  const [params] = useSearchParams()
  const scenario = params.get('case')
  const submissionId = params.get('submission')
  const submission = submissionId
    ? readSubmissions().find(
        (entry) =>
          entry.id === submissionId && entry.requests.some((entry) => entry.id === requestId),
      )
    : undefined
  const reapplicationOf = submission?.items.find((item) => item.reapplicationOf)?.reapplicationOf
  const cancelDemo =
    scenario === 'cancel-retry' || scenario === 'cancel-review' ? scenario : undefined
  const example = getRequestExample(requestId, scenario)
  const activity =
    example ??
    getReturnExample(requestId) ??
    getActivities(true).find((entry) => entry.requests.some((request) => request.id === requestId))
  const tracked = activity?.requests.find((entry) => entry.id === requestId)
  const noShow = requestId === 'TX-PH-003' ? getNoShowCase(scenario) : undefined
  const request = noShow && tracked ? { ...tracked, status: 'ยกเลิกแล้ว' as const } : tracked
  const waiting = request?.status === 'รออนุมัติ'
  const partialApproval = request?.status === 'อนุมัติบางส่วน'
  const activityBack =
    activity && state?.fromActivity === activity.id
      ? `/member/activities/${activity.id}`
      : undefined
  const groupedSubmission = submission && !reapplicationOf && request && request.items.length > 1
  const samePeriod = hasSharedSchedule(request)
  const historyBack =
    typeof state?.historySearch === 'string' ? `/member/history${state.historySearch}` : undefined
  const pendingBack = '/member/history?status=' + encodeURIComponent('รออนุมัติ')
  const backTo =
    activityBack ??
    historyBack ??
    (submission
      ? `/member/borrow/success${borrowingCaseQuery(readBorrowingCase(scenario), { activity: submission.id })}`
      : waiting
        ? pendingBack
        : '/member/borrowings')
  const backLabel = activityBack
    ? 'กลับไปคำขอในกิจกรรม'
    : submission
      ? 'กลับไปหน้าผลการส่งคำขอ'
      : 'กลับไปรายการของฉัน'
  const first = request?.items[0]
  const purpose = request?.purpose ?? activity?.reason
  const canChange = !example && request && canChangeRequest(request)

  if (requestId === 'TX-HK-002' && !cancel)
    return <Navigate to="/member/borrowings/TX-HK-002/return" replace state={state} />

  if (!noShow && !example && activity && request && first && !cancelDemo) {
    const cancelledAt =
      request.cancellation?.state === 'settled' ? request.cancellation.pendingCancelledAt : undefined
    if (
      cancelledAt !== undefined ||
      (waiting && approvedQuantity(request) === 0 && (!cancel || params.get('sheet') === '1'))
    ) {
      return (
        <PendingRequestFlow
          key={request.id}
          request={request}
          activityTitle={activity.title}
          backTo={activityBack || historyBack || submission ? backTo : pendingBack}
          canChange={Boolean(canChange)}
          showSheet={cancel && Boolean(canChange)}
          cancelledAt={cancelledAt}
        />
      )
    }
  }

  if (!noShow && !example && !cancelDemo && activity && request?.status === 'อนุมัติบางส่วน') {
    const deadline = partialChoiceDeadline(request)
    return deadline === undefined ? (
      <Navigate to={`/member/borrowings/${request.id}/pickup?step=arrival`} replace state={state} />
    ) : (
      <PartialApproval
        request={request}
        activityTitle={activity.title}
        backTo={backTo}
        deadline={deadline}
        sheet={cancel ? 'cancel' : undefined}
      />
    )
  }

  if (!noShow && activity && request?.cancellation?.state === 'settled') {
    return (
      <CancellationReceipt
        request={request}
        cancellation={request.cancellation}
        activity={activity}
        backTo={backTo}
        backLabel={backLabel}
      />
    )
  }
  if (!noShow && activity && request &&
      (request.pickup || request.status === 'คืนบางส่วน' || request.status === 'คืนแล้ว')) {
    return <LoanDetail key={request.id} request={request} title={activity.title}
      backTo={state?.fromHome ? '/member' : activityBack ?? '/member/borrowings'}
      cancel={cancel} cancelDemo={cancelDemo} />
  }
  if (
    !noShow &&
    activity &&
    request?.reduction &&
    (request.status === 'อนุมัติบางส่วน' || request.status === 'รอรับอุปกรณ์')
  ) {
    return (
      <ReducedRequestReceipt
        request={request}
        reduction={request.reduction}
        activityTitle={activity.title}
        cancel={cancel}
        cancelDemo={cancelDemo}
      />
    )
  }
  const readyToCollect =
    request?.status === 'รอรับอุปกรณ์' && !request.pickupIssue && approvedQuantity(request) === 1
  const pendingSingle = request?.id === 'TX-MU-001' && waiting && !submission
  const rejected = request?.status === 'ถูกปฏิเสธ'
  if (activity && request && first && rejected) {
    return (
      <RejectedRequestTicket
        request={{ ...request, purpose }}
        activityTitle={activity.title}
        backTo={activityBack ?? historyBack ?? '/member/history?status=' + encodeURIComponent('ปฏิเสธ')}
        backLabel="กลับไปรายการของฉัน"
        scenario={readBorrowingCase(scenario)}
      />
    )
  }
  if (
    activity &&
    request &&
    first &&
    request.items.length === 1 &&
    (readyToCollect || pendingSingle)
  ) {
    const base = `/member/borrowings/${request.id}`
    const variant = readyToCollect ? 'ready' : 'pending'
    const itemCards = request.items.map((item) => (
      <PickupEquipmentCard
        key={item.equipmentId}
        equipmentId={item.equipmentId}
        equipmentCode={`#${item.equipmentId}`}
        requested={item.quantity}
        approved={readyToCollect ? 1 : 0}
        summary={`จำนวนที่ขอ ${item.quantity} ชิ้น${pendingSingle ? '' : `\nอนุมัติ ${readyToCollect ? 1 : 0} ชิ้น`}`}
        badgeLabel={readyToCollect ? 'อนุมัติแล้ว' : request.status}
      />
    ))
    return (
      <>
        <MemberFlowHeading
          title="รายละเอียดคำขอยืม"
          subtitle={pendingSingle ? undefined : activity.id}
          backTo={
            activityBack ??
            `/member/activities/${activity.id}?tab=${readyToCollect ? 'approved' : 'pending'}`
          }
          backLabel="กลับกิจกรรม"
        />
        <div
          className={`member-booking-content member-pickup-content member-active-pickup member-partial-approval-detail member-single-request-detail member-${variant}-detail`}
        >
          <RequestCard
            request={request}
            statusLabel={readyToCollect ? 'พร้อมรับอุปกรณ์' : undefined}
            overview={{
              activityTitle: activity.title,
              summary: readyToCollect ? '1 รายการ · 1 ชิ้น' : `${first.quantity} ชิ้น`,
              static: true,
            }}
          />
          <h2 className="member-partial-approval-heading">อุปกรณ์ที่ขอยืม</h2>
          <Link
            className="member-partial-approval-item-link"
            to={`/member/equipment/${first.equipmentId}`}
          >
            {itemCards}
          </Link>
          {readyToCollect && (
            <section className="member-booking-panel member-pickup-reminder">
              <h2>รับอุปกรณ์ด้วยตนเอง</h2>
              <p>
                รับเองที่จุดรับ{request.club}
                <br />
                ตรวจของและถ่ายภาพก่อนยืนยันรับ
              </p>
            </section>
          )}
          <BookingSchedule
            pickupLocation={request.location}
            items={request.items}
            returnDay={request.returnDay}
            pickupUntil={request.pickupUntil}
          />
          {pendingSingle && request.purpose && (
            <section className="member-booking-panel member-pickup-reminder">
              <h2>วัตถุประสงค์</h2>
              <p>{request.purpose}</p>
            </section>
          )}
          {readyToCollect ? (
            <>
              <div className="member-flow-actions member-active-pickup-primary">
                <Link to={`${base}/pickup?mode=issue`}>แจ้งปัญหา</Link>
                <Link className="member-flow-primary" to={`${base}/pickup`}>
                  รับอุปกรณ์
                </Link>
              </div>
              <RequestActions request={request} />
            </>
          ) : (
            !example && <RequestActions request={request} />
          )}
          {cancel && canChange && (
            <RequestCancelDialog key={request.id} request={request} demoCase={cancelDemo} />
          )}
        </div>
      </>
    )
  }

  return (
    <>
      <MemberFlowHeading title="รายละเอียดคำขอยืม" backTo={backTo} backLabel={backLabel} />
      <div
        data-grouped-submission={Boolean(groupedSubmission)}
        className={`member-booking-content${waiting && submission ? ' member-submitted-detail' : ''}${partialApproval ? ' member-pickup-content member-active-pickup member-partial-approval-detail' : ''}`}
      >
        {activity && request ? (
          <>
            {partialApproval ? (
              <RequestCard
                request={request}
                overview={{
                  activityTitle: activity.title,
                  summary: `ขอ ${request.items.reduce((sum, item) => sum + item.quantity, 0)} ชิ้น · อนุมัติ ${approvedQuantity(request)} ชิ้น`,
                  static: true,
                }}
              />
            ) : (
              <section className="member-booking-panel">
                <p>{groupedSubmission ? `คำขอใน ${activity.id}` : 'เลขคำขอยืม'}</p>
                <h2 className="member-request-id">{request.id}</h2>
                <div className="member-submitted-status">
                  {waiting && submission && <img src={pendingClock} alt="" />}
                  <StatusBadge label={request.status} />
                </div>
                {waiting && (
                  <p>
                    {groupedSubmission
                      ? `รอ Staff ของ${request.club}ตรวจคำขอ`
                      : 'คำขออยู่ระหว่างการพิจารณาของชมรม'}
                  </p>
                )}
                {!noShow && !request.reduction && request.detail && <p>{request.detail}</p>}
              </section>
            )}
            {partialApproval ? (
              <>
                <h2 className="member-partial-approval-heading">รายการอุปกรณ์ · ขอ / อนุมัติ</h2>
                {request.items.map((item) => {
                  const approved = request.approved?.[item.equipmentId] ?? 0
                  const card = (
                    <PickupEquipmentCard
                      equipmentId={item.equipmentId}
                      equipmentCode={`#${item.equipmentId}`}
                      requested={item.quantity}
                      approved={approved}
                      badgeLabel={
                        approved === item.quantity
                          ? 'ครบจำนวน'
                          : `อนุมัติ ${approved}/${item.quantity}`
                      }
                      summary={`จำนวนที่ขอ ${item.quantity} ชิ้น\nอนุมัติ ${approved} ชิ้น`}
                    />
                  )
                  return (
                    <div className="member-partial-approval-item" key={item.equipmentId}>
                      {item.equipmentId === 'EQ-CAM-442' ? (
                        <Link
                          className="member-partial-approval-item-link"
                          to={`/member/equipment/${item.equipmentId}`}
                        >
                          {card}
                        </Link>
                      ) : (
                        card
                      )}
                    </div>
                  )
                })}
                {request.approvalNote && (
                  <section className="member-booking-panel member-pickup-reminder">
                    <h2>หมายเหตุจากชมรม</h2>
                    <p>{request.approvalNote}</p>
                  </section>
                )}
                <BookingSchedule
                  pickupLocation={request.location}
                  items={request.items}
                  returnDay={request.returnDay}
                />
              </>
            ) : (
              <section className="member-booking-panel">
                <h2>{request.club}</h2>
                {request.items.map((item) => (
                  <div key={item.equipmentId} className="member-booking-facts">
                    <div className="member-detail-name">
                      <strong>{getEquipment(item.equipmentId)?.name}</strong>
                      <b>
                        ×
                        {request.pickup
                          ? (request.pickup.quantities[item.equipmentId] ?? 0)
                          : (request.approved?.[item.equipmentId] ?? item.quantity)}
                      </b>
                    </div>
                    {request.approved && !noShow && !request.pickup && (
                      <p>
                        ขอ {item.quantity} · อนุมัติ {request.approved[item.equipmentId] ?? 0} · สำรอง{' '}
                        {request.status === 'ยกเลิกแล้ว'
                          ? 0
                          : (request.approved[item.equipmentId] ?? 0)}{' '}
                        ชิ้น
                      </p>
                    )}
                    {(!submission || !samePeriod) && (
                      <p>
                        {item.day}/11/26 · {item.start} น. → {request.returnDay ?? item.day}/11/26 ·{' '}
                        {item.end} น.
                      </p>
                    )}
                  </div>
                ))}
                {submission && (
                  <>
                    <div className="member-booking-facts member-submitted-quantity">
                      <p>จำนวนทั้งหมด</p>
                      <strong>
                        {request.items.reduce((count, item) => count + item.quantity, 0)} ชิ้น
                      </strong>
                    </div>
                    {first && samePeriod && (
                      <div className="member-booking-facts">
                        <p>วันและเวลาที่ยืม</p>
                        <strong>
                          {first.day}/11/26 · {first.start}
                          {request.returnDay && request.returnDay !== first.day
                            ? ` ถึง ${request.returnDay}/11/26 · `
                            : '–'}
                          {first.end} น.
                        </strong>
                      </div>
                    )}
                  </>
                )}
                <RequestLocation location={getRequestLocation(request)} />
                <div className="member-booking-facts">
                  <p>ชื่อกิจกรรม</p>
                  <strong>{activity.title}</strong>
                </div>
                {purpose && (
                  <div className="member-booking-facts">
                    <p>วัตถุประสงค์</p>
                    <strong>{purpose}</strong>
                  </div>
                )}
              </section>
            )}
            {!noShow && first && request.proposedPeriod && request.status === 'รอพิจารณาการแก้ไข' && (
              <section className="member-booking-panel">
                <h2>วันเวลาที่เปลี่ยน · รอพิจารณาใหม่</h2>
                <p>
                  เดิม:{' '}
                  {formatRequestPeriod({ ...first, returnDay: request.returnDay ?? first.day })}
                </p>
                <p>ใหม่: {formatRequestPeriod(request.proposedPeriod)}</p>
                <p>สำรองเดิม {approvedQuantity(request)} ชิ้นคงอยู่</p>
                <p>ยังไม่สำรองช่วงใหม่ซ้ำจนกว่าชมรมยืนยัน</p>
              </section>
            )}
            {!noShow && request.reduction && request.status !== 'ยกเลิกแล้ว' && (
              <section className="member-booking-panel">
                <h2>ลดจำนวนสำเร็จ</h2>
                <p>
                  อนุมัติเดิม {request.reduction.previous} · จำนวนล่าสุด {request.reduction.remaining} ·
                  คืนยอดสำรอง {request.reduction.released} ชิ้น
                </p>
              </section>
            )}
            {noShow && (
              <section className="member-booking-panel">
                <h2>{noShow.title}</h2>
                <p>ครบ 24 ชม. และตรวจสอบแล้ว</p>
                <p>{noShow.detail}</p>
                <div className="member-flow-actions">
                  <MemberOriginLink
                    to={`/member/reliability-score/events/${noShow.event}?case=${noShow.scoreCase}`}
                  >
                    ดูรายละเอียดคะแนน
                  </MemberOriginLink>
                </div>
              </section>
            )}
            {!noShow && request.cancellation?.state === 'pending' && (
              <section className="member-booking-panel">
                <h2>ผลการยกเลิกและยอดสำรอง</h2>
                <p>อยู่ระหว่างรอชมรมตรวจสอบ ยอดสำรอง {approvedQuantity(request)} ชิ้นคงอยู่</p>
                <h2>เหตุผลในการยกเลิก</h2>
                <p>{request.cancellation.reason}</p>
              </section>
            )}
            {!noShow && request.cancellation && (
              <div className="member-flow-actions">
                <Link
                  to={`/member/history?filter=${encodeURIComponent(cancellationHistoryFilter)}`}
                >
                  {cancellationHistoryFilter}
                </Link>
              </div>
            )}
            {!example && <RequestActions request={request} />}
            {(request.status === 'อนุมัติบางส่วน' || request.status === 'รอรับอุปกรณ์') && (
              <div className="member-flow-actions">
                <Link
                  className="member-flow-primary"
                  to={`/member/borrowings/${request.id}/pickup?step=details`}
                >
                  ยืนยันการรับอุปกรณ์
                </Link>
              </div>
            )}
            {!noShow && request.pickupIssue && (
              <section className="member-booking-panel">
                <h2>แจ้งปัญหาแล้ว</h2>
                <p>{request.pickupIssue.reason}</p>
                <p>รับจริง 0 ชิ้น · คงยอดสำรอง {approvedQuantity(request)} ชิ้น</p>
                {request.pickupIssue.note && <p>{request.pickupIssue.note}</p>}
                <Link to={`/member/borrowings/${request.id}/pickup?mode=reported`}>
                  ดูรายงานที่ส่งแล้ว
                </Link>
              </section>
            )}
            {cancel && canChange && (
              <RequestCancelDialog key={request.id} request={request} demoCase={cancelDemo} />
            )}
            <div className="member-flow-actions">
              {reapplicationOf ? (
                <>
                  <Link to={`/member/borrowings/${reapplicationOf}`}>ดูคำขอเดิมที่ถูกปฏิเสธ</Link>
                  <Link to={`/member/activities/${activity.id}`}>ดูกิจกรรมและประวัติคำขอ</Link>
                </>
              ) : groupedSubmission ? (
                <Link
                  to={`/member/activities/${activity.id}`}
                  state={{ fromRequest: request.id, search }}
                >
                  ดูคำขอทั้งหมดในกิจกรรม
                </Link>
              ) : submission ? (
                <Link to={backTo}>{backLabel}</Link>
              ) : (
                <Link
                  to={`/member/activities/${activity.id}`}
                  state={{ fromRequest: request.id, search }}
                >
                  ดูรายละเอียดกิจกรรม
                </Link>
              )}
            </div>
          </>
        ) : (
          <p className="member-catalog-empty">ไม่พบคำขอยืม</p>
        )}
      </div>
    </>
  )
}
