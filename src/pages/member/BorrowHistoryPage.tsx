import MemberOriginLink from '../../components/member/MemberOriginLink'
import BorrowTimeline from '../../components/member/borrow-timeline/BorrowTimeline'
import SearchSuggestions from '../../components/common/SearchSuggestions'
import MemberFlowHeading from '../../components/common/MemberFlowHeading'
import { useState } from 'react'
import RequestFilterSheet from '../../components/member/RequestFilterSheet'
import {
  filterRequestRows,
  initialRequestFilters,
  type RequestFilters,
} from '../../features/borrowing/request-filters'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import searchIcon from '../../assets/member/catalog/EQmateIconSearch.svg'
import emptySearchIcon from '../../assets/member/filters/history-search-empty.svg'
import emptyFilterIcon from '../../assets/member/filters/history-filter-empty.svg'
import noReturnsIcon from '../../assets/member/filters/history-no-returns.svg'
import clearIcon from '../../assets/member/catalog/ClearSearch.svg'
import returnArrow from '../../assets/member/history/ReturnArrow.svg'
import { getNoShowCase } from '../../features/reliability-score/review-outcomes'
import { getActivities } from '../../features/borrowing/tracking'
import {
  cancellationHistoryFilter,
  getReturnHistory,
  returnSummary,
} from '../../features/returns/return-history'

const months = Array.from({ length: 12 }, (_, month) =>
  new Intl.DateTimeFormat('th-TH', { month: 'short', timeZone: 'UTC' }).format(
    Date.UTC(2026, month, 1),
  ),
)
function returnedDate(label: string) {
  const [day, month, year] = label.split(' ')
  return `${Number(year) - 543}-${String(months.indexOf(month) + 1).padStart(2, '0')}-${day.padStart(2, '0')}`
}

export default function BorrowHistoryPage() {
  const [params] = useSearchParams()
  const hasLegacyFilters = ['filter', 'range', 'club', 'stage', 'sort'].some((key) =>
    params.has(key),
  )
  return hasLegacyFilters ? <FilteredBorrowHistory /> : <BorrowTimeline />
}

function FilteredBorrowHistory() {
  const [params, setParams] = useSearchParams()
  const [showSuggestions, setShowSuggestions] = useState(false)
  const query = params.get('q') ?? ''
  const filter = params.get('filter')
  const range = params.get('range')
  const filters: RequestFilters = {
    ...initialRequestFilters,
    clubs: params.getAll('club'),
    stages: [...params.getAll('stage'), ...(filter ? [filter] : [])],
    range:
      range === 'today' || range === 'month' || range === 'week' || range === 'custom'
        ? range
        : 'any',
    start: params.get('start') ?? '',
    end: params.get('end') ?? '',
    sort: params.get('sort') === 'due' ? 'due' : 'latest',
  }
  const search = query.trim().toLowerCase()
  if (filter === cancellationHistoryFilter)
    return <CancellationHistory search={search} scenario={params.get('case')} />

  const history = params.get('case') === 'no-returns' ? [] : getReturnHistory()
  const matches = history.filter((record) =>
    [record.requestId, record.title, record.club, ...record.items.map((item) => item.name)].some(
      (value) => value.toLowerCase().includes(search),
    ),
  )
  const rows = matches.map((record) => {
    const summary = returnSummary(record)
    const date = returnedDate(record.returnedAt)
    return {
      id: record.requestId,
      club: record.club,
      stages: [
        summary.complete ? 'คืนครบแล้ว' : 'คืนบางส่วน',
        ...(summary.hasIssue ? ['มีปัญหา'] : []),
        ...(record.late ? ['คืนล่าช้า'] : []),
      ],
      date,
      order: -Date.parse(date),
    }
  })
  const visible = filterRequestRows(rows, filters).map((row) =>
    matches.find((record) => record.requestId === row.id)!,
  )

  function updateParam(name: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(name, value)
    else next.delete(name)
    setParams(next, { replace: true })
  }

  function applyFilters(value: RequestFilters) {
    const next = new URLSearchParams(params)
    for (const key of ['filter', 'club', 'stage', 'range', 'start', 'end', 'sort']) next.delete(key)
    value.clubs.forEach((club) => next.append('club', club))
    value.stages.forEach((stage) => next.append('stage', stage))
    next.set('sort', value.sort)
    if (value.range !== 'any') next.set('range', value.range)
    if (value.range === 'custom') {
      if (value.start) next.set('start', value.start)
      if (value.end) next.set('end', value.end)
    }
    setParams(next, { replace: true })
  }

  const empty = !history.length
    ? {
        icon: noReturnsIcon,
        title: 'ยังไม่มีประวัติการคืน',
        detail: 'รายการและใบรับคืนจะแสดงที่นี่ เมื่อเจ้าหน้าที่บันทึกการรับคืนแล้ว',
      }
    : !matches.length
      ? {
          icon: emptySearchIcon,
          title: 'ไม่พบรายการที่ค้นหา',
          detail: 'ลองค้นหาด้วยชื่ออุปกรณ์ ชื่อกิจกรรม หรือเลข TX',
          button: 'ล้างการค้นหา',
          clear: 'q',
        }
      : {
          icon: emptyFilterIcon,
          title: 'ไม่พบรายการในสถานะนี้',
          detail: 'ลองเปลี่ยนสถานะหรือแก้คำค้นหา',
          button: 'แสดงทั้งหมด',
          clear: 'filter',
        }

  return (
    <section className="mx-auto grid max-w-[560px] gap-4 px-4 py-5 font-thai text-ink">
      <h1 className="text-member-title">รายการยืม</h1>
      <div className="member-search">
        <button
          type="button"
          aria-label="เลือกคำค้นหารายการยืม"
          onClick={() => setShowSuggestions(true)}
        >
          <img src={searchIcon} alt="" />
        </button>
        <input
          type="search"
          aria-label="ค้นหารายการยืม"
          placeholder="ค้นหาชื่ออุปกรณ์ กิจกรรม หรือเลข TX"
          value={query}
          onChange={(event) => updateParam('q', event.target.value)}
        />
        {query && (
          <button type="button" aria-label="ล้างคำค้น" onClick={() => updateParam('q', '')}>
            <img src={clearIcon} alt="" />
          </button>
        )}
      </div>
      <div className="flex items-center justify-between">
        <span aria-live="polite">{visible.length} รายการ</span>
        <RequestFilterSheet value={filters} rows={rows} onChange={applyFilters} />
      </div>
      <Link
        className="flex min-h-12 items-center text-sm text-accent underline"
        to={{
          search: new URLSearchParams({
            ...(params.has('case') ? { case: params.get('case')! } : {}),
            filter: cancellationHistoryFilter,
          }).toString(),
        }}
        state={{ historySearch: params.toString() }}
      >
        {cancellationHistoryFilter}
      </Link>
      {visible.map((record) => {
        const summary = returnSummary(record)
        return (
          <Link
            key={record.requestId}
            className="relative grid gap-1 rounded-card bg-white p-4 text-ink shadow-sm"
            to={`/member/borrowings/${record.requestId}/return`}
            state={{ historySearch: params.size ? `?${params}` : '' }}
          >
            <div className="flex items-center justify-between gap-2">
              <strong>{record.requestId}</strong>
              <span className="rounded-full bg-accent-soft px-3 py-1 text-xs text-accent-strong">
                {summary.complete ? 'คืนครบแล้ว' : 'คืนบางส่วน'}
              </span>
            </div>
            <h2>{record.title}</h2>
            <p>{record.club}</p>
            <b>
              คืนแล้ว {summary.returned}/{summary.received} ชิ้น
            </b>
            {(record.late || summary.hasIssue) && (
              <strong>
                {[record.late && 'คืนล่าช้า', summary.hasIssue && 'รอตรวจสอบปัญหา']
                  .filter(Boolean)
                  .join(' · ')}
              </strong>
            )}
            <small>{record.returnedAt}</small>
            <img className="member-history-arrow" src={returnArrow} alt="" />
          </Link>
        )
      })}
      {!visible.length && (
        <div className="member-history-empty">
          <span>
            <img src={empty.icon} alt="" />
          </span>
          <h2>{empty.title}</h2>
          {empty.detail && <p>{empty.detail}</p>}
          {empty.clear && (
            <button
              onClick={() =>
                empty.clear === 'filter'
                  ? applyFilters(initialRequestFilters)
                  : updateParam(empty.clear, '')
              }
            >
              {empty.button}
            </button>
          )}
        </div>
      )}
      {showSuggestions && (
        <SearchSuggestions
          title="ค้นหารายการยืม"
          variant="outlined"
          terms={['บันทึกภาพกิจกรรมนักศึกษา', 'TX-MU-001', 'โดรน']}
          onSelect={(term) => {
            updateParam('q', term)
            setShowSuggestions(false)
          }}
          onClose={() => setShowSuggestions(false)}
        />
      )}
    </section>
  )
}

function CancellationHistory({ search, scenario }: { search: string; scenario: string | null }) {
  const { state } = useLocation()
  const previousSearch = typeof state?.historySearch === 'string' ? state.historySearch : ''
  const noShow = getNoShowCase(scenario)
  const showNoShow =
    noShow &&
    [noShow.requestId, noShow.activityTitle, noShow.club].some((term) =>
      term.toLowerCase().includes(search),
    )
  const cancellations = getActivities().flatMap((activity) =>
    activity.requests
      .filter(
        (request) =>
          request.cancellation &&
          `${request.id} ${activity.title} ${request.club}`.toLowerCase().includes(search),
      )
      .map((request) => ({ request, title: activity.title })),
  )
  return (
    <>
      <MemberFlowHeading
        title={cancellationHistoryFilter}
        subtitle="Cancelled & under review"
        backTo={previousSearch ? `/member/history?${previousSearch}` : '/member/history'}
        backLabel="กลับไปรายการยืม"
      />
      <section className="member-booking-content member-cancellation-history">
        <p>
          รายการที่ยกเลิกแล้วและรายการที่รอตรวจสอบ
          <br />
          คำขอจากแต่ละชมรมจะแสดงแยกกัน
        </p>
        {showNoShow && (
          <Link
            className="member-booking-panel member-history-card"
            to={`/member/borrowings/${noShow.requestId}?case=${scenario}`}
          >
            <strong>{noShow.requestId} · ยกเลิกแล้ว</strong>
            <h2>{noShow.activityTitle}</h2>
            <p>{noShow.club}</p>
            <p>{noShow.title}</p>
          </Link>
        )}
        {cancellations
          .filter(({ request }) => !showNoShow || request.id !== noShow.requestId)
          .map(({ request, title }) => (
            <MemberOriginLink
              key={request.id}
              className="member-booking-panel member-history-card"
              to={`/member/borrowings/${request.id}`}
            >
              <strong>
                {request.id} · {request.status}
              </strong>
              <h2>{title}</h2>
              <p>{request.club}</p>
              <p>{request.cancellation?.reason}</p>
            </MemberOriginLink>
          ))}
        {!showNoShow && !cancellations.length && (
          <div className="member-cancellation-empty">
            <h2>{search ? 'ไม่พบรายการที่ค้นหา' : 'ยังไม่มีคำขอยกเลิก'}</h2>
            <p>
              {search
                ? 'ลองค้นหาด้วยชื่อกิจกรรม ชมรม หรือเลข TX'
                : 'เมื่อยกเลิกแล้ว คุณจะกลับมาเปิดดูผลและเหตุผลได้ที่นี่'}
            </p>
          </div>
        )}
        <div className="member-flow-actions">
          <Link to="/member">กลับหน้าแรก</Link>
        </div>
      </section>
    </>
  )
}
