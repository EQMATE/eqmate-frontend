import { ChevronRight, TriangleAlert } from 'lucide-react'
import { useLocation, useSearchParams } from 'react-router-dom'
import MemberOriginLink from '../../components/member/MemberOriginLink'
import emptyIcon from '../../assets/member/account/score-empty.svg'
import { cn } from '../../utils/cn'
import { useMemberBack } from '../../utils/useMemberBack'
import { isScoreRestricted, scoreCaseQuery, type ScoreCase, type ScoreEvent } from './score-data'
import {
  ScoreChip,
  ScoreHeader,
  ScoreHero,
  ScoreRuleRow,
  ScoreStrip,
} from './components/ScoreParts'
import { scoreTones, type ScoreTone } from './score-tones'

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

function eventTone(event: ScoreEvent): ScoreTone {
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
      <ScoreHeader title="คะแนนความน่าเชื่อถือ" back={back} />
      <ScoreHero
        label="คะแนนของคุณตอนนี้"
        sectionLabel="คะแนนปัจจุบัน"
        score={model.score}
        chip={
          <ScoreChip tone={blocked ? 'down' : watch ? 'warning' : 'up'}>
            {blocked ? 'ไม่สามารถส่งคำขอยืมใหม่ได้' : watch ? 'ยังยืมได้ · อยู่ในระดับเฝ้าระวัง' : 'ยืมได้ตามปกติ'}
          </ScoreChip>
        }
      >
        {model.summary && (
          <ScoreStrip
            cells={[
              { label: '30 วันที่ผ่านมา', value: model.summary.recentChange, tone: 'up' },
              { label: 'คืนตรงเวลา', value: model.summary.onTime },
              {
                label: 'คำเตือนใน 90 วัน',
                value: String(model.summary.warnings),
                tone: 'warning',
              },
            ]}
          />
        )}
      </ScoreHero>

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
            scoreTones[action.tone === 'blocked' ? 'down' : 'pending'],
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
                      scoreTones[tone],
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
                          scoreTones[tone],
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
            <ScoreRuleRow key={rule.title} {...rule} className="min-h-16 py-2.5" />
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
          ไม่เห็นด้วยกับผลตรวจ ขอทบทวนได้ภายใน 3 วัน · ของที่มีรอยเดิมก่อนยืมไม่นับ
        </p>
      </section>
    </div>
  )
}
