import MemberOriginLink from '../../components/member/MemberOriginLink'
import { useRef, useState } from 'react'
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom'
import MemberFlowHeading from '../../components/common/MemberFlowHeading'
import {
  clubs,
  getClubApplicationDate,
  inventorsClubId,
  membershipStatus,
  setClubApplication,
} from '../../features/clubs/club-directory'
import { photographyClub, searchableEquipment } from '../../features/equipment/catalog'
import pendingIcon from '../../assets/member/account/clubs-pending.svg'
import cancelIcon from '../../assets/member/account/clubs-cancel.svg'
import infoIcon from '../../assets/member/account/clubs-info.svg'
import { borrowingCaseQuery, readBorrowingCase } from '../../features/borrowing/booking-policy'

const applicationDateFormat = new Intl.DateTimeFormat('th-TH-u-ca-gregory', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'Asia/Bangkok',
})

export default function ClubDetailPage() {
  const { clubId } = useParams()
  const club = clubs.find((entry) => entry.id === clubId)
  const { search } = useLocation()
  return club ? (
    <ClubEquipment key={club.id} club={club} />
  ) : (
    <MemberFlowHeading
      title="ไม่พบชมรม"
      backTo={`/member/clubs${search}`}
      backLabel="กลับไปรายชื่อชมรม"
    />
  )
}

function ClubEquipment({ club }: { club: (typeof clubs)[number] }) {
  const [submittedAt, setSubmittedAt] = useState(() => getClubApplicationDate(club.id))
  const [error, setError] = useState('')
  const cancel = useRef<HTMLDialogElement>(null)
  const status = membershipStatus(club)
  const policy = useRef<HTMLDialogElement>(null)
  const { search } = useLocation()
  const [params] = useSearchParams()
  const caseQuery = borrowingCaseQuery(readBorrowingCase(params.get('case')))
  const items = searchableEquipment.filter((entry) => (entry.club ?? photographyClub) === club.name)

  function updateApplication(next: boolean) {
    try {
      setSubmittedAt(setClubApplication(club.id, next))
      setError('')
    } catch {
      setError('บันทึกคำขอไม่ได้ กรุณาลองอีกครั้ง')
    }
  }

  return (
    <>
      <MemberFlowHeading
        title={club.name}
        backTo={`/member/clubs${search}`}
        backLabel="กลับไปรายชื่อชมรม"
      />
      <div
        className={
          submittedAt ? 'member-booking-content member-club-application' : 'member-booking-content'
        }
      >
        {submittedAt ? (
          <>
            <dialog ref={cancel} className="member-request-dialog" aria-label="ยืนยันการยกเลิก">
              <h2>ยกเลิกคำขอเข้าร่วม{club.name}?</h2>
              <p>คุณสามารถสมัครใหม่ได้ภายหลัง</p>
              <form method="dialog" className="member-flow-actions">
                <button>กลับ</button>
                <button onClick={() => updateApplication(false)}>ยืนยันการยกเลิก</button>
              </form>
            </dialog>
            <section className="member-club-pending">
              <span>
                <img src={pendingIcon} alt="" />
              </span>
              <h2>คำขอกำลังรอการอนุมัติ</h2>
              <p>
                คำขอเข้าร่วม{club.name}ของคุณกำลังอยู่ระหว่างการพิจารณาโดยผู้ดูแลชมรม
                <br />
                เราจะแจ้งให้คุณทราบเมื่อมีการตัดสินใจแล้ว
              </p>
            </section>
            <section className="member-booking-panel">
              <h2>รายละเอียดคำขอ</h2>
              <p>
                {club.id}-{submittedAt.getTime()}
              </p>
              <dl className="member-receipt-facts">
                <div>
                  <dt>ชมรม</dt>
                  <dd>{club.name}</dd>
                </div>
                <div>
                  <dt>วันที่ส่งคำขอ</dt>
                  <dd>
                    <time dateTime={submittedAt.toISOString()}>
                      {applicationDateFormat.format(submittedAt)}
                    </time>
                  </dd>
                </div>
              </dl>
            </section>
            <div className="member-flow-actions member-stacked-actions">
              <Link className="member-flow-primary" to={`/member${caseQuery}`}>
                กลับสู่หน้าแรก
              </Link>
              <button className="member-danger-button" onClick={() => cancel.current?.showModal()}>
                <img src={cancelIcon} alt="" /> ยกเลิกคำขอ
              </button>
            </div>
          </>
        ) : (
          <>
            <p role="status">
              {club.name} · {status}
            </p>
            {club.id !== inventorsClubId && (status === 'Guest' || status === 'ถูกปฏิเสธ') && (
              <div className="member-flow-actions">
                <button className="member-flow-primary" onClick={() => updateApplication(true)}>
                  สมัครเข้าร่วมชมรม
                </button>
              </div>
            )}
            {club.id === inventorsClubId && status !== 'สมาชิก' && (
              <section className="member-booking-panel">
                <h2>เฉพาะสมาชิกชมรม</h2>
                <p>เข้าร่วมชมรมเพื่อยืมอุปกรณ์</p>
                <div className="member-flow-actions">
                  <button
                    className="member-flow-primary"
                    aria-haspopup="dialog"
                    onClick={() => policy.current?.showModal()}
                  >
                    สมัครเข้าชมรมเลย
                  </button>
                </div>
                <dialog
                  className="member-club-policy"
                  ref={policy}
                  aria-labelledby="member-club-policy-title"
                  aria-describedby="member-club-policy-intro"
                  onClose={() => setError('')}
                >
                  <span className="member-sheet-grip" aria-hidden="true" />
                  <span className="member-club-policy-icon">
                    <img src={infoIcon} alt="" />
                  </span>
                  <div className="member-club-policy-heading">
                    <h2 id="member-club-policy-title">ข้อมูลการใช้งานสำหรับผู้ใช้ทั่วไป</h2>
                    <p id="member-club-policy-intro">
                      โปรดอ่านเงื่อนไขการใช้งานสำหรับผู้ใช้ที่ยังไม่ได้เป็นสมาชิกของ{club.name}
                    </p>
                  </div>
                  <ol className="member-club-policy-rules">
                    <li>
                      <strong>สิทธิ์การยืมสำหรับสมาชิกชมรม</strong>
                      <p>การยืมอุปกรณ์ในระบบนี้สงวนสิทธิ์สำหรับสมาชิก{club.name}เท่านั้น</p>
                    </li>
                  </ol>
                  {error && <p role="alert">{error}</p>}
                  <div className="member-flow-actions member-stacked-actions">
                    <button className="member-flow-primary" onClick={() => updateApplication(true)}>
                      สมัครเข้าร่วมชมรม
                    </button>
                    <button onClick={() => policy.current?.close()}>กลับ</button>
                  </div>
                </dialog>
              </section>
            )}
            <h2>รายการอุปกรณ์</h2>
            {items.map((item) => (
              <MemberOriginLink
                key={item.id}
                className="member-booking-panel"
                to={`/member/equipment/${item.id}${caseQuery}`}
              >
                <div className="member-booking-item">
                  <img src={item.image} alt="" />
                  <div>
                    <h3>{item.name}</h3>
                    <p>#{item.id}</p>
                    <p>
                      {item.available}/{item.total} ชิ้น
                    </p>
                  </div>
                </div>
              </MemberOriginLink>
            ))}
            {!items.length && <p className="member-catalog-empty">ยังไม่มีรายการอุปกรณ์</p>}
          </>
        )}
        {error && <p role="alert">{error}</p>}
      </div>
    </>
  )
}
