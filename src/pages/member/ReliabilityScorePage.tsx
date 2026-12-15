import { Link, useParams, useSearchParams } from 'react-router-dom'
import MemberFlowHeading from '../../components/common/MemberFlowHeading'
import { getScoreCase, isScoreRestricted, scoreCaseQuery } from '../../features/reliability-score/score-data'
import { cancellationHistoryFilter, returnHistory } from '../../features/returns/return-history'
import info from '../../assets/member/account/score-info.svg'
import starPart from '../../assets/member/account/score-star-part.svg'
import starEmpty from '../../assets/member/account/score-star-empty.svg'
import star from '../../assets/member/account/score-star.svg'
import emptyIcon from '../../assets/member/account/score-empty.svg'
import allowed from '../../assets/member/account/score-allowed.svg'
import newMemberAllowed from '../../assets/member/account/score-new-allowed.svg'
import blockedIcon from '../../assets/member/account/score-blocked.svg'
import watchIcon from '../../assets/member/account/score-watch.svg'
import chevron from '../../assets/member/account/chevron.svg'
import book from '../../assets/member/account/score-book.svg'

const scorePath = '/member/reliability-score'
const subtitle = 'Reliability Score'

export default function ReliabilityScorePage({ rules = false }: { rules?: boolean }) {
  const [params] = useSearchParams()
  const { eventId } = useParams()
  const scenario = params.get('case')
  const newMember = scenario === 'new'
  const model = getScoreCase(scenario)
  const query = scoreCaseQuery(scenario)
  const scoreHome = scorePath + query
  const rulesPath = `${scorePath}/rules${query}`
  const event = model.events.find((entry) => entry.id === eventId)
  const blocked = isScoreRestricted(model)
  const watch = model.score >= 2 && model.score < 3
  const lateReturn = event?.id === 'late-return' ? returnHistory.find((record) => record.requestId === event.reference) : undefined
  const issueOutcome = event?.id === 'no-damage-deduction' ? 'no-liability'
    : event?.id === 'severe-damage' ? scenario === 'compensation-verified' ? 'compensation-verified' : 'confirmed-severe' : undefined

  if (rules) {
    return <>
      <MemberFlowHeading title="กติกาการคิดคะแนน" subtitle={subtitle} backTo={scoreHome} backLabel="กลับหน้าคะแนน" />
      <div className="member-booking-content member-score">
        <section className="member-booking-panel"><h2>กติกาการคิดคะแนน</h2><p>เริ่ม 5.0 คะแนน · ช่วงคะแนน 0.0–5.0</p><p>3.0–5.0 ปกติ · 2.0–2.9 เฝ้าระวัง<br />0.0–1.9 จำกัดสิทธิ์ยืมใหม่</p></section>
        <section className="member-booking-panel">
          <h2>คืนล่าช้า</h2>
          <dl className="member-receipt-facts">
            <div><dt>ไม่เกิน 15 นาที</dt><dd>0</dd></div>
            <div><dt>เกิน 15 นาที–1 ชม.</dt><dd>−0.1</dd></div>
            <div><dt>เกิน 1–24 ชม.</dt><dd>−0.2</dd></div>
            <div><dt>เกิน 24–72 ชม.</dt><dd>−0.5</dd></div>
            <div><dt>เกิน 72 ชม.</dt><dd>−1.0</dd></div>
          </dl>
          <small>หักครั้งเดียวต่อรายการยืมเมื่อปิดการคืน</small>
        </section>
        <section className="member-booking-panel"><h2>เหตุการณ์อื่น</h2>
          <p>No-show ครั้งแรกเตือน / ซ้ำใน 90 วัน −0.2<br />ชำรุดเล็กน้อย −0.2 / รุนแรง −0.5<br />สูญหาย −1.0 เมื่อยืนยันความรับผิด<br />คืนครบตรงเวลาและปกติ +0.1 ต่อกิจกรรม<br />ครบ 30 วันไม่มีผิดใหม่และภาระค้าง +0.2</p>
        </section>
        <section className="member-booking-panel"><h2>ข้อจำกัดสิทธิ์</h2><p>คะแนนต่ำกว่า 2.0, ค้างคืนเกิน 24 ชม., ภาระชำรุดรุนแรงหรือสูญหายที่ยืนยันแล้ว หรือคำสั่งระงับของ Super Admin ต้องปลดข้อจำกัดครบทุกข้อก่อนยืมใหม่</p></section>
        <div className="member-flow-actions member-score-back"><Link to={scoreHome}>กลับหน้าคะแนน</Link></div>
      </div>
    </>
  }

  if (eventId) {
    const warning = event?.pickupWarning
    return <>
      <MemberFlowHeading title="รายละเอียดคะแนน" subtitle={subtitle} backTo={scoreHome} backLabel="กลับหน้าคะแนน" />
      <div className="member-booking-content member-score" data-first-warning={Boolean(warning)}>
        {event ? <>
          <div className="member-detail-name member-score-event-heading">
            <h2>{event.impact === 'เตือน' ? 'รายละเอียดเหตุการณ์' : 'รายละเอียดการเปลี่ยนแปลงคะแนน'}</h2>
            <span data-negative={event.impact.startsWith('−')}>{event.impact.startsWith('−') ? 'หักคะแนน' : warning ? 'ตักเตือน' : event.impact === 'เตือน' ? 'เตือน' : 'บันทึกแล้ว'}</span>
          </div>
          <section className="member-booking-panel">
            <h2>{event.title}</h2><strong className="member-score-impact" data-sign={event.impact[0]}>{event.impact === 'เตือน' ? '0.0 คะแนน' : `${event.impact} คะแนน`}</strong>
            {event.beforeAfter && <p>{event.beforeAfter}</p>}{event.impact === 'เตือน' && <p>คะแนนไม่เปลี่ยน</p>}{warning ? <small>{event.reference} · {warning.club}</small> : <p>{event.reference} · {lateReturn?.club ?? (event.id === 'no-show-warning' ? 'ชมรมดนตรี' : event.date)}</p>}
          </section>
          <section className="member-booking-panel">
            <h2>รายละเอียดเหตุการณ์</h2>
            {warning ? <>
              <p>กำหนดรับ: {warning.scheduled}</p><p>{warning.check}</p>
              <strong>{warning.released}</strong><p>{warning.rule}</p><small>บันทึกเหตุการณ์แล้ว</small>
            </> : <>
              {lateReturn ? <><p>กำหนดคืน: {lateReturn.due}</p><p>คืนชิ้นสุดท้าย: {lateReturn.returnedAt}</p></> : <p>เหตุการณ์: {event.date}</p>}
              <strong>{event.detail}</strong>
              {event.notes?.map((note) => <p key={note}>{note}</p>)}
              {lateReturn && <><p>เกิน 24 ชม. แต่ไม่เกิน 72 ชม. หัก 0.5 คะแนนต่อรายการยืม โดยใช้เวลาคืนของชิ้นที่ล่าช้าที่สุด</p>
                <small>ระบบคำนวณเมื่อปิดรายการคืน · {event.date}</small></>}
            </>}
          </section>
          <section className="member-booking-panel"><h2>ผลต่อสิทธิ์การยืม</h2>
            <span className="member-score-permission-badge" data-blocked={blocked}>{blocked ? 'ระงับสิทธิ์' : 'ใช้งานได้'}</span>
            <p>{blocked ? 'ไม่สามารถส่งคำขอยืมใหม่ได้'
            : event.impact === 'เตือน' ? 'เหตุการณ์นี้ไม่ทำให้ถูกระงับสิทธิ์'
              : lateReturn ? 'คืนครบแล้ว คะแนนอยู่ในระดับปกติ และไม่มีข้อจำกัดอื่นที่ยืนยันแล้ว' : 'ใช้งานได้'}</p></section>
          {warning && <div className="member-flow-actions member-stacked-actions">
            <Link className="member-flow-primary" to={`/member/borrowings/${event.reference}${query}`}>ดูคำขอ</Link>
            <Link to={scoreHome}>กลับหน้าคะแนน</Link>
          </div>}
          {event.id === 'no-show-repeat' && <div className="member-flow-actions">
            <Link to={`/member/borrowings/TX-PH-003${query}`}>ดูคำขอ</Link>
            <Link to={`/member/history?${new URLSearchParams({ case: scenario ?? '', filter: cancellationHistoryFilter })}`}>ดูประวัติการยกเลิก</Link>
          </div>}
          {lateReturn && <div className="member-flow-actions"><Link to={`/member/borrowings/${lateReturn.requestId}/return${query}`}>ดูรายละเอียดการยืม</Link></div>}
          {issueOutcome && <div className="member-flow-actions"><Link to={`/member/borrowings/${event.reference}/issue/status?case=${issueOutcome}`} state={{ scoreCase: scenario }}>ดูผลการตรวจสอบ</Link></div>}
        </> : <p className="member-catalog-empty">ไม่พบรายละเอียดคะแนน</p>}
        {!warning && <div className="member-flow-actions member-score-back"><Link to={scoreHome}>กลับหน้าคะแนน</Link></div>}
      </div>
    </>
  }

  return <>
    <MemberFlowHeading title="คะแนนความน่าเชื่อถือ" subtitle={subtitle} backTo={`/member/profile${query}`} backLabel="กลับโปรไฟล์" />
    <div className="member-booking-content member-score" data-new-member={newMember}>
      <section className="member-booking-panel member-score-summary">
        <div className="member-detail-name"><p>คะแนนปัจจุบัน</p><Link to={rulesPath} aria-label="ดูกติกาการคิดคะแนน"><img src={info} alt="" /></Link></div>
        <div className="member-score-label"><strong>{model.score.toFixed(1)}</strong><span> / 5.0</span></div>
        <div className="member-score-stars" aria-hidden="true">{Array.from({ length: 5 }, (_, index) => {
          const fill = Math.max(0, Math.min(1, model.score - index))
          return <span className="member-score-star" data-fill={fill === 0 ? 'empty' : fill === 1 ? 'full' : 'partial'} key={index}>{fill === 1 ? <img src={star} alt="" /> : <>
            <img src={starEmpty} alt="" />
            {!!fill && <span className="member-score-star-mask" style={{ width: 20 * fill }}><img src={starPart} alt="" /></span>}
          </>}</span>
        })}</div>
        <small className="member-score-level">{newMember ? 'คะแนนตั้งต้นสำหรับผู้ใช้ใหม่' : model.score === 5 ? 'คะแนนเต็ม 5.0' : model.score < 2 ? 'ระดับจำกัดสิทธิ์' : watch ? 'ระดับเฝ้าระวัง' : 'ระดับปกติ'}</small>
        <p className="member-score-permission" data-tone={blocked ? 'blocked' : watch ? 'watch' : 'allowed'}>
          <img src={newMember ? newMemberAllowed : blocked ? blockedIcon : watch ? watchIcon : allowed} alt="" />
          {newMember ? 'ไม่ถูกจำกัดสิทธิ์จากคะแนน' : blocked ? 'ไม่สามารถส่งคำขอยืมใหม่ได้' : watch ? 'ยังยืมได้ · อยู่ในระดับเฝ้าระวัง' : 'สามารถส่งคำขอยืมใหม่ได้'}
        </p>
      </section>
      {!!model.actions.length && <>
        <h2>{blocked ? 'รายการที่ต้องดำเนินการ' : 'รายการที่ต้องติดตาม'}</h2>
        {model.actions.map((action) => <Link className="member-booking-panel member-score-event" key={action.title}
          to={action.kind === 'rules' ? rulesPath : action.kind === 'overdue'
            ? `/member/borrowings/${action.requestId}/return?${new URLSearchParams({ state: 'overdue', case: scenario ?? '' })}` : action.to}
          state={{ scoreCase: scenario }}>
          <div><h3>{action.title}</h3><small>{action.reference}</small><p>{action.detail}</p><span>{action.action}</span></div>
          <strong data-sign={action.tone === 'blocked' ? '−' : 'ร'}>{action.tone === 'blocked' ? 'ระงับ' : 'รอตรวจ'}</strong><img src={chevron} alt="" />
        </Link>)}
      </>}
      <h2>{newMember ? 'ประวัติการเปลี่ยนแปลงคะแนน' : 'ประวัติคะแนนและเหตุการณ์'}</h2>
      {model.events.length ? model.events.map((entry) => (
        <Link className="member-booking-panel member-score-event" key={entry.id} to={`${scorePath}/events/${entry.id}${query}`}>
          <div><h3>{entry.title}</h3><small>{entry.reference} · {entry.date}</small><p>{entry.detail}</p></div>
          <strong data-sign={entry.impact[0]}>{entry.impact}</strong><img src={chevron} alt="" />
        </Link>
      )) : <section className="member-booking-panel member-score-empty">
        <img src={emptyIcon} alt="" />
        <h3>{newMember ? 'ยังไม่มีประวัติการปรับคะแนน' : scenario === 'combined' ? 'ยังไม่มีคะแนนหักจากภาระค้าง' : 'ยังไม่มีการปรับคะแนน'}</h3>
        <p>{newMember ? 'คุณได้รับคะแนนตั้งต้น 5.0 คะแนนเมื่อเริ่มใช้งาน' : 'ระบบจะคำนวณเมื่อปิดรายการคืน'}</p>
      </section>}
      <Link to={rulesPath} className="member-booking-panel member-score-rules"><img src={book} alt="" /><strong>กติกาการคิดคะแนน</strong><img src={chevron} alt="" /></Link>
    </div>
  </>
}
