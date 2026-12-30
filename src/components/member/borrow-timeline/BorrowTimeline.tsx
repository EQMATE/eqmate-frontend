import PendingRequestCancelSheet from '../../../features/borrowing/components/PendingRequestCancelSheet'
import { CancellationUndo } from '../../../features/borrowing/components/PendingRequestTicket'
import {
  cancelPendingRequest,
  pendingUndoWindow,
  undoPendingCancellation,
} from '../../../features/borrowing/request-changes'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CalendarDays, CircleX, List, Search } from 'lucide-react'
import MemberOriginLink from '../MemberOriginLink'
import { cancellationHistoryFilter } from '../../../features/returns/return-history'
import { cn } from '../../../utils/cn'
import TimelineCalendar from './TimelineCalendar'
import TimelineCard from './TimelineCard'
import { bookingDay, calendarKinds, dateLabel, groups, tabs, timelineRows } from './timeline-rows'
import type { Tab, TimelineRow } from './timeline-rows'

const smallButton =
  'tap inline-flex h-11 items-center justify-center gap-1.5 rounded-full text-sm font-semibold'
const lightButton = 'bg-white text-accent ring-1 ring-inset ring-[#d4d9ee]'

export default function BorrowTimeline() {
  const [params, setParams] = useSearchParams()
  const [showSearch, setShowSearch] = useState(params.has('q'))
  const [selected, setSelected] = useState<TimelineRow>()
  const [cancelError, setCancelError] = useState('')
  const [recent, setRecent] = useState<{ id: string; revision: number; at: number }>()

  useEffect(() => {
    if (!recent) return
    const timer = window.setTimeout(
      () => setRecent(undefined),
      recent.at + pendingUndoWindow - Date.now(),
    )
    return () => window.clearTimeout(timer)
  }, [recent])

  function confirmCancellation(reason: string) {
    const request = selected?.cancellableRequest
    if (!request) return
    const revision = request.revision ?? 0
    try {
      const at = cancelPendingRequest(request.id, revision, reason)
      setRecent({ id: request.id, revision: revision + 1, at })
      setSelected(undefined)
      setCancelError('')
    } catch {
      setCancelError('บันทึกการยกเลิกไม่ได้ กรุณาเปิดข้อมูลล่าสุดแล้วลองอีกครั้ง')
    }
  }

  function undo() {
    if (!recent || Date.now() >= recent.at + pendingUndoWindow) return
    try {
      undoPendingCancellation(recent.id, recent.revision, recent.at)
      setCancelError('')
    } catch {
      setCancelError('เลิกทำไม่ได้ กรุณาเปิดข้อมูลล่าสุด')
    }
    setRecent(undefined)
  }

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
          <TimelineCalendar calendarDay={calendarDay} calendarRows={calendarRows} update={update} />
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
                onCancel={setSelected}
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
                onCancel={setSelected}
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
      {selected?.cancellableRequest && (
        <PendingRequestCancelSheet
          request={selected.cancellableRequest}
          activityTitle={selected.title}
          onClose={() => {
            setSelected(undefined)
            setCancelError('')
          }}
          onConfirm={confirmCancellation}
          error={cancelError}
        />
      )}
      {!selected && recent && (
        <div className="fixed inset-x-0 bottom-[calc(104px+env(safe-area-inset-bottom))] z-40 mx-auto w-fit">
          <CancellationUndo onUndo={undo} />
        </div>
      )}
      {!selected && cancelError && (
        <p role="alert" className="text-tone-danger">
          {cancelError}
        </p>
      )}
    </section>
  )
}
