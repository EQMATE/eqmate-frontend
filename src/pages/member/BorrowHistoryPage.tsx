import SearchSuggestions from '../../components/common/SearchSuggestions'
import MemberFlowHeading from '../../components/common/MemberFlowHeading'
import { useRef, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import searchIcon from '../../assets/member/catalog/EQmateIconSearch.svg'
import emptySearchIcon from '../../assets/member/filters/history-search-empty.svg'
import emptyFilterIcon from '../../assets/member/filters/history-filter-empty.svg'
import noReturnsIcon from '../../assets/member/filters/history-no-returns.svg'
import clearIcon from '../../assets/member/catalog/ClearSearch.svg'
import returnArrow from '../../assets/member/history/ReturnArrow.svg'
import { getNoShowCase } from '../../features/reliability-score/review-outcomes'
import { getActivities } from '../../features/borrowing/tracking'
import { cancellationHistoryFilter, getReturnHistory, returnSummary } from '../../features/returns/return-history'

const filters = ['แสดงทั้งหมด', 'คืนครบแล้ว', 'คืนบางส่วน', 'มีปัญหา', 'คืนล่าช้า', cancellationHistoryFilter] as const

export default function BorrowHistoryPage() {
  const [params, setParams] = useSearchParams()
  const [showSuggestions, setShowSuggestions] = useState(false)
  const modal = useRef<HTMLDialogElement>(null)
  const query = params.get('q') ?? ''
  const filter = filters.find((entry) => entry === params.get('filter')) ?? filters[0]
  const search = query.trim().toLowerCase()
  if (filter === cancellationHistoryFilter) return <CancellationHistory search={search} scenario={params.get('case')} />

  const history = params.get('case') === 'no-returns' ? [] : getReturnHistory()
  const matches = history.filter((record) => [record.requestId, record.title, record.club, ...record.items.map((item) => item.name)].some((value) => value.toLowerCase().includes(search)))
  const visible = matches.filter((record) => {
    const summary = returnSummary(record)
    if (filter === 'คืนครบแล้ว') return summary.complete
    if (filter === 'คืนบางส่วน') return !summary.complete
    if (filter === 'มีปัญหา') return summary.hasIssue
    if (filter === 'คืนล่าช้า') return record.late
    return true
  })

  function updateParam(name: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(name, value)
    else next.delete(name)
    setParams(next, { replace: true })
  }

  function selectFilter(entry: typeof filters[number]) {
    modal.current?.close()
    if (entry === cancellationHistoryFilter) {
      const next = new URLSearchParams(params)
      next.delete('q')
      next.set('filter', entry)
      setParams(next, { state: { historySearch: params.toString() } })
      return
    }
    updateParam('filter', entry === filters[0] ? '' : entry)
  }

  const empty = !history.length
      ? { icon: noReturnsIcon, title: 'ยังไม่มีประวัติการคืน', detail: 'รายการและใบรับคืนจะแสดงที่นี่ เมื่อเจ้าหน้าที่บันทึกการรับคืนแล้ว' }
      : !matches.length
        ? { icon: emptySearchIcon, title: 'ไม่พบรายการที่ค้นหา', detail: 'ลองค้นหาด้วยชื่ออุปกรณ์ ชื่อกิจกรรม หรือเลข TX', button: 'ล้างการค้นหา', clear: 'q' }
        : { icon: emptyFilterIcon, title: 'ไม่พบรายการในสถานะนี้', detail: 'ลองเปลี่ยนสถานะหรือแก้คำค้นหา', button: 'แสดงทั้งหมด', clear: 'filter' }

  return (
    <section className="member-booking-content member-history">
      <h1>ประวัติการยืม–คืน</h1>
      <div className="member-search">
        <button type="button" aria-label="เลือกคำค้นหาประวัติ" onClick={() => setShowSuggestions(true)}><img src={searchIcon} alt="" /></button>
        <input type="search" aria-label="ค้นหาประวัติ" placeholder="ค้นหาชื่ออุปกรณ์ กิจกรรม หรือเลข TX" value={query} onChange={(event) => updateParam('q', event.target.value)} />
        {query && <button type="button" aria-label="ล้างคำค้น" onClick={() => updateParam('q', '')}><img src={clearIcon} alt="" /></button>}
      </div>
      <div className="member-section-title"><span aria-live="polite">{visible.length} รายการ</span><button data-filtered={filter !== filters[0]} onClick={() => modal.current?.showModal()} aria-label={`กรองประวัติ: ${filter}`}>{filter}</button></div>
      {visible.map((record) => {
        const summary = returnSummary(record)
        return (
          <Link key={record.requestId} className="member-booking-panel member-history-card member-recorded-return" to={`/member/borrowings/${record.requestId}/return`}
            state={{ historySearch: params.size ? `?${params}` : '' }}>
            <div className="member-detail-name"><strong>{record.requestId}</strong><span data-complete={summary.complete}>{summary.complete ? 'คืนครบแล้ว' : 'คืนบางส่วน'}</span></div>
            <h2>{record.title}</h2><p>{record.club}</p>
            <b>คืนแล้ว {summary.returned}/{summary.received} ชิ้น</b>
            {(record.late || summary.hasIssue) && <strong>{[record.late && 'คืนล่าช้า', summary.hasIssue && 'รอตรวจสอบปัญหา'].filter(Boolean).join(' · ')}</strong>}
            <small>{record.returnedAt}</small>
            <img className="member-history-arrow" src={returnArrow} alt="" />
          </Link>
        )
      })}
      {!visible.length && <div className="member-history-empty">
        <span><img src={empty.icon} alt="" /></span><h2>{empty.title}</h2>
        {empty.detail && <p>{empty.detail}</p>}
        {empty.clear && <button onClick={() => updateParam(empty.clear, '')}>{empty.button}</button>}
      </div>}
      {showSuggestions && <SearchSuggestions title="ค้นหาประวัติ" variant="outlined"
        terms={['บันทึกภาพกิจกรรมนักศึกษา', 'TX-MU-001', 'โดรน']}
        onSelect={(term) => { updateParam('q', term); setShowSuggestions(false) }}
        onClose={() => setShowSuggestions(false)}
      />}
      <dialog ref={modal} className="member-request-dialog member-history-filter" aria-labelledby="history-filter-heading">
        <h2 id="history-filter-heading">กรองประวัติการยืม–คืน</h2>
        {filters.map((entry) => <button type="button" key={entry} aria-pressed={filter === entry} onClick={() => selectFilter(entry)}>{entry}</button>)}
        <button type="button" onClick={() => modal.current?.close()}>ปิด</button>
      </dialog>
    </section>
  )
}

function CancellationHistory({ search, scenario }: { search: string; scenario: string | null }) {
  const { state } = useLocation()
  const previousSearch = typeof state?.historySearch === 'string' ? state.historySearch : ''
  const noShow = getNoShowCase(scenario)
  const showNoShow = noShow && ['TX-PH-003', 'บันทึกภาพกิจกรรมนักศึกษา', 'ชมรมถ่ายภาพ'].some((term) => term.toLowerCase().includes(search))
  const cancellations = getActivities().flatMap((activity) => activity.requests
    .filter((request) => request.cancellation && `${request.id} ${activity.title} ${request.club}`.toLowerCase().includes(search))
    .map((request) => ({ request, title: activity.title })))
  return (
    <>
      <MemberFlowHeading title={cancellationHistoryFilter} subtitle="Cancelled & under review" backTo={previousSearch ? `/member/history?${previousSearch}` : '/member/history'} backLabel="กลับไปประวัติการยืมคืน" />
      <section className="member-booking-content member-cancellation-history">
        <p>รายการที่ยกเลิกแล้วและรายการที่รอตรวจสอบ<br />คำขอจากแต่ละชมรมจะแสดงแยกกัน</p>
        {showNoShow && <Link className="member-booking-panel member-history-card" to={`/member/borrowings/TX-PH-003?case=${noShow.scoreCase}`}>
          <strong>TX-PH-003 · ยกเลิกแล้ว</strong><h2>บันทึกภาพกิจกรรมนักศึกษา</h2><p>ชมรมถ่ายภาพ</p><p>{noShow.title}</p>
        </Link>}
        {cancellations.filter(({ request }) => !showNoShow || request.id !== 'TX-PH-003').map(({ request, title }) => (
          <Link key={request.id} className="member-booking-panel member-history-card" to={`/member/borrowings/${request.id}`}>
            <strong>{request.id} · {request.status}</strong><h2>{title}</h2><p>{request.club}</p><p>{request.cancellation?.reason}</p>
          </Link>
        ))}
        {!showNoShow && !cancellations.length && <div className="member-cancellation-empty">
          <h2>{search ? 'ไม่พบรายการที่ค้นหา' : 'ยังไม่มีคำขอยกเลิก'}</h2>
          <p>{search ? 'ลองค้นหาด้วยชื่อกิจกรรม ชมรม หรือเลข TX' : 'เมื่อยกเลิกแล้ว คุณจะกลับมาเปิดดูผลและเหตุผลได้ที่นี่'}</p>
        </div>}
        <div className="member-flow-actions"><Link to="/member">กลับหน้าแรก</Link></div>
      </section>
    </>
  )
}
