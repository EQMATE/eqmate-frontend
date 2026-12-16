import { useSearchParams, Link } from 'react-router-dom'
import searchIcon from '../../assets/member/catalog/EQmateIconSearch.svg'
import plus from '../../assets/member/account/clubs-plus.svg'
import academic from '../../assets/member/account/clubs-academic.svg'
import camera from '../../assets/member/account/clubs-computer.svg'
import technology from '../../assets/member/account/clubs-robot.svg'
import sports from '../../assets/member/account/clubs-camera.svg'
import { clubs, membershipStatus } from '../../features/clubs/club-directory'

const clubIcons: Record<string, string> = { academic, technology, camera, sports }

export default function ClubsPage() {
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const memberOnly = params.get('mine') === '1'
  const normalized = query.trim().toLowerCase()
  const shown = clubs.filter((club) => (!memberOnly || membershipStatus(club) === 'สมาชิก')
    && `${club.name} ${club.category}`.toLowerCase().includes(normalized))

  function setParam(name: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(name, value)
    else next.delete(name)
    setParams(next, { replace: true })
  }

  return (
    <section className="member-booking-content member-club-list">
      <h1>รายชื่อชมรม</h1>
      <div className="member-search"><img src={searchIcon} alt="" /><input type="search" aria-label="ค้นหาชมรม" placeholder="ค้นหาชมรม..." value={query} onChange={(event) => setParam('q', event.target.value)} /></div>
      <div className="member-club-tabs">
        <button aria-pressed={!memberOnly} onClick={() => setParam('mine', '')}>ทั้งหมด</button>
        <button aria-pressed={memberOnly} onClick={() => setParam('mine', '1')}>ชมรมของฉัน</button>
      </div>
      <div className="member-flow-actions"><Link className="member-flow-primary" to="/member/clubs/new"><img src={plus} alt="" /> ขอเปิดใช้งานชมรม</Link></div>
      {shown.map((club) => {
        const pending = membershipStatus(club) === 'รออนุมัติ'
        return (
          <article className="member-booking-panel member-club-card" key={club.id}>
            <div className="member-booking-item">
              <span className="member-club-icon" data-icon={club.icon}>{club.icon && clubIcons[club.icon] && <img src={clubIcons[club.icon]} alt="" />}</span>
              <div><h2>{club.name}</h2><p>{club.category}</p></div>
              <span className="member-club-status" data-member={membershipStatus(club) === 'สมาชิก'} data-pending={pending}>{membershipStatus(club)}</span>
            </div>
            <div className="member-detail-name">
              <div><p>อุปกรณ์ให้ยืม</p><strong>{club.equipment ? `${club.equipment} รายการ` : 'ยังไม่มีรายการอุปกรณ์'}</strong></div>
              <Link to={{ pathname: `/member/clubs/${club.id}`, search: params.toString() }} aria-label={`ดูรายการ ${club.name}`}>ดูรายการ</Link>
            </div>
          </article>
        )
      })}
      {!shown.length && <p className="member-catalog-empty">ไม่พบชมรม</p>}
    </section>
  )
}
