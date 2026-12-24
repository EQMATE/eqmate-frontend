import { Check, ChevronLeft, ChevronRight, TriangleAlert } from 'lucide-react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import MemberOriginLink from '../../components/member/MemberOriginLink'
import star from '../../assets/member/account/score-star.svg'
import starEmpty from '../../assets/member/account/score-star-empty.svg'
import emptyIcon from '../../assets/member/account/score-empty.svg'
import { cn } from '../../utils/cn'
import { useMemberBack } from '../../utils/useMemberBack'
import { isScoreRestricted, scoreCaseQuery, type ScoreCase, type ScoreEvent } from './score-data'

const toneStyles = {
  up: 'bg-[#e2f3e6] text-[#1c6b36]',
  down: 'bg-[#ffe3e1] text-[#a8231e]',
  warning: 'bg-[#fff0d4] text-[#8a5300]',
  neutral: 'bg-[#f0f2f9] text-[#5b6478]',
  pending: 'bg-[#eef2ff] text-[#3730a3]',
}

const filters = [
  { id: 'all', label: 'ทั้งหมด' },
  { id: 'up', label: 'เพิ่ม' },
  { id: 'down', label: 'ลด' },
  { id: 'attention', label: 'เตือน / รอผล' },
] as const

const shortMonth = new Intl.DateTimeFormat('th-TH', { month: 'short', timeZone: 'UTC' })
const longMonth = new Intl.DateTimeFormat('th-TH', { month: 'long', timeZone: 'UTC' })
const months = new Map(
  Array.from({ length: 12 }, (_, month) => {
    const date = new Date(Date.UTC(2026, month, 1))
    return [shortMonth.format(date), longMonth.format(date)]
  }),
)

const ruleSummary = [
  {
    value: '+0.1',
    tone: 'up',
    title: 'คืนตรงเวลา ครบ สภาพปกติ',
    detail: 'นับเมื่อ Staff ตรวจรับและปิดรายการ',
  },
  {
    value: '0',
    tone: 'neutral',
    title: 'คืนช้าไม่เกิน 15 นาที',
    detail: 'ช่วงผ่อนผัน · นับจากเวลาที่วางของจริง',
  },
  {
    value: '−0.1',
    tone: 'down',
    title: 'คืนช้า 15–60 นาที',
    detail: 'เกิน 1 ชม. −0.2 · เกิน 24 ชม. −0.5',
  },
  {
    value: 'เตือน',
    tone: 'warning',
    title: 'ไม่มารับของ',
    detail: 'ครั้งแรกเตือน · ซ้ำใน 90 วัน −0.2 · ยกเลิกเองใน 24 ชม.',
  },
  {
    value: 'รอผล',
    tone: 'pending',
    title: 'ของเสียหาย',
    detail: 'Staff ประเมิน · ขอทบทวนได้ · สภาพสึกตามปกติไม่หัก',
  },
] as const

function eventTone(event: ScoreEvent): keyof typeof toneStyles {
  if (event.pending) return 'pending'
  if (event.impact.startsWith('+')) return 'up'
  if (event.impact.startsWith('−')) return 'down'
  return event.impact === 'เตือน' ? 'warning' : 'neutral'
}

export default function ReliabilityOverview({
  model,
  scenario,
  scorePath,
}: {
  model: ScoreCase
  scenario: string | null
  scorePath: string
}) {
  const location = useLocation()
  const [params, setParams] = useSearchParams()
  const query = scoreCaseQuery(scenario)
  const back = useMemberBack(`/member/profile${query}`, 'กลับโปรไฟล์')
  const rulesPath = `${scorePath}/rules${query}`
  const selected = filters.find(({ id }) => id === params.get('filter'))?.id ?? 'all'
  const blocked = isScoreRestricted(model)
  const watch = model.score >= 2 && model.score < 3
  const lensReview = model.events.find((event) => event.id === 'lens-review')
  const eventPath = (id: string) => `${scorePath}/events/${id}${query}`
  const muted = 'text-[#5b6478]'
  const panel = 'rounded-[26px] bg-white'
  const rows = model.events.map((event) => ({ event, tone: eventTone(event) }))
  const visible = rows.filter(
    ({ tone }) =>
      selected === 'all' ||
      (selected === 'attention' ? tone !== 'up' && tone !== 'down' : tone === selected),
  )
  const groups = new Map<string, typeof visible>()
  for (const row of visible) {
    const [, month, year] = row.event.date.split(' ')
    const title = `${months.get(month) ?? month} ${year}`
    groups.set(title, [...(groups.get(title) ?? []), row])
  }

  return (
    <div className="member-score-overview mx-auto grid w-full max-w-[560px] gap-3 px-4 pt-[max(18px,env(safe-area-inset-top))] pb-8 font-thai text-ink">
      <header className="flex items-center gap-2.5 pb-0.5">
        <Link
          {...back}
          className="tap grid size-12 shrink-0 place-items-center rounded-full bg-white ring-1 ring-inset ring-[#d4d9ee]"
        >
          <ChevronLeft size={19} aria-hidden />
        </Link>
        <h1 className="text-lg font-semibold">คะแนนความน่าเชื่อถือ</h1>
      </header>
      <section
        aria-label="คะแนนปัจจุบัน"
        className={cn(
          panel,
          'flex flex-col items-center px-4 pt-[18px] pb-4 shadow-[0_12px_28px_#1e286414]',
        )}
      >
        <p className={cn('text-sm', muted)}>คะแนนของคุณตอนนี้</p>
        <div className="flex items-baseline gap-1">
          <strong className="text-[56px] leading-[1.2] font-bold tracking-tight">
            {model.score.toFixed(1)}
          </strong>
          <span className={cn('text-lg', muted)}>/ 5.0</span>
        </div>
        <div aria-hidden="true" className="mt-2 flex gap-2">
          {Array.from({ length: 5 }, (_, index) => (
            <span key={index} className="relative block size-8">
              <img src={model.score >= index + 1 ? star : starEmpty} alt="" className="size-8" />
              {model.score > index && model.score < index + 1 && (
                <span
                  className="absolute inset-0 overflow-hidden"
                  style={{ width: `${(model.score - index) * 100}%` }}
                >
                  <img src={star} alt="" className="size-8 max-w-none" />
                </span>
              )}
            </span>
          ))}
        </div>
        <p
          className={cn(
            'mt-3 inline-flex min-h-[30px] items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold',
            toneStyles[blocked ? 'down' : watch ? 'warning' : 'up'],
          )}
        >
          {blocked || watch ? (
            <TriangleAlert size={14} aria-hidden />
          ) : (
            <Check size={14} aria-hidden />
          )}
          {blocked ? 'ไม่สามารถส่งคำขอยืมใหม่ได้' : watch ? 'ยังยืมได้ · อยู่ในระดับเฝ้าระวัง' : 'ยืมได้ตามปกติ'}
        </p>
        {model.summary && (
          <dl className="mt-4 grid w-full grid-cols-3 divide-x divide-[#dfe3ef] rounded-[18px] bg-[#f2f4fa] px-1 py-3 text-center">
            <div className="flex flex-col-reverse gap-0.5">
              <dt className={cn('text-[11px]', muted)}>30 วันที่ผ่านมา</dt>
              <dd className="text-[17px] font-bold text-[#1c6b36]">{model.summary.recentChange}</dd>
            </div>
            <div className="flex flex-col-reverse gap-0.5">
              <dt className={cn('text-[11px]', muted)}>คืนตรงเวลา</dt>
              <dd className="text-[17px] font-bold">{model.summary.onTime}</dd>
            </div>
            <div className="flex flex-col-reverse gap-0.5">
              <dt className={cn('text-[11px]', muted)}>คำเตือนใน 90 วัน</dt>
              <dd className="text-[17px] font-bold text-[#8a5300]">{model.summary.warnings}</dd>
            </div>
          </dl>
        )}
      </section>

      {lensReview && (
        <MemberOriginLink
          to={eventPath(lensReview.id)}
          className="tap flex min-h-16 items-center gap-3 rounded-[20px] bg-[#ffe3e1] px-3.5 py-2.5 text-sm leading-5 text-[#a8231e]"
        >
          <TriangleAlert size={17} className="shrink-0" aria-hidden />
          <span className="flex-1">
            <strong>ผลตรวจเลนส์ {lensReview.reference}</strong> · ยังไม่หักคะแนน
            <br />
            {lensReview.tag}
          </span>
          <ChevronRight size={16} className="shrink-0" aria-hidden />
        </MemberOriginLink>
      )}
      {model.actions.map((action) => (
        <MemberOriginLink
          key={action.title}
          state={{ scoreCase: scenario }}
          to={
            action.kind === 'rules'
              ? rulesPath
              : action.kind === 'overdue'
                ? `/member/borrowings/${action.requestId}/return?${new URLSearchParams({ state: 'overdue', case: scenario ?? '' })}`
                : action.to
          }
          className={cn(
            'tap flex min-h-16 items-center gap-3 rounded-[20px] p-3.5 text-sm',
            toneStyles[action.tone === 'blocked' ? 'down' : 'pending'],
          )}
        >
          <TriangleAlert size={17} className="shrink-0" aria-hidden />
          <span className="flex-1">
            <strong>{action.title}</strong>
            <br />
            {action.reference} · {action.detail}
            <br />
            {action.action}
          </span>
          <ChevronRight size={16} className="shrink-0" aria-hidden />
        </MemberOriginLink>
      ))}

      <section aria-labelledby="score-history-title" className="mt-3.5 grid gap-3">
        <h2 id="score-history-title" className="px-1 text-xl font-semibold">
          ประวัติคะแนน
        </h2>
        {!!rows.length && (
          <div role="group" aria-label="ตัวกรองประวัติคะแนน" className="flex gap-1.5 overflow-x-auto">
            {filters.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                aria-pressed={id === selected}
                className={cn(
                  'tap h-10 shrink-0 rounded-full px-[13px] text-[13px] font-semibold ring-1 ring-inset',
                  id === selected
                    ? 'bg-[#eef2ff] text-[#3730a3] ring-accent'
                    : 'bg-white/70 ring-[#d4d9ee]',
                )}
                onClick={() =>
                  setParams(
                    (previous) => {
                      const next = new URLSearchParams(previous)
                      if (id === 'all') next.delete('filter')
                      else next.set('filter', id)
                      return next
                    },
                    { replace: true, state: location.state, preventScrollReset: true },
                  )
                }
              >
                {label}{' '}
                {id === 'all'
                  ? rows.length
                  : rows.filter(({ tone }) =>
                      id === 'attention' ? tone !== 'up' && tone !== 'down' : tone === id,
                    ).length}
              </button>
            ))}
          </div>
        )}
        {Array.from(groups, ([month, entries]) => (
          <div key={month} className="grid gap-3">
            <h3 className={cn('mt-1.5 px-1.5 text-[13px] font-semibold', muted)}>{month}</h3>
            <div className={cn(panel, 'divide-y divide-[#eef0f5] overflow-hidden py-0.5')}>
              {entries.map(({ event, tone }) => (
                <MemberOriginLink
                  key={event.id}
                  to={eventPath(event.id)}
                  className="tap flex min-h-[66px] items-center gap-3 px-3.5 py-3.5 focus-visible:-outline-offset-3"
                >
                  <strong
                    className={cn(
                      'grid h-10 w-[52px] shrink-0 place-items-center rounded-xl text-sm',
                      toneStyles[tone],
                    )}
                  >
                    {event.impact}
                  </strong>
                  <span className="min-w-0 flex-1">
                    <strong className="block text-[15px] leading-[21px]">
                      {event.id === 'late-return' ? event.detail : event.title}
                    </strong>
                    <small className={cn('block text-xs leading-[18px]', muted)}>
                      {event.reference} · {event.date}
                    </small>
                    {event.tag && (
                      <span
                        className={cn(
                          'mt-1 inline-flex min-h-[22px] items-center rounded-full px-2 text-[11px] font-semibold',
                          toneStyles[tone],
                        )}
                      >
                        {event.tag}
                      </span>
                    )}
                  </span>
                  <ChevronRight size={16} className="shrink-0 text-[#929db3]" aria-hidden />
                </MemberOriginLink>
              ))}
            </div>
          </div>
        ))}
        {!visible.length && (
          <div className={cn(panel, 'grid justify-items-center gap-2 p-6 text-center text-sm')}>
            {!rows.length && <img src={emptyIcon} alt="" />}
            <strong>{rows.length ? 'ไม่มีรายการในหมวดนี้' : 'ยังไม่มีประวัติการปรับคะแนน'}</strong>
            {scenario === 'new' && <p className={muted}>คุณได้รับคะแนนตั้งต้น 5.0 คะแนนเมื่อเริ่มใช้งาน</p>}
          </div>
        )}
      </section>

      <section aria-labelledby="score-rules-title" className="mt-3.5 grid gap-3">
        <h2 id="score-rules-title" className="px-1 text-xl font-semibold">
          คะแนนขึ้นลงยังไง
        </h2>
        <div className={cn(panel, 'px-4 py-1')}>
          {ruleSummary.map((rule) => (
            <div key={rule.title} className="flex min-h-16 items-center gap-3 py-2.5">
              <strong
                className={cn(
                  'grid h-8 w-14 shrink-0 place-items-center rounded-[10px] text-sm',
                  toneStyles[rule.tone],
                )}
              >
                {rule.value}
              </strong>
              <div>
                <h3 className="text-sm leading-5 font-semibold">{rule.title}</h3>
                <p className={cn('text-[13px] leading-[19px]', muted)}>{rule.detail}</p>
              </div>
            </div>
          ))}
          <MemberOriginLink
            to={rulesPath}
            aria-label="ดูกติกาการคิดคะแนน"
            className="tap flex min-h-11 items-center justify-between gap-2 border-t border-[#eef0f5] text-sm font-semibold text-accent-strong"
          >
            กติกาการคิดคะแนน <ChevronRight size={16} aria-hidden />
          </MemberOriginLink>
        </div>
        <p className={cn('px-1.5 text-xs leading-[18px]', muted)}>
          ทุกการหักคะแนนเรื่องของเสียหาย Group Admin จะตรวจก่อนเสมอ · ของที่มีรอยเดิมก่อนยืมไม่นับ
        </p>
      </section>
    </div>
  )
}
