import { signOut } from '../../features/auth/session'
import { activationRequests, clubs, membershipStatus } from '../../features/clubs/club-directory'
import { useRef } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import avatar from '../../assets/member/profile/1.png'
import newMemberAvatar from '../../assets/member/profile/new-member.jpg'
import bell from '../../assets/member/profile/Container1.svg'
import logout from '../../assets/member/profile/Button.svg'
import verified from '../../assets/member/profile/Container2.svg'
import location from '../../assets/member/profile/Container3.svg'
import medal from '../../assets/member/profile/Container4.svg'
import users from '../../assets/member/profile/Container5.svg'
import star from '../../assets/member/profile/Container6.svg'
import person from '../../assets/member/profile/Container7.svg'
import chevron from '../../assets/member/profile/Container8.svg'
import stats from '../../assets/member/profile/Container9.svg'
import settings from '../../assets/member/profile/Container10.svg'
import back from '../../assets/member/profile/Container.svg'
import { getScoreCase, scoreCaseQuery } from '../../features/reliability-score/score-data'

export default function ProfilePage() {
  const [params] = useSearchParams()
  const scenario = params.get('case')
  const newMember = scenario === 'new'
  const scoreQuery = scoreCaseQuery(scenario)
  const personalInfo = useRef<HTMLDialogElement>(null)
  const name = newMember ? 'Nattawut Wattanakul' : 'สมชาย ใจดี'
  const studentId = newMember ? '660610128' : '660610999'

  return (
    <>
      <header className="member-profile-header">
        <Link to={`/member${scoreQuery}`} aria-label="กลับหน้าแรก"><img src={back} alt="" /></Link>
        <h1>โปรไฟล์ผู้ใช้</h1>
        <div>
          <Link className="member-quick-link" to="/member/notifications" aria-label="การแจ้งเตือน"><img src={bell} alt="" /></Link>
          <Link className="member-quick-link" to="/member/login" onClick={signOut} replace aria-label="ออกจากบัญชีตัวอย่าง"><img src={logout} alt="" /></Link>
        </div>
      </header>
      <section className="member-profile">
        <div className="member-profile-avatar">
          <span className="member-profile-photo"><img src={newMember ? newMemberAvatar : avatar} alt="" /></span>
          <span className="member-profile-verified"><img src={verified} alt="" /></span>
        </div>
        <h2>{name}</h2><p>รหัสนักศึกษา: {studentId}</p>
        <p className="member-profile-faculty"><img src={location} alt="" />คณะวิศวกรรมศาสตร์</p>
        <div className="member-profile-stats">
          <Link to={`/member/history${scoreQuery}`}><strong><img src={medal} alt="" />{newMember ? 0 : 12} ครั้ง</strong><small>การยืมสำเร็จ</small></Link>
          <Link to={`/member/borrowings${scoreQuery}`}><strong><img src={users} alt="" />{newMember ? 0 : 48} รายการ</strong><small>รายการยืมทั้งหมด</small></Link>
          <Link to={`/member/reliability-score${scoreQuery}`}><strong><img src={star} alt="" />{getScoreCase(scenario).score.toFixed(1)} คะแนน</strong><small>ความน่าเชื่อถือ</small></Link>
        </div>
        <h3>บัญชีผู้ใช้งาน</h3>
        <div className="member-profile-menu">
          <button type="button" onClick={() => personalInfo.current?.showModal()}><span><img src={person} alt="" /></span><span><strong>ข้อมูลส่วนตัว</strong><small>รายละเอียดบัญชีผู้ใช้</small></span><img src={chevron} alt="" /></button>
          <Link to={`/member/history${scoreQuery}`}><span><img src={stats} alt="" /></span><span><strong>สถิติการยืมอุปกรณ์</strong><small>ดูประวัติการยืมของคุณ</small></span><img src={chevron} alt="" /></Link>
          <Link to={`/member/clubs?mine=1${scoreQuery.replace('?', '&')}`}><span><img src={stats} alt="" /></span><span><strong>สถานะสมาชิกชมรม</strong><small>ข้อมูลการเป็นสมาชิก</small></span><img src={chevron} alt="" /></Link>
        </div>
        <h3>บทบาทในชมรม</h3>
        <div className="member-profile-menu">
          {clubs.filter(club => club.equipment || membershipStatus(club) === 'สมาชิก').map(club =>
            <Link key={club.id} to={`/member/clubs/${club.id}`}><span><img src={users} alt="" /></span><span><strong>{club.name}</strong><small>{membershipStatus(club)}</small></span><img src={chevron} alt="" /></Link>)}
          {activationRequests().map(entry => <Link key={entry.key} to="/member/login"><span><img src={users} alt="" /></span><span><strong>{entry.name}</strong><small>{entry.approved ? 'Group Admin' : 'รอเปิดใช้'}</small></span><img src={chevron} alt="" /></Link>)}
        </div>
        <h3>การตั้งค่า</h3>
        <div className="member-profile-menu">
          <Link to="/member/login"><span><img src={person} alt="" /></span><span><strong>สลับบทบาท / ชมรม</strong><small>บัญชีทดสอบ</small></span><img src={chevron} alt="" /></Link>
          <Link to="/member/notifications"><span><img src={settings} alt="" /></span><span><strong>ตั้งค่าระบบ</strong><small>การแจ้งเตือนและการใช้งาน</small></span><img src={chevron} alt="" /></Link>
        </div>
      </section>
      <dialog ref={personalInfo} className="member-request-dialog" aria-labelledby="profile-details-heading">
        <h2 id="profile-details-heading">ข้อมูลส่วนตัว</h2>
        <dl className="member-receipt-facts"><div><dt>ชื่อ</dt><dd>{name}</dd></div><div><dt>รหัสนักศึกษา</dt><dd>{studentId}</dd></div><div><dt>คณะ</dt><dd>วิศวกรรมศาสตร์</dd></div></dl>
        <form method="dialog" className="member-flow-actions"><button>ปิด</button></form>
      </dialog>
    </>
  )
}
