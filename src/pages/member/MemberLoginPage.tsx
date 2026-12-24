import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { photographyClub } from '../../features/equipment/catalog'
import brand from '../../assets/member/login/Group38.svg'
import {
  accounts,
  clubOptions,
  currentClub,
  currentRole,
  signIn,
} from '../../features/auth/session'
import type { Account } from '../../features/auth/session'

export default function MemberLoginPage() {
  const navigate = useNavigate()
  const { state } = useLocation()
  const [role, setRole] = useState<Account>(currentRole() ?? 'MEMBER')
  const [error, setError] = useState('')
  const options = clubOptions(role)
  return (
    <div className="member-shell member-r3" data-section="login">
      <form
        className="member-demo-login"
        onSubmit={(event) => {
          event.preventDefault()
          try {
            const club = String(new FormData(event.currentTarget).get('club') ?? '')
            const home = signIn(role, club)
            const landing = role === 'STAFF' && club === photographyClub ? '/staff/dashboard' : home
            const from = state?.from
            navigate(
              typeof from === 'string' &&
                (from === home || from.startsWith(home + '/') || from.startsWith(home + '?'))
                ? from
                : landing,
              { replace: true },
            )
          } catch {
            setError('เข้าสู่ระบบไม่ได้ กรุณาตรวจสอบชมรมและการจัดเก็บข้อมูลในเบราว์เซอร์')
          }
        }}
      >
        <img src={brand} alt="" />
        <h1>EQMATE</h1>
        <p>
          Engineering Student Union
          <br />
          Equipment Lending
        </p>
        <label>
          บัญชีทดสอบ
          <select value={role} onChange={(event) => setRole(event.target.value as Account)}>
            {Object.entries(accounts).map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
        {!!options.length && (
          <label>
            ชมรม
            <select
              key={role}
              name="club"
              defaultValue={options.includes(currentClub()) ? currentClub() : options[0]}
            >
              {options.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </label>
        )}
        {error && <p role="alert">{error}</p>}
        <div className="member-flow-actions">
          <button className="member-flow-primary">เข้าสู่ระบบด้วย CMU Account</button>
        </div>
        <small>EQMATE · บัญชีจำลองเพื่อการศึกษา</small>
      </form>
    </div>
  )
}
