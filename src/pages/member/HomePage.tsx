import { currentLoans } from '../../features/returns/return-history'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import camera from '../../assets/member/home/Background.png'
import searchIcon from '../../assets/member/home/EQmateIconSearch.svg'
import filterIcon from '../../assets/member/home/Frame.svg'
import clearIcon from '../../assets/member/home/ClearSearch.svg'
import locationIcon from '../../assets/member/home/Svg.svg'
import externalLink from '../../assets/member/home/CiExternalLink.svg'
import schedule from '../../assets/member/home/Schedule.svg'
import chevron from '../../assets/member/home/SvgChevronAffordance.svg'
import canonThumbnail from '../../assets/member/home/EquipmentPhotoExistingColorAsset.png'
import microphoneThumbnail from '../../assets/member/home/EquipmentPhotoExistingColorAsset1.png'
import tripodThumbnail from '../../assets/member/catalog/BackgroundBorder3.png'
import { getActivities, getRequestLocation } from '../../features/borrowing/tracking'
import { activityTabs, getActivityPreview } from '../../features/borrowing/activity-preview'
import { getEquipment } from '../../features/equipment/catalog'
import { scoreCaseQuery } from '../../features/reliability-score/score-data'

const activityThumbnails: Record<string, string> = {
  'ACT-261126-00': camera,
  'ACT-261126-01': canonThumbnail,
  'ACT-261127-02': microphoneThumbnail,
  'ACT-261125-03': tripodThumbnail,
}

export default function HomePage() {
  const [params, setParams] = useSearchParams()
  const status = activityTabs.find(({ key }) => key === params.get('tab'))?.key ?? 'approved'
  const [query, setQuery] = useState('')
  const tracked = getActivities()
  const loans = currentLoans(tracked)
  const groups = activityTabs.map((tab) => ({
    ...tab,
    activities: tracked.map((activity) => getActivityPreview(activity, tab.key)).filter((activity) => activity !== null),
  }))
  const activities = (groups.find(({ key }) => key === status)?.activities ?? []).filter((activity) =>
    `${activity.title} ${activity.id} ${activity.summary} ${activity.detail}`.toLowerCase().includes(query.trim().toLowerCase()))

  return (
    <div className="member-home">
      <section className="member-current" aria-labelledby="current-loans">
        <div className="member-section-title">
          <h1 id="current-loans">การยืมปัจจุบัน</h1>
          <Link to="/member/borrowings">ดูทั้งหมด</Link>
        </div>
        <div className="member-current-list">
          {loans.slice(0, 2).map(({ request, loan, outstanding, day, time, overdue }) => {
            const location = getRequestLocation(request)
            const photo = getEquipment(outstanding[0]?.id)?.image
            return (
              <article key={request.id} data-overdue={overdue}>
                <Link className="member-loan-link" to={loan.to} state={{ fromHome: true }}>
                  <span className="member-loan-heading">
                    <span>{outstanding.length ? `กำหนดคืน ${day} พ.ย. 2569` : request.id}</span>
                    <strong>{overdue ? 'เกินกำหนด' : request.status}</strong>
                  </span>
                  {outstanding.length > 0 && <strong className="member-loan-time">{time} <small>น.</small></strong>}
                  <span className="member-loan-items">
                    {photo && <img src={photo} alt="" />}
                    <span>
                      {outstanding.length ? outstanding.map(item => (
                        <strong key={item.id}>{item.name} · ค้าง {item.remaining} ชิ้น</strong>
                      )) : <strong>{request.inspection ?? loan.title}</strong>}
                      <small>{request.id} · {request.club}</small>
                    </span>
                    <img src={chevron} alt="" />
                  </span>
                </Link>
                <a className="member-loan-map" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`} target="_blank" rel="noreferrer">
                  <img src={locationIcon} alt="" />{location}<img src={externalLink} alt="" />
                </a>
              </article>
            )
          })}
        </div>
        {!loans.length && <p className="member-catalog-empty">ยังไม่มีอุปกรณ์ที่กำลังยืม</p>}
      </section>
      <section className="member-home-activities" aria-labelledby="home-activities">
        <h2 id="home-activities">รายการที่ยืมของฉัน</h2>
        <div className="member-home-tabs" aria-label="สถานะคำขอ">
          {groups.map(({ key, label, activities }) => (
            <button key={key} aria-pressed={status === key} onClick={() => setParams((previous) => {
              const next = new URLSearchParams(previous)
              if (key === 'approved') next.delete('tab')
              else next.set('tab', key)
              return next
            }, { replace: true })}>
              {label} <span>{activities.length}</span>
            </button>
          ))}
        </div>
        <div className="member-search-row">
          <div className="member-search"><img src={searchIcon} alt="" /><input type="search" aria-label="ค้นหากิจกรรม" placeholder="ค้นหากิจกรรม..." value={query} onChange={(event) => setQuery(event.target.value)} /><button aria-label="ล้างคำค้น" disabled={!query} onClick={() => setQuery('')}><img src={clearIcon} alt="" /></button></div>
          <Link className="member-icon-button" to={`/member/equipment?filters=1${scoreCaseQuery(params.get('case')).replace('?', '&')}`} aria-label="เปิดตัวกรองอุปกรณ์"><img src={filterIcon} alt="" /></Link>
        </div>
        <p className="member-activity-sorting" aria-live="polite">{status === 'pending' && !query ? 'กิจกรรมที่รออนุมัติ' : `${activities.length} กิจกรรม`}</p>
        <ul className="member-activity-list">
          {activities.map((activity) => {
            const item = activity.request.items[0]
            const photo = activityThumbnails[activity.id] ?? getEquipment(item?.equipmentId)?.image
            const location = getRequestLocation(activity.request)
            const returnDay = activity.request.returnDay ?? item?.day
            const scheduleText = item && (returnDay === item.day
              ? `${item.day}/11/26 · ${item.start}–${item.end} น.`
              : `${item.day}/11/26 · ${item.start} ถึง ${returnDay}/11/26 · ${item.end} น.`)
            return (
              <li key={activity.id} data-tab={status}>
                {photo && <img className="member-home-activity-photo" src={photo} alt="" />}
                <div className="member-home-activity-content">
                  <Link className="member-home-activity-link" to={`/member/activities/${activity.id}?tab=${status}`}>
                    <div className="member-home-activity-heading">
                      <div><strong>{activity.title}</strong><small>{activity.id}</small></div>
                      <span className="member-home-activity-badge" data-status={activity.badge}>{activity.badge}</span>
                    </div>
                    <p>{activity.summary}<br /><span>{activity.detail}</span></p>
                    {scheduleText && <div className="member-home-activity-period">
                      <img src={schedule} alt="" /><span>{scheduleText}</span><img src={chevron} alt="" />
                    </div>}
                  </Link>
                  <a className="member-home-activity-location" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`} target="_blank" rel="noreferrer">
                    <img src={locationIcon} alt="" /><span><strong>จุดรับ–คืน</strong><br />{location}</span><img src={externalLink} alt="" />
                  </a>
                </div>
              </li>
            )
          })}
        </ul>
        {!activities.length && <p className="member-catalog-empty">ไม่พบกิจกรรม</p>}
      </section>
    </div>
  )
}
