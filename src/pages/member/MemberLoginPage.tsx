import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { photographyClub } from '../../features/equipment/catalog'
import brand from '../../assets/member/login/eqmate-mark.png'
import wordmark from '../../assets/member/login/eqmate-wordmark.png'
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
  const { search, state } = useLocation()
  // Always shown by `npm run dev`; a built site still needs `?demo=1`.
  const showAccounts = import.meta.env.DEV || new URLSearchParams(search).get('demo') === '1'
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
        <div className="member-login-brand">
          <div className="member-login-orb">
            <img src={brand} alt="" width={224} height={125} />
          </div>
          <h1>
            <img src={wordmark} alt="EQMATE" width={216} height={39} />
          </h1>
          <p>
            EQmate: Student Union and Club <br />
            Equipment Lending System
          </p>
        </div>
        <div
          className="member-login-accounts"
          hidden={!showAccounts}
          aria-label="ตัวเลือกการเข้าสู่ระบบ"
        >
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
        </div>
        {error && (
          <p className="member-login-error" role="alert">
            {error}
          </p>
        )}
        <button className="member-login-submit" type="submit">
          เข้าสู่ระบบด้วย CMU Account
        </button>
      </form>
    </div>
  )
}
