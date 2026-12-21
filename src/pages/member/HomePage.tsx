import MemberOriginLink from '../../components/member/MemberOriginLink'
import { ChevronLeft, ChevronRight, Search, ShieldCheck } from 'lucide-react'
import { useId, useRef, useState, type KeyboardEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import RequestCard from '../../components/member/RequestCard'
import RoleSwitcher from '../../features/auth/components/RoleSwitcher'
import RequestFilterSheet from '../../components/member/RequestFilterSheet'
import { filterRequestRows, bookingDate, initialRequestFilters } from '../../features/borrowing/request-filters'
import { matchesTab, type ActivityTab } from '../../features/borrowing/activity-preview'
import { getDueLoans, requestCardView, requestTabs, type DueLoan } from '../../features/borrowing/home-summary'
import { demoNow, getActivities } from '../../features/borrowing/tracking'
import DueLoanCarousel from '../../features/returns/components/DueLoanCarousel'
import { cn } from '../../utils/cn'
import { getEquipment } from '../../features/equipment/catalog'
import { getMemberNotices } from '../../features/notifications/summary'
import { getScoreCase, scoreCaseQuery } from '../../features/reliability-score/score-data'

function HomeRequestList() {
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [filters, setFilters] = useState(initialRequestFilters)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const baseId = useId()
  const status: ActivityTab = requestTabs.find(({ key }) => key === params.get('tab'))?.key ?? 'approved'

  const activities = getActivities()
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
      next.set('view', 'requests')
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
      <div className="grid gap-3 px-4 pt-3">
        <header className="flex items-center gap-3">
          <Link to={`/member${scoreCaseQuery(params.get('case'))}`} aria-label="กลับหน้าแรก" className="tap grid size-11 shrink-0 place-items-center rounded-full bg-frost"><ChevronLeft aria-hidden size={20} /></Link>
          <h1 className="text-[22px] leading-[30px] font-semibold">คำขอยืมของฉัน</h1>
        </header>
        <RoleSwitcher />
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
          <RequestFilterSheet rows={rows} value={filters} onChange={setFilters} autoOpen={params.get('filters') === 'open'} />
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

const agendaStyle = {
  return: { label: 'คืนของ', dot: 'bg-accent', chip: 'bg-accent-soft text-accent-strong' },
  pickup: { label: 'รับของ', dot: 'bg-[#e08a00]', chip: 'bg-tone-warning-bg text-tone-warning' },
  pending: { label: 'รออนุมัติ', dot: 'bg-[#a7aec0]', chip: 'bg-sunken text-ink-muted' },
  rejected: { label: 'ปฏิเสธ', dot: 'bg-[#d64545]', chip: 'bg-tone-danger-bg text-tone-danger' },
} as const
type AgendaKind = keyof typeof agendaStyle
type AgendaEntry = { id: string; day: string; time: string; title: string; subtitle: string; kind: AgendaKind; to: string }

const dayMs = 86_400_000
const bangkokNow = new Date(demoNow + 7 * 3_600_000)
const today = Date.UTC(bangkokNow.getUTCFullYear(), bangkokNow.getUTCMonth(), bangkokNow.getUTCDate())
const monday = today - ((bangkokNow.getUTCDay() + 6) % 7) * dayMs
const days = Array.from({ length: 7 }, (_, index) => new Date(monday + index * dayMs))
const dateKey = (date: Date) => date.toISOString().slice(0, 10)
const weekday = new Intl.DateTimeFormat('th-TH', { weekday: 'short', timeZone: 'UTC' })
const dayLabels = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.']
const shortDate = new Intl.DateTimeFormat('th-TH', { day: 'numeric', month: 'short', timeZone: 'UTC' })
const fullDate = new Intl.DateTimeFormat('th-TH', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
const weekLabel = fullDate.formatRange(days[0], days[6])
const headingLink = 'tap inline-flex min-h-9 shrink-0 items-center gap-0.5 rounded-full bg-frost py-1 pr-2 pl-3.5 text-[13px] font-semibold text-accent-strong'
const sectionTitle = 'text-xl leading-7 font-semibold tracking-[-.01em]'
const countClass = 'grid h-6 min-w-6 place-items-center rounded-full bg-accent px-1 text-xs font-semibold text-white'

function getAgenda(loans: DueLoan[], activities: ReturnType<typeof getActivities>): AgendaEntry[] {
  const returns = loans.filter(loan => !loan.pendingInspection).map((loan): AgendaEntry => ({
    id: loan.id, day: bookingDate(loan.dueDay), time: loan.time,
    title: 'คืน ' + loan.items.map(item => `${item.name} ×${item.remaining}`).join(' · '),
    subtitle: `${loan.club} · ${loan.id}`, kind: 'return', to: loan.returnTo,
  }))
  const requests = activities.flatMap(activity => activity.requests.flatMap((request): AgendaEntry[] => {
    const first = request.items[0]
    if (!first || request.pickup || returns.some(entry => entry.id === request.id)) return []

    const kind = request.status === 'รอรับอุปกรณ์' || request.status === 'อนุมัติบางส่วน' ? 'pickup'
      : matchesTab(request, 'pending') ? 'pending' : matchesTab(request, 'rejected') ? 'rejected' : undefined
    if (!kind) return []

    const itemName = getEquipment(first.equipmentId)?.name ?? activity.title
    return [{
      id: request.id, day: bookingDate(first.day), time: kind === 'pickup' ? request.pickupUntil ?? first.start : first.start,
      title: kind === 'pickup' ? `รับ ${itemName}` : itemName,
      subtitle: `${request.club} · ${request.id}`, kind, to: `/member/borrowings/${request.id}`,
    }]
  }))
  return [...returns, ...requests].sort((a, b) => a.day.localeCompare(b.day) || a.time.localeCompare(b.time))
}

function AgendaRow({ entry }: { entry: AgendaEntry }) {
  const style = agendaStyle[entry.kind]
  return <MemberOriginLink to={entry.to} state={entry.kind === 'return' ? { fromHome: true } : undefined}
    className="tap grid min-h-[66px] grid-cols-[3rem_minmax(0,1fr)_auto] items-center gap-2 border-b border-[#eef0f5] px-1 py-2.5 min-[375px]:grid-cols-[56px_minmax(0,1fr)_auto] min-[375px]:gap-3">
    <span className="font-semibold tabular-nums">{entry.time}</span>
    <span className="min-w-0"><span className="block text-[15px] leading-[21px] font-semibold">{entry.title}</span><span className="block text-xs text-ink-muted">{entry.subtitle}</span></span>
    <span className={cn('inline-flex min-h-[26px] items-center rounded-full px-2.5 text-xs font-semibold whitespace-nowrap', style.chip)}>{style.label}</span>
  </MemberOriginLink>
}

function WeeklyAgenda({ entries }: { entries: AgendaEntry[] }) {
  const [selected, setSelected] = useState(() => dateKey(new Date(today)))
  const dialog = useRef<HTMLDialogElement>(null)
  const agenda = days.map(date => ({ date, key: dateKey(date), events: entries.filter(entry => entry.day === dateKey(date)) }))
  const selectedEvents = agenda.find(day => day.key === selected)?.events ?? []
  const hasEvents = agenda.some(day => day.events.length > 0)

  return <>
    <div className="mt-[18px] flex items-center justify-between gap-2 px-1">
      <h2 className={sectionTitle}>นัดสัปดาห์นี้</h2>
      <button type="button" className={headingLink} aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>ดูปฏิทิน <ChevronRight aria-hidden size={16} /></button>
    </div>
    <section aria-label="ปฏิทินสัปดาห์นี้" className="rounded-[28px] bg-white px-3.5 pt-4 pb-2">
      <p className="mx-1 mb-2.5 text-[13px] font-semibold text-ink-muted">{weekLabel}</p>
      <div className="grid grid-cols-7 gap-1" role="group" aria-label="เลือกวัน">
        {agenda.map(({ date, key, events }) => {
          const active = selected === key
          return <button type="button" key={key} aria-label={`${fullDate.format(date)}${events.length ? ` · ${events.length} นัด` : ''}`}
            aria-pressed={active} aria-current={date.getTime() === today ? 'date' : undefined} onClick={() => setSelected(key)}
            className={cn('tap flex h-[76px] min-w-0 flex-col items-center justify-center gap-0.5 rounded-[20px]',
              active && 'bg-accent text-white shadow-[0_6px_14px_#4f46e54d]')}>
            <span className="text-xs opacity-70">{date.getTime() === today ? 'วันนี้' : dayLabels[date.getUTCDay()]}</span>
            <span className="text-lg leading-6 font-semibold">{date.getUTCDate()}</span>
            <span aria-hidden className="flex h-1.5 gap-[3px]">
              {events.slice(0, 4).map(entry => <span key={entry.id} className={cn('size-1.5 rounded-full', active ? 'bg-white' : agendaStyle[entry.kind].dot)} />)}
            </span>
          </button>
        })}
      </div>
      <div className="mt-2.5 border-t border-[#eef0f5]">
        {selectedEvents.length ? selectedEvents.map(entry => <AgendaRow key={entry.id} entry={entry} />)
          : <p className="px-1 py-[18px] text-sm text-ink-muted">วันนี้ไม่มีนัดรับหรือคืนของ</p>}
      </div>
      <div className="flex flex-wrap gap-x-3.5 gap-y-1.5 px-1 pt-2.5 pb-1.5 text-xs text-ink-muted">
        {Object.values(agendaStyle).map(({ label, dot }) => <span key={label} className="inline-flex items-center gap-1.5"><span aria-hidden className={cn('size-1.5 rounded-full', dot)} />{label}</span>)}
      </div>
    </section>
    <dialog ref={dialog} className="member-request-dialog" aria-labelledby="home-agenda-title">
      <h2 id="home-agenda-title">นัดสัปดาห์นี้</h2>
      <p className="text-sm text-ink-muted">{weekLabel}</p>
      <div className="mt-2 max-h-[55dvh] overflow-y-auto overscroll-y-contain">
        {agenda.filter(day => day.events.length > 0).map(({ date, key, events }) => <section key={key} className="mt-3">
          <h3 className="text-sm font-semibold">{weekday.format(date)} {shortDate.format(date)}</h3>
          {events.map(entry => <AgendaRow key={entry.id} entry={entry} />)}
        </section>)}
        {!hasEvents && <p className="py-3 text-sm">สัปดาห์นี้ไม่มีนัดรับหรือคืนของ</p>}
      </div>
      <form method="dialog" className="member-flow-actions"><button>ปิด</button></form>
    </dialog>
  </>
}

const sampleTodos = [
  {
    id: 'sample-extra-photo', title: 'Staff ขอรูปเลนส์เพิ่ม 1 รูป',
    note: 'TX-PH-004 · ส่งรูปเพื่อปิดรายการคืน', badge: 'ขอข้อมูลเพิ่ม',
    dot: 'bg-[#e08a00]', chip: 'bg-tone-warning-bg text-tone-warning',
  },
  {
    id: 'sample-lens-review', title: 'ผลตรวจ: เลนส์มีรอยขีด',
    note: 'TX-PH-003 · ไม่เห็นด้วย ขอทบทวนได้ถึง 30 ธ.ค. · ยังไม่หักคะแนน', badge: 'ขอทบทวน',
    dot: 'bg-[#d64545]', chip: 'bg-tone-danger-bg text-tone-danger',
  },
]

export default function HomePage() {
  const [params] = useSearchParams()
  const sampleDialog = useRef<HTMLDialogElement>(null)
  const [sample, setSample] = useState<(typeof sampleTodos)[number]>()
  if (params.get('view') === 'requests' || params.has('tab')) return <HomeRequestList />

  const scenario = params.get('case')
  const scoreQuery = scoreCaseQuery(scenario)
  const mergeQuery = scoreQuery ? scoreQuery.replace('?', '&') : ''
  const requestsPath = `/member?view=requests${mergeQuery}`
  const activities = getActivities()
  const loans = getDueLoans(activities)
  const dueCount = loans.filter(loan => !loan.pendingInspection).length
  const agenda = getAgenda(loans, activities)
  const score = getScoreCase(scenario)
  const verified = getMemberNotices(scenario).filter(notice => notice.verified)
  const todo = [
    ...(scenario === 'new' ? [] : sampleTodos),
    ...score.actions.map(action => ({
      id: action.title, title: action.title, note: action.detail, badge: action.action,
      to: 'to' in action ? action.to : `/member/reliability-score${scoreQuery}`,
      dot: action.tone === 'pending' ? 'bg-[#e08a00]' : 'bg-[#d64545]',
      chip: action.tone === 'pending' ? 'bg-tone-warning-bg text-tone-warning' : 'bg-tone-danger-bg text-tone-danger',
    })),
    ...verified.map(notice => ({
      id: notice.id, title: notice.title, note: notice.body, badge: notice.action, to: notice.to,
      dot: 'bg-[#e08a00]', chip: 'bg-tone-warning-bg text-tone-warning',
    })),
  ]

  return <div className="member-home grid w-full min-w-0 grid-cols-1 gap-3 px-4 pt-2 font-thai text-ink">
    <div className="flex items-center justify-between gap-2 px-1">
      <div><p className="text-sm leading-[23px] text-ink-muted">สวัสดี {scenario === 'new' ? 'Nattawut' : 'สมชาย'}</p>
        <h1 className="text-2xl leading-8 font-semibold tracking-[-.01em]">{dueCount ? `มีของต้องคืน ${dueCount} รายการ` : 'วันนี้ไม่มีของต้องคืน'}</h1>
      </div>
      <MemberOriginLink to={`/member/reliability-score${scoreQuery}`} aria-label={`คะแนนความน่าเชื่อถือ ${score.score.toFixed(1)} จาก 5`}
        className="tap inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-frost px-3 text-sm font-semibold">
        <ShieldCheck aria-hidden size={16} />{score.score.toFixed(1)}
      </MemberOriginLink>
    </div>

    <div className="mt-1 flex items-center gap-2 px-1">
      <h2 className={sectionTitle}>ของที่ต้องคืน</h2><span className={countClass}>{dueCount}</span>
      <Link to="/member/borrowings" className={cn(headingLink, 'ml-auto')}>ดูทั้งหมด <ChevronRight aria-hidden size={16} /></Link>
    </div>
    {loans.length ? <DueLoanCarousel loans={loans} /> : <p className="rounded-[28px] bg-white px-5 py-6 text-center text-sm text-ink-muted">ยังไม่มีอุปกรณ์ที่ต้องคืน</p>}

    <WeeklyAgenda entries={agenda} />

    <section aria-labelledby="home-todo-title" className="mt-[18px] grid gap-3">
      <div className="flex items-center gap-2 px-1">
        <h2 id="home-todo-title" className={sectionTitle}>ต้องทำ</h2><span className={countClass}>{todo.length}</span>
        <Link to={requestsPath} className={cn(headingLink, 'ml-auto')}>ดูทั้งหมด <ChevronRight aria-hidden size={16} /></Link>
      </div>
      <div className="rounded-[28px] bg-white px-4 py-1.5">
        {todo.length ? todo.slice(0, 3).map(item => {
          const row = 'tap flex w-full items-center gap-3 py-3 text-left not-last:border-b not-last:border-[#eef0f5]'
          const contents = <>
            <span aria-hidden className={cn('w-1 shrink-0 self-stretch rounded-full', item.dot)} />
            <span className="min-w-0 flex-1"><strong className="block text-[15px] leading-[21px] font-semibold">{item.title}</strong>
              <small className="mt-0.5 block text-xs leading-[19px] text-ink-muted">{item.note}</small></span>
            <span className={cn('rounded-full px-2.5 py-1 text-xs font-semibold', item.chip)}>{item.badge}</span>
          </>
          return 'to' in item && typeof item.to === 'string'
            ? <MemberOriginLink key={item.id} to={item.to} className={row}>{contents}</MemberOriginLink>
            : <button key={item.id} type="button" className={row} aria-haspopup="dialog" onClick={() => {
              setSample(item)
              sampleDialog.current?.showModal()
            }}>{contents}</button>
        }) : <p className="py-4 text-sm text-ink-muted">ไม่มีรายการที่ต้องทำ</p>}
      </div>
    </section>
    <dialog ref={sampleDialog} className="member-request-dialog" aria-labelledby="home-sample-todo-title">
      <p className="text-xs font-semibold text-ink-muted">ข้อมูลตัวอย่าง</p>
      <h2 id="home-sample-todo-title">{sample?.title}</h2>
      <p>{sample?.note}</p>
      <form method="dialog" className="member-flow-actions"><button>ปิด</button></form>
    </dialog>
  </div>
}
