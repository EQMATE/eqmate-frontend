import StatusBadge from '../../../components/member/StatusBadge'
import { statusPresentation } from '../status-labels'
import { ChevronRight } from 'lucide-react'
import { useState } from 'react'
import MemberOriginLink from '../../../components/member/MemberOriginLink'
import { cn } from '../../../utils/cn'
import { getEquipment } from '../../equipment/catalog'
import { matchesTab } from '../activity-preview'
import type { DueLoan } from '../home-summary'
import { bookingDate } from '../request-filters'
import { demoNow, type TrackedActivity } from '../tracking'

const agendaStyle = {
  return: { label: 'คืนของ', dot: 'bg-accent', chip: 'bg-accent-soft text-accent-strong' },
  pickup: { label: 'รับของ', dot: 'bg-[#e08a00]', chip: 'bg-tone-warning-bg text-tone-warning' },
  pending: { label: 'รออนุมัติ', dot: 'bg-[#a7aec0]', chip: 'bg-sunken text-ink-muted' },
  rejected: { label: 'ปฏิเสธ', dot: 'bg-[#d64545]', chip: 'bg-tone-danger-bg text-tone-danger' },
} as const
type AgendaKind = keyof typeof agendaStyle
type AgendaEntry = {
  id: string
  day: string
  time: string
  title: string
  subtitle: string
  kind: AgendaKind
  to: string
}

const dayMs = 86_400_000
const bangkokNow = new Date(demoNow + 7 * 3_600_000)
const today = Date.UTC(
  bangkokNow.getUTCFullYear(),
  bangkokNow.getUTCMonth(),
  bangkokNow.getUTCDate(),
)
const monday = today - ((bangkokNow.getUTCDay() + 6) % 7) * dayMs
const days = Array.from({ length: 7 }, (_, index) => new Date(monday + index * dayMs))
const dateKey = (date: Date) => date.toISOString().slice(0, 10)
const dayLabels = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.']
const fullDate = new Intl.DateTimeFormat('th-TH', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})
const weekLabel = fullDate.formatRange(days[0], days[6])
const headingLink =
  'tap inline-flex min-h-9 shrink-0 items-center gap-0.5 rounded-full bg-frost py-1 pr-2 pl-3.5 text-[13px] font-semibold text-accent-strong'
const sectionTitle = 'text-xl leading-7 font-semibold tracking-[-.01em]'

function getAgenda(loans: DueLoan[], activities: TrackedActivity[]): AgendaEntry[] {
  const returns = loans
    .filter((loan) => !loan.pendingInspection)
    .map((loan): AgendaEntry => ({
      id: loan.id,
      day: bookingDate(loan.dueDay),
      time: loan.time,
      title: 'คืน ' + loan.items.map((item) => `${item.name} ×${item.remaining}`).join(' · '),
      subtitle: `${loan.club} · ${loan.id}`,
      kind: 'return',
      to: loan.returnTo,
    }))
  const requests = activities.flatMap((activity) =>
    activity.requests.flatMap((request): AgendaEntry[] => {
      const first = request.items[0]
      if (!first || request.pickup || returns.some((entry) => entry.id === request.id)) return []

      const kind =
        request.status === 'รอรับอุปกรณ์' || request.status === 'อนุมัติบางส่วน'
          ? 'pickup'
          : matchesTab(request, 'pending')
            ? 'pending'
            : matchesTab(request, 'rejected')
              ? 'rejected'
              : undefined
      if (!kind) return []

      const itemName = getEquipment(first.equipmentId)?.name ?? activity.title
      return [
        {
          id: request.id,
          day: bookingDate(first.day),
          time: kind === 'pickup' ? (request.pickupUntil ?? first.start) : first.start,
          title: kind === 'pickup' ? `รับ ${itemName}` : itemName,
          subtitle: `${request.club} · ${request.id}`,
          kind,
          to: `/member/borrowings/${request.id}${kind === 'pickup' ? '/pickup?step=arrival' : ''}`,
        },
      ]
    }),
  )
  return [...returns, ...requests].sort(
    (a, b) => a.day.localeCompare(b.day) || a.time.localeCompare(b.time),
  )
}

function AgendaRow({ entry }: { entry: AgendaEntry }) {
  const style = agendaStyle[entry.kind]
  return (
    <MemberOriginLink
      to={entry.to}
      state={entry.kind === 'return' ? { fromHome: true } : undefined}
      className="tap grid min-h-[66px] grid-cols-[3rem_minmax(0,1fr)_auto] items-center gap-2 border-b border-[#eef0f5] px-1 py-2.5 min-[375px]:grid-cols-[56px_minmax(0,1fr)_auto] min-[375px]:gap-3"
    >
      <span className="font-semibold tabular-nums">{entry.time}</span>
      <span className="min-w-0">
        <span className="block text-[15px] leading-[21px] font-semibold">{entry.title}</span>
        <span className="block text-xs text-ink-muted">{entry.subtitle}</span>
      </span>
      {statusPresentation(style.label) ? <StatusBadge label={style.label} /> : (
        <span className={cn('inline-flex min-h-[26px] items-center rounded-full px-2.5 text-xs font-semibold whitespace-nowrap', style.chip)}>
          {style.label}
        </span>
      )}
    </MemberOriginLink>
  )
}

export default function WeeklyAgenda({
  loans,
  activities,
  calendarPath,
}: {
  loans: DueLoan[]
  activities: TrackedActivity[]
  calendarPath: string
}) {
  const entries = getAgenda(loans, activities)
  const [selected, setSelected] = useState(() => dateKey(new Date(today)))
  const agenda = days.map((date) => ({
    date,
    key: dateKey(date),
    events: entries.filter((entry) => entry.day === dateKey(date)),
  }))
  const selectedEvents = agenda.find((day) => day.key === selected)?.events ?? []

  return (
    <>
      <div className="mt-[18px] flex items-center justify-between gap-2 px-1">
        <h2 className={sectionTitle}>นัดสัปดาห์นี้</h2>
        <MemberOriginLink to={calendarPath} className={headingLink}>
          ดูปฏิทิน <ChevronRight aria-hidden size={16} />
        </MemberOriginLink>
      </div>
      <section aria-label="ปฏิทินสัปดาห์นี้" className="rounded-[28px] bg-white px-3.5 pt-4 pb-2">
        <p className="mx-1 mb-2.5 text-[13px] font-semibold text-ink-muted">{weekLabel}</p>
        <div className="grid grid-cols-7 gap-1" role="group" aria-label="เลือกวัน">
          {agenda.map(({ date, key, events }) => {
            const active = selected === key
            return (
              <button
                type="button"
                key={key}
                aria-label={`${fullDate.format(date)}${events.length ? ` · ${events.length} นัด` : ''}`}
                aria-pressed={active}
                aria-current={date.getTime() === today ? 'date' : undefined}
                onClick={() => setSelected(key)}
                className={cn(
                  'tap flex h-[76px] min-w-0 flex-col items-center justify-center gap-0.5 rounded-[20px]',
                  active && 'bg-accent text-white shadow-[0_6px_14px_#4f46e54d]',
                )}
              >
                <span className="text-xs opacity-70">
                  {date.getTime() === today ? 'วันนี้' : dayLabels[date.getUTCDay()]}
                </span>
                <span className="text-lg leading-6 font-semibold">{date.getUTCDate()}</span>
                <span aria-hidden className="flex h-1.5 gap-[3px]">
                  {events.slice(0, 4).map((entry) => (
                    <span
                      key={entry.id}
                      className={cn(
                        'size-1.5 rounded-full',
                        active ? 'bg-white' : agendaStyle[entry.kind].dot,
                      )}
                    />
                  ))}
                </span>
              </button>
            )
          })}
        </div>
        <div className="mt-2.5 border-t border-[#eef0f5]">
          {selectedEvents.length ? (
            selectedEvents.map((entry) => <AgendaRow key={entry.id} entry={entry} />)
          ) : (
            <p className="px-1 py-[18px] text-sm text-ink-muted">วันนี้ไม่มีนัดรับหรือคืนของ</p>
          )}
        </div>
        <div className="flex flex-wrap gap-x-3.5 gap-y-1.5 px-1 pt-2.5 pb-1.5 text-xs text-ink-muted">
          {Object.values(agendaStyle).map(({ label, dot }) => (
            <span key={label} className="inline-flex items-center gap-1.5">
              <span aria-hidden className={cn('size-1.5 rounded-full', dot)} />
              {label}
            </span>
          ))}
        </div>
      </section>
    </>
  )
}
