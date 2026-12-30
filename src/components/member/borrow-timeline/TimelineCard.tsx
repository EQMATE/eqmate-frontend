import {
  ArrowRight,
  CalendarDays,
  Check,
  ChevronRight,
  CircleX,
  Clock,
  Hourglass,
  MapPin,
  Pencil,
  TriangleAlert,
  X,
} from 'lucide-react'
import StatusBadge from '../StatusBadge'
import MemberOriginLink from '../MemberOriginLink'
import { cn } from '../../../utils/cn'
import { dateLabel, dateLocale } from './timeline-rows'
import type { Tab, Tone, TimelineRow } from './timeline-rows'

const badges: Record<Tone, { Icon: typeof Check; className: string }> = {
  ready: { Icon: Check, className: 'bg-[#e2f3e6] text-[#1c6b36]' },
  warning: { Icon: TriangleAlert, className: 'bg-[#fff0d4] text-[#8a5300]' },
  rejected: { Icon: CircleX, className: 'bg-[#ffe3e1] text-[#a8231e]' },
  pending: { Icon: Hourglass, className: 'bg-[#f0f2f8] text-[#5b6478]' },
  due: { Icon: Clock, className: 'bg-accent-soft text-accent-strong' },
}

export default function TimelineCard({
  row,
  tab,
  showDate,
  last,
  historySearch,
  onCancel,
  calendar = false,
}: {
  row: TimelineRow
  tab: Tab
  showDate: boolean
  last: boolean
  historySearch: string
  onCancel: (row: TimelineRow) => void
  calendar?: boolean
}) {
  const { Icon, className } = badges[row.tone]
  const today =
    dateLabel(row.date, { dateStyle: 'short' }) ===
    new Intl.DateTimeFormat(dateLocale, { dateStyle: 'short', timeZone: 'Asia/Bangkok' }).format()
  const state = { historySearch: historySearch ? `?${historySearch}` : '' }
  const pending = tab === 'requests' && row.tone === 'pending'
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
              <strong className={cn('text-[27px] leading-8', pending && 'text-accent')}>
                {Number(row.date.slice(-2))}
              </strong>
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
          {pending ? (
            <StatusBadge label={row.status} />
          ) : (
            <span
              className={cn(
                'inline-flex min-h-6 items-center gap-1 rounded-full px-2 text-xs font-semibold',
                className,
              )}
            >
              <Icon size={12} aria-hidden />
              {row.status}
            </span>
          )}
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
            rejected ? 'bg-[#fff1f0]' : pending ? 'bg-accent-soft' : 'bg-[#f2f4fa]',
          )}
        >
          <span
            className={cn(
              'grid size-9 shrink-0 place-items-center self-start rounded-xl',
              pending ? 'bg-accent text-white' : 'bg-white',
              !pending && (rejected ? 'text-[#a8231e]' : 'text-accent'),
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
          {pending && (
            <span className="shrink-0 rounded-full bg-white px-2 py-1 text-[13px] font-semibold text-accent-strong">
              {days} วัน
            </span>
          )}
        </div>
        {row.note && <p className="-mt-1 px-1 text-xs text-ink-muted">{row.note}</p>}
        {row.cancellableRequest && row.editTo ? (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() => onCancel(row)}
              className="tap flex min-h-[50px] items-center justify-center gap-1.5 rounded-full px-1 text-center text-sm font-semibold ring-[1.5px] ring-inset ring-[#d4d9ee]"
            >
              <X size={15} aria-hidden />
              ยกเลิกคำขอ
            </button>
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
