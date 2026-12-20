import { ChevronRight, Search } from 'lucide-react'
import { useId, useRef, useState, type KeyboardEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import RequestCard from '../../components/member/RequestCard'
import RoleSwitcher from '../../features/auth/components/RoleSwitcher'
import RequestFilterSheet from '../../components/member/RequestFilterSheet'
import { filterRequestRows, bookingDate, initialRequestFilters } from '../../features/borrowing/request-filters'
import { matchesTab, type ActivityTab } from '../../features/borrowing/activity-preview'
import { getDueLoans, requestCardView, requestTabs } from '../../features/borrowing/home-summary'
import { getActivities } from '../../features/borrowing/tracking'
import DueLoanCarousel from '../../features/returns/components/DueLoanCarousel'
import { cn } from '../../utils/cn'

export default function HomePage() {
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [filters, setFilters] = useState(initialRequestFilters)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const baseId = useId()
  const status: ActivityTab = requestTabs.find(({ key }) => key === params.get('tab'))?.key ?? 'approved'

  const activities = getActivities()
  const loans = getDueLoans(activities)
  const outstanding = loans.reduce((sum, loan) => sum + loan.items.reduce((total, item) => total + item.remaining, 0), 0)
  const groups = requestTabs.map((tab) => ({
    ...tab,
    cards: activities.map((activity) => requestCardView(activity, tab.key)).filter((card) => card !== null),
  }))
  const needle = query.trim().toLowerCase()
  const rows = activities.flatMap((activity, order) => activity.requests
    .filter(request => matchesTab(request, status) && `${activity.title} ${activity.id} ${request.id} ${request.club}`.toLowerCase().includes(needle))
    .map(request => ({
      id: request.id, club: request.club, stages: [request.status],
      date: bookingDate(request.returnDay ?? request.items[0].day), order,
    })))
  const visible = filterRequestRows(rows, filters)
  const rank = new Map(visible.map((row, index) => [row.id, index]))
  const cards = activities.flatMap(activity => {
    const requests = activity.requests.filter(request => rank.has(request.id))
      .sort((a, b) => rank.get(a.id)! - rank.get(b.id)!)
    const card = requestCardView({ ...activity, requests }, status)
    return card ? [{ ...card, order: rank.get(requests[0].id)! }] : []
  }).sort((a, b) => a.order - b.order)

  function select(key: ActivityTab) {
    setFilters(initialRequestFilters)
    setParams((previous) => {
      const next = new URLSearchParams(previous)
      if (key === 'approved') next.delete('tab')
      else next.set('tab', key)
      return next
    }, { replace: true })
  }

  function moveTab(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key]
    const target = event.key === 'Home' ? 0 : event.key === 'End' ? requestTabs.length - 1
      : step === undefined ? undefined : (index + step + requestTabs.length) % requestTabs.length
    if (target === undefined) return
    event.preventDefault()
    select(requestTabs[target].key)
    tabRefs.current[target]?.focus()
  }

  return (
    <div className="member-home font-thai text-ink">
      <RoleSwitcher />
      <div className="flex flex-col gap-3 px-4 pt-4">
        <div className="flex items-end justify-between px-1">
          <h1 className="text-2xl font-bold tracking-[-0.02em]">อุปกรณ์ที่ยืม</h1>
          {outstanding > 0 && (
            <Link to="/member/borrowings" className="flex min-h-12 items-center gap-0.5 text-sm font-semibold text-ink">
              ดูทั้ง {outstanding} ชิ้น <ChevronRight aria-hidden className="size-4" strokeWidth={2.2} />
            </Link>
          )}
        </div>
        {loans.length
          ? <DueLoanCarousel loans={loans} />
          : <p className="rounded-hero bg-white px-5 py-6 text-center text-sm text-ink-muted">ยังไม่มีอุปกรณ์ที่ต้องคืน</p>}

        <h2 className="mx-1 mt-3.5 text-[22px] leading-[30px] font-semibold">คำขอยืมของฉัน</h2>
        <div role="tablist" aria-label="สถานะคำขอ" className="grid grid-cols-3 gap-1 rounded-full bg-frost-soft p-1">
          {groups.map(({ key, label, cards: tabCards }, index) => {
            const selected = key === status
            return (
              <button
                key={key}
                ref={(element) => { tabRefs.current[index] = element }}
                id={`${baseId}-tab-${key}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`${baseId}-panel`}
                tabIndex={selected ? 0 : -1}
                onClick={() => select(key)}
                onKeyDown={(event) => moveTab(event, index)}
                className={cn(
                  'tap flex h-12 items-center justify-center gap-1.5 rounded-full text-sm font-semibold whitespace-nowrap',
                  selected ? 'bg-accent text-white' : 'text-ink',
                )}
              >
                {label}
                <span className={cn(
                  'inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs',
                  selected ? 'bg-white/20' : 'bg-black/[0.07]',
                )}>
                  {tabCards.length}
                </span>
              </button>
            )
          })}
        </div>

        <div className="flex h-14 items-center gap-2.5 rounded-full bg-white pr-1 pl-[18px] text-ink-muted outline-offset-2 outline-accent has-[input:focus-visible]:outline-3">
          <Search aria-hidden className="size-[19px] shrink-0" />
          <input
            type="search"
            aria-label="ค้นหากิจกรรม"
            placeholder="ค้นหากิจกรรม"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="h-12 min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-ink-muted"
          />
          <RequestFilterSheet rows={rows} value={filters} onChange={setFilters} />
        </div>

        <div
          id={`${baseId}-panel`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${status}`}
          className="flex flex-col gap-2.5"
        >
          {cards.map((card) => <RequestCard key={card.id} request={card} />)}
          {!cards.length && (
            <p className="rounded-card bg-white px-5 py-6 text-center text-sm text-ink-muted" role="status">
              {needle ? 'ไม่พบคำขอที่ตรงกับคำค้น' : 'ไม่พบคำขอที่ตรงกับสถานะและตัวกรอง'}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
