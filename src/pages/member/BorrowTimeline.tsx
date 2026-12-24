import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  ArrowRight,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleX,
  Clock,
  Hourglass,
  List,
  MapPin,
  Pencil,
  Search,
  TriangleAlert,
  X,
} from 'lucide-react'
import MemberOriginLink from '../../components/member/MemberOriginLink'
import { getDueLoans } from '../../features/borrowing/home-summary'
import {
  approvedQuantity,
  canChangeRequest,
  getActivities,
  getRequestLocation,
} from '../../features/borrowing/tracking'
import { getEquipment } from '../../features/equipment/catalog'
import {
  cancellationHistoryFilter,
  getReturnHistory,
  returnSummary,
} from '../../features/returns/return-history'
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
  items: { name: string; quantity: number }[]
  pickup?: Schedule
  end: Schedule
  date: string
  detail: string
  location?: string
  action?: { label: string; to: string }
  note?: string
  reason?: string
  cancelTo?: string
  editTo?: string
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
      const end = {
        date: bookingDay(request.returnDay ?? first.returnDay ?? first.day),
        time: first.end,
      }
      const items = request.items.map((item) => ({
        name: getEquipment(item.equipmentId)?.name ?? item.equipmentId,
        quantity: item.quantity,
      }))
      const base = {
        id: request.id,
        title: activity.title,
        items,
        pickup,
        end,
        detail,
        location: getRequestLocation(request),
        subtitle: `${request.club} · ${items.map((item) => `${item.name} ×${item.quantity}`).join(', ')}`,
      }
      const loan = loans.find((entry) => entry.id === request.id)
      if (loan) {
        rows.current.push({
          ...base,
          date: end.date,
          stages: [loan.pendingInspection ? 'รอ Staff' : 'ต้องคืน'],
          status: loan.pendingInspection ? 'รอ Staff ตรวจรับ' : 'ต้องคืน',
          tone: loan.pendingInspection ? 'warning' : 'due',
          action: { label: loan.pendingInspection ? 'ดูใบคืน' : 'คืนของ', to: loan.returnTo + query },
        })
        continue
      }
      if (request.cancellation) continue
      const pending = request.status === 'รออนุมัติ' || request.status === 'รอพิจารณาการแก้ไข'
      const rejected = request.status === 'ถูกปฏิเสธ'
      const partial = request.status === 'อนุมัติบางส่วน'
      if (!pending && !rejected && !partial && request.status !== 'รอรับอุปกรณ์') continue
      const canChange = canChangeRequest(request)
      rows.requests.push({
        ...base,
        date: pickup.date,
        stages: [pending ? 'รออนุมัติ' : rejected ? 'ปฏิเสธ' : 'อนุมัติแล้ว'],
        status: partial
          ? `อนุมัติ ${approvedQuantity(request)} จาก ${request.items.reduce((sum, item) => sum + item.quantity, 0)} ชิ้น`
          : pending
            ? request.status
            : rejected
              ? 'ปฏิเสธ'
              : 'พร้อมรับ',
        tone: partial ? 'warning' : pending ? 'pending' : rejected ? 'rejected' : 'ready',
        action: rejected
          ? { label: 'เลือกวันใหม่', to: detail }
          : partial
            ? { label: 'ดูอุปกรณ์ที่ได้รับ', to: detail }
            : undefined,
        reason: rejected ? request.rejectionReason : partial ? request.approvalNote : undefined,
        cancelTo:
          pending && canChange
            ? `/member/borrowings/${request.id}/cancel?sheet=1${query.replace('?', '&')}`
            : undefined,
        editTo: pending && canChange ? `/member/borrowings/${request.id}/edit${query}` : undefined,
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
    const request = activities
      .flatMap((activity) => activity.requests)
      .find((entry) => entry.id === record.requestId)
    const first = request?.items[0]
    rows.history.push({
      id: record.requestId,
      title: record.title,
      date,
      detail,
      subtitle: `${record.club} · คืน ${summary.returned}/${summary.received} ชิ้น`,
      items: record.items.map((item) => ({ name: item.name, quantity: item.returned })),
      pickup: first ? { date: bookingDay(first.day), time: first.start } : undefined,
      end: { date, time },
      stages: [
        ...(summary.complete ? ['คืนครบแล้ว'] : []),
        ...(record.late ? ['คืนล่าช้า'] : []),
        ...(summary.hasIssue ? ['มีปัญหา'] : []),
      ],
      status: summary.hasIssue
        ? 'รอตรวจสอบปัญหา'
        : record.late
          ? 'คืนล่าช้า'
          : summary.complete
            ? 'คืนครบแล้ว'
            : 'คืนบางส่วน',
      tone: summary.hasIssue
        ? 'warning'
        : record.late
          ? 'rejected'
          : summary.complete
            ? 'ready'
            : 'pending',
      action: { label: summary.hasIssue ? 'ดูผลตรวจ / อุทธรณ์' : 'ใบรับคืน', to: detail },
    })
  }

  rows.requests.sort(
    (a, b) =>
      a.date.localeCompare(b.date) || (a.pickup?.time ?? '').localeCompare(b.pickup?.time ?? ''),
  )
  rows.history.sort((a, b) => b.date.localeCompare(a.date))
  return rows
}

const calendarKinds = [
  ['requests', 'วันรับของ', 'bg-accent'],
  ['current', 'วันต้องคืน', 'bg-[#f08a24]'],
  ['history', 'คืนแล้ว', 'bg-[#b4bacb]'],
] as const

const smallButton =
  'tap inline-flex h-11 items-center justify-center gap-1.5 rounded-full text-sm font-semibold'
const lightButton = 'bg-white text-accent ring-1 ring-inset ring-[#d4d9ee]'

export default function BorrowTimeline() {
  const [params, setParams] = useSearchParams()
  const [showSearch, setShowSearch] = useState(params.has('q'))
  const showCalendar = params.get('calendar') === '1'
  const currentTab = params.get('tab')
  const tab: Tab = currentTab === 'current' || currentTab === 'history' ? currentTab : 'requests'
  const rows = timelineRows(params.get('case'))
  const status = params.get('status') ?? 'ทั้งหมด'
  const dateParam = params.get('day') ?? ''
  const day =
    /^\d{4}-\d{2}-\d{2}$/.test(dateParam) && Number.isFinite(Date.parse(dateParam)) ? dateParam : ''
  const query = params.get('q') ?? ''
  const term = query.trim().toLowerCase()
  const calendarDayParam = params.get('calendarDay') ?? ''
  const calendarDay =
    /^\d{4}-\d{2}-\d{2}$/.test(calendarDayParam) && Number.isFinite(Date.parse(calendarDayParam))
      ? calendarDayParam
      : day || rows[tab][0]?.date || bookingDay(1)
  const calendarDate = new Date(calendarDay)
  const month = calendarDate.getUTCMonth()
  const year = calendarDate.getUTCFullYear()
  const monthStart = new Date(Date.UTC(year, month, 1))
  const monthLength = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
  const matchesSearch = (row: TimelineRow) =>
    [row.id, row.title, row.subtitle, ...row.items.map((item) => item.name)].some((value) =>
      value.toLowerCase().includes(term),
    )
  const calendarRows = calendarKinds.flatMap(([kind]) =>
    rows[kind]
      .filter(
        (row) => (kind !== 'current' || !row.stages.includes('รอ Staff')) && matchesSearch(row),
      )
      .map((row) => ({ row, kind })),
  )
  const calendarVisible = calendarRows.filter(({ row }) => row.date === calendarDay)
  const visible = rows[tab].filter(
    (row) =>
      (status === 'ทั้งหมด' || row.stages.includes(status)) &&
      (!day || row.date === day) &&
      matchesSearch(row),
  )

  function update(values: Record<string, string>) {
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous)
        for (const [key, value] of Object.entries(values)) {
          if (value) next.set(key, value)
          else next.delete(key)
        }
        return next
      },
      { replace: true, preventScrollReset: true },
    )
  }

  return (
    <section className="mx-auto grid w-full max-w-[560px] gap-3.5 px-4 pt-2 font-thai text-ink">
      <header className="flex items-center gap-2 px-1">
        <h1 className="min-w-0 flex-1 text-[22px] leading-[1.33] font-semibold text-[#111827]">
          {showCalendar ? 'ปฏิทินการยืม' : 'การยืมของฉัน'}
        </h1>
        <button
          type="button"
          className={cn(smallButton, 'shrink-0 pl-3 pr-3.5', lightButton)}
          aria-expanded={showCalendar}
          onClick={() => update({ calendar: showCalendar ? '' : '1' })}
        >
          {showCalendar ? (
            <>
              <List size={16} aria-hidden />
              รายการ
            </>
          ) : (
            <>
              <CalendarDays size={16} aria-hidden />
              {day ? dateLabel(day, { day: 'numeric', month: 'short' }) : 'ปฏิทิน'}
            </>
          )}
        </button>
        <button
          type="button"
          className={cn(smallButton, lightButton, 'w-11')}
          aria-label="ค้นหา"
          aria-expanded={showSearch}
          onClick={() => setShowSearch((open) => !open)}
        >
          <Search size={16} aria-hidden />
        </button>
      </header>
      {showSearch && (
        <div className="member-search">
          <input
            type="search"
            aria-label="ค้นหาการยืม"
            placeholder="ชื่ออุปกรณ์ กิจกรรม หรือเลข TX"
            value={query}
            onChange={(event) => update({ q: event.target.value })}
          />
          {query && (
            <button type="button" aria-label="ล้างคำค้น" onClick={() => update({ q: '' })}>
              <CircleX size={17} />
            </button>
          )}
        </div>
      )}
      {showCalendar ? (
        <>
          <section
            aria-label="ปฏิทินการยืม"
            className="rounded-[28px] bg-white px-3 pt-3.5 pb-3 shadow-[0_14px_30px_#1e286414]"
          >
            <div className="flex items-center gap-1.5 px-0.5 pb-2">
              <button
                type="button"
                aria-label="เดือนก่อน"
                className="tap grid size-10 place-items-center rounded-full bg-[#f2f4fa] text-accent-strong"
                onClick={() =>
                  update({
                    calendarDay: new Date(Date.UTC(year, month - 1, 1)).toISOString().slice(0, 10),
                  })
                }
              >
                <ChevronLeft size={18} aria-hidden />
              </button>
              <h2 className="flex-1 text-center text-[17px] font-semibold">
                {dateLabel(monthStart.toISOString().slice(0, 10), {
                  month: 'long',
                  year: 'numeric',
                })}
              </h2>
              <button
                type="button"
                aria-label="เดือนถัดไป"
                className="tap grid size-10 place-items-center rounded-full bg-[#f2f4fa] text-accent-strong"
                onClick={() =>
                  update({
                    calendarDay: new Date(Date.UTC(year, month + 1, 1)).toISOString().slice(0, 10),
                  })
                }
              >
                <ChevronRight size={18} aria-hidden />
              </button>
            </div>
            <div className="grid grid-cols-7 gap-[3px] text-center">
              {['จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส', 'อา'].map((label) => (
                <span key={label} className="pb-1 text-xs text-[#8a93a8]">
                  {label}
                </span>
              ))}
              {Array.from({ length: (monthStart.getUTCDay() + 6) % 7 }, (_, index) => (
                <span key={index} />
              ))}
              {Array.from({ length: monthLength }, (_, index) => {
                const date = new Date(Date.UTC(year, month, index + 1)).toISOString().slice(0, 10)
                const events = calendarRows.filter(({ row }) => row.date === date)
                const selected = date === calendarDay
                return (
                  <button
                    key={date}
                    type="button"
                    aria-pressed={selected}
                    aria-label={`${dateLabel(date, { dateStyle: 'long' })} · ${events.length} รายการ`}
                    className={cn(
                      'tap flex h-11 flex-col items-center justify-center gap-[3px] rounded-[14px] text-[15px]',
                      selected
                        ? 'bg-accent font-bold text-white shadow-[0_6px_14px_#4f46e548]'
                        : events.length
                          ? 'bg-[#f5f6fb] font-semibold'
                          : 'text-[#8a93a8]',
                    )}
                    onClick={() => update({ calendarDay: date })}
                  >
                    {index + 1}
                    {events.length > 0 && (
                      <span aria-hidden className="flex gap-[3px]">
                        {calendarKinds
                          .filter(([kind]) => events.some((event) => event.kind === kind))
                          .map(([kind, , color]) => (
                            <span
                              key={kind}
                              className={cn('size-1.5 rounded-full', selected ? 'bg-white' : color)}
                            />
                          ))}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
            <div className="mt-2 flex flex-wrap gap-x-3.5 gap-y-1 border-t border-[#eef0f6] px-1.5 pt-2.5 text-xs text-ink-muted">
              {calendarKinds.map(([kind, label, color]) => (
                <span key={kind} className="inline-flex items-center gap-1.5">
                  <span aria-hidden className={cn('size-2 rounded-full', color)} />
                  {label}
                </span>
              ))}
            </div>
          </section>
          <div className="flex items-baseline justify-between gap-2 px-1 pt-1">
            <h2 className="text-lg font-semibold">
              {dateLabel(calendarDay, { weekday: 'long', day: 'numeric', month: 'short' })}
            </h2>
            {calendarVisible.length > 0 && (
              <span className="text-[13px] text-ink-muted">{calendarVisible.length} รายการ</span>
            )}
          </div>
          <div className="grid gap-3">
            {calendarVisible.map(({ row, kind }) => (
              <TimelineCard
                key={`${kind}:${row.id}`}
                row={row}
                tab={kind}
                calendar
                showDate={false}
                last
                historySearch={params.toString()}
              />
            ))}
            {!calendarVisible.length && (
              <p
                role="status"
                className="rounded-[24px] bg-white/60 px-4 py-[22px] text-center text-sm text-ink-muted"
              >
                {term ? 'ไม่พบรายการที่ค้นหา' : 'ไม่มีรายการในวันที่เลือก'}
                <br />
                <span className="text-xs">กดวันที่มีจุดสีเพื่อดูรายการ</span>
              </p>
            )}
          </div>
        </>
      ) : (
        <>
          <div
            role="group"
            aria-label="ประเภทการยืม"
            className="grid h-14 grid-cols-3 gap-1 rounded-full bg-white/60 p-1"
          >
            {tabs.map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={tab === key}
                className={cn(
                  'tap flex items-center justify-center gap-1.5 rounded-full text-[15px] font-semibold',
                  tab === key && 'bg-accent text-white shadow-[0_6px_14px_#4f46e538]',
                )}
                onClick={() => update({ tab: key === 'requests' ? '' : key, status: '', day: '' })}
              >
                {label}{' '}
                <span
                  className={cn(
                    'rounded-full px-1.5 py-0.5 text-[11px]',
                    tab === key ? 'bg-white/20' : 'bg-white text-ink-muted',
                  )}
                >
                  {rows[key].length}
                </span>
              </button>
            ))}
          </div>
          <div role="group" aria-label="สถานะการยืม" className="flex gap-1.5 overflow-x-auto">
            {groups[tab].map((label, index) => (
              <button
                key={label}
                type="button"
                aria-pressed={label === status}
                className={cn(
                  'tap flex h-10 shrink-0 items-center gap-1 rounded-full px-[11px] text-[13px] font-semibold ring-1 ring-inset',
                  label === status
                    ? 'bg-accent-soft text-accent-strong ring-[1.5px] ring-accent'
                    : 'bg-white/70 ring-[#d4d9ee]',
                )}
                onClick={() => update({ status: index ? label : '' })}
              >
                {label}
                <span
                  className={cn('text-xs', label === status ? 'text-accent' : 'text-[#737e96]')}
                >
                  {index
                    ? rows[tab].filter((row) => row.stages.includes(label)).length
                    : rows[tab].length}
                </span>
              </button>
            ))}
          </div>
          {day && (
            <button
              type="button"
              className="justify-self-start px-1 text-sm text-accent"
              onClick={() => update({ day: '' })}
            >
              ล้างวันที่
            </button>
          )}
          <div className="grid gap-3">
            {visible.map((row, index) => (
              <TimelineCard
                key={row.id}
                row={row}
                tab={tab}
                showDate={visible[index - 1]?.date !== row.date}
                last={index === visible.length - 1}
                historySearch={params.toString()}
              />
            ))}
            {!visible.length && (
              <p
                role="status"
                className="rounded-[24px] bg-white p-6 text-center text-sm text-ink-muted"
              >
                ไม่พบรายการ{term ? 'ที่ค้นหา' : 'ในสถานะนี้'}
              </p>
            )}
          </div>
          {tab === 'history' && (
            <MemberOriginLink
              className="justify-self-start p-1 text-sm text-accent underline"
              to={{
                search: new URLSearchParams({
                  ...Object.fromEntries(params),
                  filter: cancellationHistoryFilter,
                }).toString(),
              }}
              state={{ historySearch: params.toString() }}
            >
              {cancellationHistoryFilter}
            </MemberOriginLink>
          )}
        </>
      )}
    </section>
  )
}

function TimelineCard({
  row,
  tab,
  showDate,
  last,
  historySearch,
  calendar = false,
}: {
  row: TimelineRow
  tab: Tab
  showDate: boolean
  last: boolean
  historySearch: string
  calendar?: boolean
}) {
  const { Icon, className } = badges[row.tone]
  const today =
    dateLabel(row.date, { dateStyle: 'short' }) ===
    new Intl.DateTimeFormat(dateLocale, { dateStyle: 'short', timeZone: 'Asia/Bangkok' }).format()
  const state = { historySearch: historySearch ? `?${historySearch}` : '' }
  const rejected = tab === 'requests' && row.tone === 'rejected'
  const pickup = tab === 'requests' && (row.tone === 'ready' || row.tone === 'warning')
  const PanelIcon = rejected ? CircleX : pickup ? MapPin : tab === 'requests' ? CalendarDays : Clock
  const mapsUrl = row.location
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(row.location)}`
    : undefined
  const formatDay = (date: string) =>
    dateLabel(date, { weekday: 'short', day: 'numeric', month: 'short' })
  const start = row.pickup ? formatDay(row.pickup.date) : ''
  const end = formatDay(row.end.date)
  const days = row.pickup
    ? Math.round((Date.parse(row.end.date) - Date.parse(row.pickup.date)) / 86400000) + 1
    : 1
  const label = rejected
    ? 'เหตุผลจาก Staff'
    : pickup
      ? `รับที่ · ${today ? 'วันนี้' : start} ${row.pickup?.time} น.`
      : tab === 'requests'
        ? 'วันที่ขอยืม'
        : tab === 'current'
          ? 'ต้องคืนภายใน'
          : 'คืนเมื่อ'
  const description = rejected
    ? row.reason || row.status
    : pickup
      ? row.location || 'ดูจุดรับอุปกรณ์ในรายละเอียด'
      : tab === 'requests'
        ? days > 1
          ? `${start} – ${end}`
          : end
        : `${end} ${row.end.time} น.`
  const secondary = rejected
    ? 'ลองเลือกวันอื่น หรือเปลี่ยนเป็นรุ่นที่ยังว่าง'
    : pickup
      ? row.reason
      : tab === 'requests'
        ? `รับ ${row.pickup?.time} น. · คืน ${row.end.time} น.`
        : row.location
  const primary =
    'tap flex h-[52px] items-center justify-between rounded-full bg-accent py-1 pl-5 pr-1.5 text-[15px] font-semibold text-white shadow-[0_8px_18px_#4f46e548]'
  const arrow = (
    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-accent">
      <ArrowRight size={16} aria-hidden />
    </span>
  )

  return (
    <div className={cn(!calendar && 'grid grid-cols-[60px_minmax(0,1fr)] gap-2.5')}>
      {!calendar && (
        <div aria-hidden="true" className="flex flex-col items-center">
          {showDate && (
            <div
              className={cn(
                'flex w-full flex-col items-center rounded-[18px] py-2 text-xs leading-[18px]',
                today
                  ? 'bg-accent-soft text-accent-strong ring-1 ring-inset ring-[#a5b4fc]'
                  : 'bg-white',
              )}
            >
              <span className="font-semibold">
                {dateLabel(row.date, { weekday: 'long' })
                  .replace('วัน', '')
                  .replace('พฤหัสบดี', 'พฤหัส')}
              </span>
              <strong className="text-[27px] leading-8">{Number(row.date.slice(-2))}</strong>
              <span>{dateLabel(row.date, { month: 'short' })}</span>
            </div>
          )}
          {showDate && today && (
            <span className="mt-1.5 rounded-full bg-accent px-2 py-0.5 text-xs text-white">
              วันนี้
            </span>
          )}
          {!last && <span className="mt-1.5 -mb-3.5 w-0.5 flex-1 rounded bg-accent/22" />}
        </div>
      )}
      <article
        className={cn(
          'grid min-w-0 gap-3 rounded-[24px] bg-white p-3.5 shadow-[0_8px_20px_#1e28640f]',
          today && 'ring-1 ring-[#a5b4fc]',
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <span
            className={cn(
              'inline-flex min-h-6 items-center gap-1 rounded-full px-2 text-xs font-semibold',
              className,
            )}
          >
            <Icon size={12} aria-hidden />
            {row.status}
          </span>
          <MemberOriginLink
            to={row.detail}
            state={state}
            aria-label={`ดูรายละเอียด ${row.id}`}
            className="tap flex shrink-0 items-center gap-2 text-xs text-ink-muted"
          >
            {row.id}
            <ChevronRight size={16} aria-hidden className="text-[#8a93a8]" />
          </MemberOriginLink>
        </div>
        <div className="min-w-0">
          <h2 className="text-[17px] leading-[23px] font-semibold">
            <MemberOriginLink to={row.detail} state={state}>
              {row.title}
            </MemberOriginLink>
          </h2>
          <p className="mt-0.5 truncate text-[13px] leading-5 text-ink-muted">{row.subtitle}</p>
        </div>
        <div
          className={cn(
            'flex items-center gap-2.5 rounded-2xl px-3 py-2.5',
            rejected ? 'bg-[#fff1f0]' : 'bg-[#f2f4fa]',
          )}
        >
          <span
            className={cn(
              'grid size-9 shrink-0 place-items-center self-start rounded-xl bg-white',
              rejected ? 'text-[#a8231e]' : 'text-accent',
            )}
          >
            <PanelIcon size={16} aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs leading-[18px] text-ink-muted">{label}</p>
            <p className="text-[15px] leading-[21px] font-bold">{description}</p>
            {secondary && (
              <p className="mt-0.5 text-xs leading-[18px] text-ink-muted">{secondary}</p>
            )}
          </div>
          {tab === 'requests' && row.tone === 'pending' && (
            <span className="shrink-0 text-[15px] font-bold text-accent">{days} วัน</span>
          )}
        </div>
        {row.note && <p className="-mt-1 px-1 text-xs text-ink-muted">{row.note}</p>}
        {row.cancelTo && row.editTo ? (
          <div className="grid grid-cols-2 gap-2">
            <MemberOriginLink
              to={row.cancelTo}
              state={state}
              className="tap flex min-h-[50px] items-center justify-center gap-1.5 rounded-full px-1 text-center text-sm font-semibold ring-[1.5px] ring-inset ring-[#d4d9ee]"
            >
              <X size={15} aria-hidden />
              ยกเลิกคำขอ
            </MemberOriginLink>
            <MemberOriginLink
              to={row.editTo}
              state={state}
              className="tap flex min-h-[50px] items-center justify-center gap-1.5 rounded-full bg-accent px-1 text-center text-sm font-semibold text-white shadow-[0_8px_18px_#4f46e548]"
            >
              <Pencil size={14} aria-hidden />
              เลือกวันใหม่
            </MemberOriginLink>
          </div>
        ) : row.action ? (
          <MemberOriginLink to={row.action.to} state={state} className={primary}>
            {row.action.label}
            {arrow}
          </MemberOriginLink>
        ) : pickup && mapsUrl ? (
          <a href={mapsUrl} target="_blank" rel="noreferrer" className={primary}>
            ดูแผนที่{arrow}
          </a>
        ) : null}
      </article>
    </div>
  )
}
