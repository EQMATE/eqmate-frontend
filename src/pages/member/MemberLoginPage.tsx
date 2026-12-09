import { Link } from 'react-router-dom'
import brand from '../../assets/member/login/Group38.svg'

export default function MemberLoginPage() {
  return (
    <div className="member-demo-login">
      <img src={brand} alt="" />
      <h1>EQMATE</h1>
      <p>Engineering Student Union<br />Equipment Lending</p>
      <div className="member-flow-actions"><Link className="member-flow-primary" to="/member">เข้าสู่ระบบด้วย CMU Account</Link></div>
      <small>EQMATE · ต้นแบบเพื่อการศึกษา</small>
    </div>
  )
}
