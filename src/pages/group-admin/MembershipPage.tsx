import { useState } from 'react'
import { Link } from 'react-router-dom'
import { currentClub } from '../../features/auth/session'
import {
  clubs,
  decideMembership,
  getClubApplicationDate,
  membershipStatus,
} from '../../features/clubs/club-directory'

export default function MembershipPage() {
  const club = clubs.find((entry) => entry.name === currentClub())
  const pending = club && getClubApplicationDate(club.id)
  const [message, setMessage] = useState('')
  const [rejectionReason, setRejectionReason] = useState('')
  function decide(approved: boolean) {
    if (!club) return
    try {
      decideMembership(club.id, approved ? 'approved' : 'rejected', rejectionReason)
      setMessage(approved ? 'อนุมัติสมาชิกแล้ว' : 'ปฏิเสธคำขอแล้ว')
    } catch {
      setMessage('บันทึกผลไม่ได้ กรุณาลองอีกครั้ง')
    }
  }
  return (
    <>
      <h1>คำขอเข้าร่วมชมรม</h1>
      <Link className="block py-2" to="/group-admin/notifications">
        การแจ้งเตือน
      </Link>
      <Link to="/group-admin/dashboard">เปิดหน้าบริหารชมรม · ข้อมูลทดสอบของ Group Admin</Link>
      {message && <p role="status">{message}</p>}
      {pending ? (
        <article>
          <h2>สมชาย ใจดี · 660610999</h2>
          <p>
            {club.id}-{pending.getTime()} · {pending.toLocaleDateString('th-TH')}
          </p>
          <label className="grid gap-1 text-sm">
            เหตุผลที่ไม่อนุมัติ
            <textarea
              rows={3}
              className="rounded-xl border border-slate-200 p-3"
              value={rejectionReason}
              onChange={(event) => setRejectionReason(event.target.value)}
            />
          </label>
          <div>
            <button onClick={() => decide(true)}>อนุมัติสมาชิก</button>
            <button disabled={!rejectionReason.trim()} onClick={() => decide(false)}>
              ปฏิเสธคำขอ
            </button>
          </div>
        </article>
      ) : (
        <article>
          <h2>ไม่มีคำขอรออนุมัติ</h2>
          {(!club || membershipStatus(club) === 'สมาชิก') && (
            <p>สมชาย ใจดี · {club ? 'สมาชิก' : 'Group Admin'}</p>
          )}
        </article>
      )}
    </>
  )
}
