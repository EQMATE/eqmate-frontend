import ReliabilityOverview from '../../features/reliability-score/ReliabilityOverview'
import { useMemberBack } from '../../utils/useMemberBack'
import MemberOriginLink from '../../components/member/MemberOriginLink'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import MemberFlowHeading from '../../components/common/MemberFlowHeading'
import {
  getScoreCase,
  isScoreRestricted,
  scoreCaseQuery,
} from '../../features/reliability-score/score-data'
import { cancellationHistoryFilter, returnHistory } from '../../features/returns/return-history'

const scorePath = '/member/reliability-score'
const subtitle = 'Reliability Score'

export default function ReliabilityScorePage({ rules = false }: { rules?: boolean }) {
  const [params] = useSearchParams()
  const { eventId } = useParams()
  const scenario = params.get('case')
  const model = getScoreCase(scenario)
  const query = scoreCaseQuery(scenario)
  const scoreHome = scorePath + query
  const back = useMemberBack(scoreHome, 'กลับหน้าคะแนน')
  const event = model.events.find((entry) => entry.id === eventId)
  const blocked = isScoreRestricted(model)
  const lateReturn =
    event?.id === 'late-return'
      ? returnHistory.find((record) => record.requestId === event.reference)
      : undefined
  const issueOutcome =
    event?.id === 'no-damage-deduction'
      ? 'no-liability'
      : event?.id === 'severe-damage'
        ? scenario === 'compensation-verified'
          ? 'compensation-verified'
          : 'confirmed-severe'
        : undefined

  if (rules) {
    return (
      <>
        <MemberFlowHeading
          title="กติกาการคิดคะแนน"
          subtitle={subtitle}
          backTo={scoreHome}
          backLabel="กลับหน้าคะแนน"
        />
        <div className="member-booking-content member-score">
          <section className="member-booking-panel">
            <h2>กติกาการคิดคะแนน</h2>
            <p>เริ่ม 5.0 คะแนน · ช่วงคะแนน 0.0–5.0</p>
            <p>
              3.0–5.0 ปกติ · 2.0–2.9 เฝ้าระวัง
              <br />
              0.0–1.9 จำกัดสิทธิ์ยืมใหม่
            </p>
          </section>
          <section className="member-booking-panel">
            <h2>คืนล่าช้า</h2>
            <dl className="member-receipt-facts">
              <div>
                <dt>ไม่เกิน 15 นาที</dt>
                <dd>0</dd>
              </div>
              <div>
                <dt>เกิน 15 นาที–1 ชม.</dt>
                <dd>−0.1</dd>
              </div>
              <div>
                <dt>เกิน 1–24 ชม.</dt>
                <dd>−0.2</dd>
              </div>
              <div>
                <dt>เกิน 24–72 ชม.</dt>
                <dd>−0.5</dd>
              </div>
              <div>
                <dt>เกิน 72 ชม.</dt>
                <dd>−1.0</dd>
              </div>
            </dl>
            <small>หักครั้งเดียวต่อรายการยืมเมื่อปิดการคืน</small>
          </section>
          <section className="member-booking-panel">
            <h2>เหตุการณ์อื่น</h2>
            <p>
              No-show ครั้งแรกเตือน / ซ้ำใน 90 วัน −0.2
              <br />
              ชำรุดเล็กน้อย −0.2 / รุนแรง −0.5
              <br />
              สูญหาย −1.0 เมื่อยืนยันความรับผิด
              <br />
              คืนครบตรงเวลาและปกติ +0.1 ต่อกิจกรรม
              <br />
              ครบ 30 วันไม่มีผิดใหม่และภาระค้าง +0.2
            </p>
          </section>
          <section className="member-booking-panel">
            <h2>ข้อจำกัดสิทธิ์</h2>
            <p>
              คะแนนต่ำกว่า 2.0, ค้างคืนเกิน 24 ชม., ภาระชำรุดรุนแรงหรือสูญหายที่ยืนยันแล้ว หรือคำสั่งระงับของ Super
              Admin ต้องปลดข้อจำกัดครบทุกข้อก่อนยืมใหม่
            </p>
          </section>
          <div className="member-flow-actions member-score-back">
            <Link {...back}>กลับหน้าคะแนน</Link>
          </div>
        </div>
      </>
    )
  }

  if (eventId) {
    const warning = event?.pickupWarning
    return (
      <>
        <MemberFlowHeading
          title="รายละเอียดคะแนน"
          subtitle={subtitle}
          backTo={scoreHome}
          backLabel="กลับหน้าคะแนน"
        />
        <div className="member-booking-content member-score" data-first-warning={Boolean(warning)}>
          {event ? (
            <>
              <div className="member-detail-name member-score-event-heading">
                <h2>
                  {event.pending || event.impact === 'เตือน'
                    ? 'รายละเอียดเหตุการณ์'
                    : 'รายละเอียดการเปลี่ยนแปลงคะแนน'}
                </h2>
                <span data-negative={event.impact.startsWith('−')}>
                  {event.impact.startsWith('−')
                    ? 'หักคะแนน'
                    : event.pending
                      ? 'รอผล'
                      : warning
                        ? 'ตักเตือน'
                        : event.impact === 'เตือน'
                          ? 'เตือน'
                          : 'บันทึกแล้ว'}
                </span>
              </div>
              <section className="member-booking-panel">
                <h2>{event.title}</h2>
                <strong className="member-score-impact" data-sign={event.impact[0]}>
                  {event.pending
                    ? 'รอผล'
                    : event.impact === 'เตือน'
                      ? '0.0 คะแนน'
                      : `${event.impact} คะแนน`}
                </strong>
                {event.beforeAfter && <p>{event.beforeAfter}</p>}
                {event.impact === 'เตือน' && <p>คะแนนไม่เปลี่ยน</p>}
                {warning ? (
                  <small>
                    {event.reference} · {warning.club}
                  </small>
                ) : (
                  <p>
                    {event.reference} ·{' '}
                    {lateReturn?.club ?? (event.id === 'no-show-warning' ? 'ชมรมดนตรี' : event.date)}
                  </p>
                )}
              </section>
              <section className="member-booking-panel">
                <h2>รายละเอียดเหตุการณ์</h2>
                {warning ? (
                  <>
                    <p>กำหนดรับ: {warning.scheduled}</p>
                    <p>{warning.check}</p>
                    <strong>{warning.released}</strong>
                    <p>{warning.rule}</p>
                    <small>บันทึกเหตุการณ์แล้ว</small>
                  </>
                ) : (
                  <>
                    {lateReturn ? (
                      <>
                        <p>กำหนดคืน: {lateReturn.due}</p>
                        <p>คืนชิ้นสุดท้าย: {lateReturn.returnedAt}</p>
                      </>
                    ) : (
                      <p>เหตุการณ์: {event.date}</p>
                    )}
                    <strong>{event.detail}</strong>
                    {event.tag && event.tag !== event.detail && <p>{event.tag}</p>}
                    {event.notes?.map((note) => (
                      <p key={note}>{note}</p>
                    ))}
                    {lateReturn && (
                      <>
                        <p>
                          เกิน 24 ชม. แต่ไม่เกิน 72 ชม. หัก 0.5 คะแนนต่อรายการยืม โดยใช้เวลาคืนของชิ้นที่ล่าช้าที่สุด
                        </p>
                        <small>ระบบคำนวณเมื่อปิดรายการคืน · {event.date}</small>
                      </>
                    )}
                  </>
                )}
              </section>
              <section className="member-booking-panel">
                <h2>ผลต่อสิทธิ์การยืม</h2>
                <span className="member-score-permission-badge" data-blocked={blocked}>
                  {blocked ? 'ระงับสิทธิ์' : 'ใช้งานได้'}
                </span>
                <p>
                  {blocked
                    ? 'ไม่สามารถส่งคำขอยืมใหม่ได้'
                    : event.impact === 'เตือน'
                      ? 'เหตุการณ์นี้ไม่ทำให้ถูกระงับสิทธิ์'
                      : lateReturn
                        ? 'คืนครบแล้ว คะแนนอยู่ในระดับปกติ และไม่มีข้อจำกัดอื่นที่ยืนยันแล้ว'
                        : 'ใช้งานได้'}
                </p>
              </section>
              {warning && (
                <div className="member-flow-actions member-stacked-actions">
                  <Link
                    className="member-flow-primary"
                    to={`/member/borrowings/${event.reference}${query}`}
                  >
                    ดูคำขอ
                  </Link>
                  <Link {...back}>กลับหน้าคะแนน</Link>
                </div>
              )}
              {event.id === 'no-show-repeat' && (
                <div className="member-flow-actions">
                  <Link to={`/member/borrowings/TX-PH-003${query}`}>ดูคำขอ</Link>
                  <Link
                    to={`/member/history?${new URLSearchParams({ case: scenario ?? '', filter: cancellationHistoryFilter })}`}
                  >
                    ดูประวัติการยกเลิก
                  </Link>
                </div>
              )}
              {lateReturn && (
                <div className="member-flow-actions">
                  <MemberOriginLink
                    to={`/member/borrowings/${lateReturn.requestId}/return${query}`}
                  >
                    ดูรายละเอียดการยืม
                  </MemberOriginLink>
                </div>
              )}
              {issueOutcome && (
                <div className="member-flow-actions">
                  <MemberOriginLink
                    to={`/member/borrowings/${event.reference}/issue/status?case=${issueOutcome}`}
                    state={{ scoreCase: scenario }}
                  >
                    ดูผลการตรวจสอบ
                  </MemberOriginLink>
                </div>
              )}
            </>
          ) : (
            <p className="member-catalog-empty">ไม่พบรายละเอียดคะแนน</p>
          )}
          {!warning && (
            <div className="member-flow-actions member-score-back">
              <Link {...back}>กลับหน้าคะแนน</Link>
            </div>
          )}
        </div>
      </>
    )
  }

  return <ReliabilityOverview model={model} scenario={scenario} scorePath={scorePath} />
}
