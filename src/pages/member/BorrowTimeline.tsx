import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ArrowRight, CalendarDays, Check, ChevronDown, ChevronRight, CircleX, Clock, Hourglass, MapPin, Search, TriangleAlert } from 'lucide-react'
import MemberOriginLink from '../../components/member/MemberOriginLink'
import { getDueLoans } from '../../features/borrowing/home-summary'
import { approvedQuantity, getActivities, getRequestLocation } from '../../features/borrowing/tracking'
import { getEquipment } from '../../features/equipment/catalog'
import { cancellationHistoryFilter, getReturnHistory, returnSummary } from '../../features/returns/return-history'
import { cn } from '../../utils/cn'

const groups = {
  requests: ['ทั้งหมด', 'อนุมัติแล้ว', 'รออนุมัติ', 'ปฏิเสธ'],
  current: ['ทั้งหมด', 'ต้องคืน', 'รอ Staff'],
  history: ['ทั้งหมด', 'คืนครบแล้ว', 'คืนล่าช้า', 'มีปัญหา'],
} as const
const tabs = [
  ['requests', 'คำขอ'],
  ['current', 'กำลังยืม'],
  ['history', 'ประวัติ'],
] as const
const badges = {
  ready: { Icon: Check, className: 'bg-[#e2f3e6] text-[#1c6b36]' },
  warning: { Icon: TriangleAlert, className: 'bg-[#fff0d4] text-[#8a5300]' },
  rejected: { Icon: CircleX, className: 'bg-[#ffe3e1] text-[#a8231e]' },
  pending: { Icon: Hourglass, className: 'bg-[#f0f2f8] text-[#5b6478]' },
  due: { Icon: Clock, className: 'bg-accent-soft text-accent-strong' },
}
type Tab = keyof typeof groups
type Schedule = { date: string; time: string }
type TimelineRow = {
  id: string
  title: string
  subtitle: string
  stages: readonly string[]
  status: string
  tone: keyof typeof badges
  items: { name: string; quantity: number; rejected?: boolean }[]
  pickup?: Schedule
  end: Schedule
  date: string
  detail: string
  location?: string
  action?: { label: string; to: string }
  note?: string
}
const dateLocale = 'th-TH'
const timeZone = 'UTC'
const months = Array.from({ length: 12 }, (_, month) =>
  new Intl.DateTimeFormat(dateLocale, { month: 'short', timeZone }).format(Date.UTC(2026, month)),
)
const bookingDay = (day: number) => `2026-11-${String(day).padStart(2, '0')}`

function dateLabel(date: string, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat(dateLocale, { ...options, timeZone }).format(new Date(date))
}

function timelineRows(scenario: string | null): Record<Tab, TimelineRow[]> {
  const activities = getActivities()
  const loans = getDueLoans(activities)
  const history = scenario === 'no-returns' ? [] : getReturnHistory()
  const query = scenario ? `?case=${encodeURIComponent(scenario)}` : ''
  const rows: Record<Tab, TimelineRow[]> = { requests: [], current: [], history: [] }

  for (const activity of activities) {
    for (const request of activity.requests) {
      const first = request.items[0]
      if (!first) continue
      const detail = `/member/borrowings/${request.id}${query}`
      const pickup = { date: bookingDay(first.day), time: first.start }
      const end = { date: bookingDay(request.returnDay ?? first.returnDay ?? first.day), time: first.end }
      const items = request.items.map(item => ({
        name: getEquipment(item.equipmentId)?.name ?? item.equipmentId, quantity: item.quantity,
        rejected: request.approved?.[item.equipmentId] === 0,
      }))
      const base = {
        id: request.id, title: activity.title, items, pickup, end, detail, location: getRequestLocation(request),
        subtitle: [request.club, request.rejectionReason, `อุปกรณ์ ${items.length} รายการ`].filter(Boolean).join(' · '),
      }
      const loan = loans.find(entry => entry.id === request.id)
      if (loan) {
        rows.current.push({ ...base, date: end.date, stages: [loan.pendingInspection ? 'รอ Staff' : 'ต้องคืน'],
          status: loan.pendingInspection ? 'รอ Staff ตรวจรับ' : 'ต้องคืน', tone: loan.pendingInspection ? 'warning' : 'due',
          action: { label: loan.pendingInspection ? 'ดูใบคืน' : 'คืนของ', to: loan.returnTo + query },
        })
        continue
      }
      if (request.cancellation) continue
      const pending = request.status === 'รออนุมัติ' || request.status === 'รอพิจารณาการแก้ไข'
      const rejected = request.status === 'ถูกปฏิเสธ'
      const partial = request.status === 'อนุมัติบางส่วน'
      if (!pending && !rejected && !partial && request.status !== 'รอรับอุปกรณ์') continue
      rows.requests.push({ ...base, date: pickup.date,
        stages: [pending ? 'รออนุมัติ' : rejected ? 'ปฏิเสธ' : 'อนุมัติแล้ว'],
        status: partial ? `อนุมัติ ${approvedQuantity(request)} จาก ${request.items.reduce((sum, item) => sum + item.quantity, 0)} ชิ้น`
          : pending ? request.status : rejected ? 'ปฏิเสธ' : 'พร้อมรับ',
        tone: partial ? 'warning' : pending ? 'pending' : rejected ? 'rejected' : 'ready',
        action: partial || rejected ? { label: partial ? 'ดูชิ้นที่ได้' : 'เลือกวันใหม่', to: detail } : undefined,
        note: request.pickupUntil ? `รับของภายใน ${request.pickupUntil} น.` : undefined,
      })
    }
  }

  for (const record of history) {
    const summary = returnSummary(record)
    const [day, month, year, , time] = record.returnedAt.split(' ')
    const date = `${Number(year) - 543}-${String(months.indexOf(month) + 1).padStart(2, '0')}-${day.padStart(2, '0')}`
    if (!Number.isFinite(Date.parse(date))) continue
    const detail = `/member/borrowings/${record.requestId}/return${query}`
    const request = activities.flatMap(activity => activity.requests).find(entry => entry.id === record.requestId)
    const first = request?.items[0]
    rows.history.push({ id: record.requestId, title: record.title, date, detail,
      subtitle: `${record.club} · คืน ${summary.returned}/${summary.received} ชิ้น`,
      items: record.items.map(item => ({ name: item.name, quantity: item.returned })),
      pickup: first ? { date: bookingDay(first.day), time: first.start } : undefined, end: { date, time },
      stages: [...(summary.complete ? ['คืนครบแล้ว'] : []), ...(record.late ? ['คืนล่าช้า'] : []), ...(summary.hasIssue ? ['มีปัญหา'] : [])],
      status: summary.hasIssue ? 'รอตรวจสอบปัญหา' : record.late ? 'คืนล่าช้า' : summary.complete ? 'คืนครบแล้ว' : 'คืนบางส่วน',
      tone: summary.hasIssue ? 'warning' : record.late ? 'rejected' : summary.complete ? 'ready' : 'pending',
      action: { label: summary.hasIssue ? 'ดูผลตรวจ / อุทธรณ์' : 'ใบรับคืน', to: detail },
    })
  }

  rows.requests.sort((a, b) => a.date.localeCompare(b.date) || (a.pickup?.time ?? '').localeCompare(b.pickup?.time ?? ''))
  rows.history.sort((a, b) => b.date.localeCompare(a.date))
  return rows
}

const smallButton = 'tap inline-flex h-11 items-center justify-center gap-1.5 rounded-full bg-white px-3 text-sm font-semibold text-accent ring-1 ring-inset ring-[#d4d9ee]'

export default function BorrowTimeline() {
  const [params, setParams] = useSearchParams()
  const [showSearch, setShowSearch] = useState(params.has('q'))
  const [showCalendar, setShowCalendar] = useState(false)
  const currentTab = params.get('tab')
  const tab: Tab = currentTab === 'current' || currentTab === 'history' ? currentTab : 'requests'
  const rows = timelineRows(params.get('case'))
  const status = params.get('status') ?? 'ทั้งหมด'
  const dateParam = params.get('day') ?? ''
  const day = /^\d{4}-\d{2}-\d{2}$/.test(dateParam) && Number.isFinite(Date.parse(dateParam)) ? dateParam : ''
  const query = params.get('q') ?? ''
  const term = query.trim().toLowerCase()
  const calendarDate = new Date(day || rows[tab][0]?.date || bookingDay(1))
  const month = calendarDate.getUTCMonth()
  const year = calendarDate.getUTCFullYear()
  const monthStart = new Date(Date.UTC(year, month, 1))
  const monthLength = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
  const visible = rows[tab].filter(row => (status === 'ทั้งหมด' || row.stages.includes(status))
    && (!day || row.date === day)
    && [row.id, row.title, row.subtitle, ...row.items.map(item => item.name)].some(value => value.toLowerCase().includes(term)))

  function update(values: Record<string, string>) {
    setParams(previous => {
      const next = new URLSearchParams(previous)
      for (const [key, value] of Object.entries(values)) {
        if (value) next.set(key, value)
        else next.delete(key)
      }
      return next
    }, { replace: true, preventScrollReset: true })
  }

  return <section className="mx-auto grid w-full max-w-[560px] gap-3 px-4 pt-2 font-thai text-ink">
    <header className="flex items-center gap-2 px-1">
      <h1 className="flex-1 text-[25px] leading-8 font-bold">การยืมของฉัน</h1>
      <button type="button" className={cn(smallButton, (day || showCalendar) && 'bg-accent text-white')} aria-expanded={showCalendar}
        onClick={() => setShowCalendar(open => !open)}><CalendarDays size={16} aria-hidden />{day ? dateLabel(day, { day: 'numeric', month: 'short' }) : 'วันที่'}</button>
      <button type="button" className={cn(smallButton, 'w-11 px-0')} aria-label="ค้นหา" aria-expanded={showSearch} onClick={() => setShowSearch(open => !open)}><Search size={16} aria-hidden /></button>
    </header>
    {showSearch && <div className="member-search">
      <input type="search" aria-label="ค้นหาการยืม" placeholder="ชื่ออุปกรณ์ กิจกรรม หรือเลข TX" value={query} onChange={event => update({ q: event.target.value })} />
      {query && <button type="button" aria-label="ล้างคำค้น" onClick={() => update({ q: '' })}><CircleX size={17} /></button>}
    </div>}
    {showCalendar && <div className="grid gap-2 rounded-[24px] bg-white p-4 text-sm">
      <div className="flex items-center justify-between gap-2">
        <strong>{dateLabel(monthStart.toISOString().slice(0, 10), { month: 'long', year: 'numeric' })}</strong>
        {day && <button type="button" className="min-h-8 text-accent" onClick={() => update({ day: '' })}>ล้างวันที่</button>}
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {['จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส', 'อา'].map(label => <span key={label} className="text-xs text-ink-muted">{label}</span>)}
        {Array.from({ length: (monthStart.getUTCDay() + 6) % 7 }, (_, index) => <span key={`blank-${index}`} />)}
        {Array.from({ length: monthLength }, (_, index) => {
          const date = new Date(Date.UTC(year, month, index + 1)).toISOString().slice(0, 10)
          const hasRows = rows[tab].some(row => row.date === date)
          return <button key={date} type="button" aria-label={dateLabel(date, { dateStyle: 'long' })} aria-pressed={date === day}
            className={cn('tap grid h-10 place-content-center rounded-xl', date === day ? 'bg-accent text-white' : hasRows ? 'bg-accent-soft font-semibold text-accent-strong' : 'text-ink-muted')}
            onClick={() => { update({ day: date === day ? '' : date }); setShowCalendar(false) }}>{index + 1}</button>
        })}
      </div>
    </div>}
    <div role="group" aria-label="ประเภทการยืม" className="mt-0.5 grid h-14 grid-cols-3 rounded-full bg-white/60 p-1">
      {tabs.map(([key, label]) => <button key={key} type="button" aria-pressed={tab === key}
        className={cn('tap flex items-center justify-center gap-1.5 rounded-full text-sm font-bold', tab === key && 'bg-accent text-white shadow-[0_6px_14px_#4f46e538]')}
        onClick={() => update({ tab: key === 'requests' ? '' : key, status: '', day: '' })}>
        {label} <span className={cn('rounded-full px-1.5 py-0.5 text-[11px]', tab === key ? 'bg-white/20' : 'bg-white text-ink-muted')}>{rows[key].length}</span>
      </button>)}
    </div>
    <div role="group" aria-label="สถานะการยืม" className="mt-0.5 flex gap-1.5 overflow-x-auto">
      {groups[tab].map((label, index) => <button key={label} type="button" aria-pressed={label === status}
        className={cn('tap flex h-10 shrink-0 items-center gap-1 rounded-full px-2.5 text-[13px] font-semibold ring-1 ring-inset', label === status ? 'bg-accent-soft text-accent-strong ring-accent' : 'bg-white/70 ring-[#d4d9ee]')}
        onClick={() => update({ status: index ? label : '' })}>{label}<span className={cn('text-xs', label === status ? 'text-accent' : 'text-[#737e96]')}>{index ? rows[tab].filter(row => row.stages.includes(label)).length : rows[tab].length}</span>
      </button>)}
    </div>
    <div className="grid gap-3">
      {visible.map((row, index) => <TimelineCard key={row.id} row={row} tab={tab} showDate={visible[index - 1]?.date !== row.date} last={index === visible.length - 1} historySearch={params.toString()} />)}
      {!visible.length && <p role="status" className="rounded-[24px] bg-white p-6 text-center text-sm text-ink-muted">ไม่พบรายการ{term ? 'ที่ค้นหา' : 'ในสถานะนี้'}</p>}
    </div>
    {tab === 'history' && <MemberOriginLink className="justify-self-start p-1 text-sm text-accent underline" to={{ search: new URLSearchParams({ ...Object.fromEntries(params), filter: cancellationHistoryFilter }).toString() }} state={{ historySearch: params.toString() }}>{cancellationHistoryFilter}</MemberOriginLink>}
  </section>
}

function TimelineCard({ row, tab, showDate, last, historySearch }: { row: TimelineRow; tab: Tab; showDate: boolean; last: boolean; historySearch: string }) {
  const [expanded, setExpanded] = useState(false)
  const { Icon, className } = badges[row.tone]
  const today = dateLabel(row.date, { dateStyle: 'short' }) === new Intl.DateTimeFormat(dateLocale, { dateStyle: 'short', timeZone: 'Asia/Bangkok' }).format()
  const state = { historySearch: historySearch ? `?${historySearch}` : '' }
  const schedule = [
    { label: tab === 'requests' ? 'รับของ' : 'รับเมื่อ', entry: row.pickup },
    { label: tab === 'requests' ? 'คืนของ' : tab === 'current' ? 'ต้องคืน' : 'คืนเมื่อ', entry: row.end },
  ]

  return <div className="grid grid-cols-[60px_minmax(0,1fr)] gap-2.5">
    <div aria-hidden="true" className="flex flex-col items-center">
      {showDate && <div className={cn('flex w-full flex-col items-center rounded-[18px] py-2 text-xs leading-[18px]', today ? 'bg-accent-soft text-accent-strong ring-1 ring-inset ring-[#a5b4fc]' : 'bg-white')}>
        <span className="font-semibold">{dateLabel(row.date, { weekday: 'long' }).replace('วัน', '').replace('พฤหัสบดี', 'พฤหัส')}</span>
        <strong className="text-[27px] leading-8">{Number(row.date.slice(-2))}</strong>
        <span>{dateLabel(row.date, { month: 'short' })}</span>
      </div>}
      {showDate && today && <span className="mt-1.5 rounded-full bg-accent px-2 py-0.5 text-xs text-white">วันนี้</span>}
      {!last && <span className="mt-1.5 -mb-3.5 w-0.5 flex-1 rounded bg-accent/22" />}
    </div>
    <article className={cn('grid min-w-0 gap-3 rounded-[24px] bg-white p-3.5 shadow-[0_8px_20px_#1e28640f]', today && 'ring-1 ring-[#a5b4fc]')}>
      <div className="flex items-center justify-between gap-2">
        <span className={cn('inline-flex min-h-6 items-center gap-1 rounded-full px-2 text-xs font-semibold', className)}><Icon size={12} aria-hidden />{row.status}</span>
        <span className="shrink-0 text-xs text-ink-muted">{row.id}</span>
      </div>
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <h2 className="text-base leading-[22px] font-bold"><MemberOriginLink to={row.detail} state={state}>{row.title}</MemberOriginLink></h2>
          <p className="line-clamp-2 text-[13px] leading-5 text-ink-muted">{row.subtitle}</p>
        </div>
        <button type="button" aria-label={`${expanded ? 'ซ่อน' : 'ดู'}รายการอุปกรณ์ ${row.title}`} aria-expanded={expanded}
          className={cn('tap grid size-10 shrink-0 place-items-center rounded-full', expanded ? 'bg-accent text-white' : 'bg-accent-soft text-accent')}
          onClick={() => setExpanded(value => !value)}><ChevronDown size={17} aria-hidden className={expanded ? 'rotate-180' : undefined} /></button>
      </div>
      {expanded && <ul className="divide-y divide-[#dfe3f1] rounded-2xl bg-[#f2f4fa] px-3 text-sm">
        {row.items.map((item, index) => <li key={index} className={cn('flex justify-between gap-2 py-2', item.rejected && 'text-[#a8231e]')}>
          <span>{item.name}{item.rejected && ' (ไม่อนุมัติ)'}</span><span>×{item.quantity}</span>
        </li>)}
      </ul>}
      {row.location && <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(row.location)}`} target="_blank" rel="noreferrer"
        className="tap flex items-center gap-2.5 rounded-2xl p-2.5 ring-1 ring-inset ring-[#dce1f1]">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent"><MapPin size={15} aria-hidden /></span>
        <span className="min-w-0 flex-1"><small className="block text-[11px] text-ink-muted">{tab === 'requests' ? 'จุดรับของ' : 'จุดคืนของ'}</small><strong className="block text-sm leading-[18px]">{row.location}</strong></span>
        <span className="flex shrink-0 items-center gap-0.5 text-[13px] font-semibold text-accent">แผนที่ <ChevronRight size={15} aria-hidden /></span>
      </a>}
      <div className="grid grid-cols-[1fr_minmax(24px,60px)_1fr] items-center rounded-2xl bg-[#f2f4fa] px-3 py-2.5">
        {schedule.map(({ label, entry }, index) => <div key={label} className={index ? 'col-start-3 row-start-1 text-right' : 'col-start-1 row-start-1'}>
          <span className="block text-[11px] text-ink-muted">{label}</span><strong className="block text-[15px]">{entry ? `${entry.time} น.` : '—'}</strong>
          {entry && <span className="block text-[11px] text-ink-muted">{dateLabel(entry.date, { weekday: 'short', day: 'numeric', month: 'short' })}</span>}
        </div>)}
        <span aria-hidden className="col-start-2 row-start-1 flex items-center gap-1 text-accent before:flex-1 before:border-t-2 before:border-dashed before:border-[#c4cbed] after:flex-1 after:border-t-2 after:border-dashed after:border-[#c4cbed]"><ArrowRight size={13} /></span>
      </div>
      {row.note && <p className="text-xs text-ink-muted">{row.note}</p>}
      {row.action && <MemberOriginLink to={row.action.to} state={state} className="tap flex h-[52px] items-center justify-between rounded-full py-1 pl-5 pr-1.5 text-sm font-semibold text-accent-strong ring-1 ring-inset ring-[#a5b4fc]">
        {row.action.label}<span className="grid size-10 place-items-center rounded-full bg-accent text-white"><ArrowRight size={16} aria-hidden /></span>
      </MemberOriginLink>}
    </article>
  </div>
}
