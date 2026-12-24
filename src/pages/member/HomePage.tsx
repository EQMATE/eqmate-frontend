import MemberOriginLink from '../../components/member/MemberOriginLink'
import { ChevronRight, ShieldCheck } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import RoleSwitcher from '../../features/auth/components/RoleSwitcher'
import HomeRequestList from '../../features/borrowing/components/HomeRequestList'
import WeeklyAgenda from '../../features/borrowing/components/WeeklyAgenda'
import { getDueLoans } from '../../features/borrowing/home-summary'
import { getActivities } from '../../features/borrowing/tracking'
import DueLoanCarousel from '../../features/returns/components/DueLoanCarousel'
import { cn } from '../../utils/cn'
import { getMemberNotices } from '../../features/notifications/summary'
import { getScoreCase, scoreCaseQuery } from '../../features/reliability-score/score-data'

const headingLink =
  'tap inline-flex min-h-9 shrink-0 items-center gap-0.5 rounded-full bg-frost py-1 pr-2 pl-3.5 text-[13px] font-semibold text-accent-strong'
const sectionTitle = 'text-xl leading-7 font-semibold tracking-[-.01em]'
const countClass =
  'grid h-6 min-w-6 place-items-center rounded-full bg-accent px-1 text-xs font-semibold text-white'

const sampleTodos = [
  {
    id: 'sample-extra-photo',
    title: 'Staff ขอรูปเลนส์เพิ่ม 1 รูป',
    note: 'TX-PH-004 · ส่งรูปเพื่อปิดรายการคืน',
    badge: 'ขอข้อมูลเพิ่ม',
    dot: 'bg-[#e08a00]',
    chip: 'bg-tone-warning-bg text-tone-warning',
  },
  {
    id: 'sample-lens-review',
    title: 'ผลตรวจ: เลนส์มีรอยขีด',
    note: 'TX-PH-003 · ไม่เห็นด้วย ขอทบทวนได้ถึง 30 ธ.ค. · ยังไม่หักคะแนน',
    badge: 'ขอทบทวน',
    dot: 'bg-[#d64545]',
    chip: 'bg-tone-danger-bg text-tone-danger',
  },
]

const defaultSampleTodos = [
  ...sampleTodos,
  {
    id: 'sample-pickup',
    title: 'ไปรับไมโครโฟนไร้สาย ×2',
    note: 'TX-MU-005 · ห้องชมรมดนตรี ชั้น 2 · ก่อน 17:00 น.',
    badge: 'รับวันนี้',
    dot: 'bg-[#16864a]',
    chip: 'bg-[#e2f3e6] text-[#1c6b36]',
  },
  {
    id: 'sample-return',
    title: 'คืนกล้อง Canon EOS 5D Mark IV ×2',
    note: 'TX-PH-005 · ห้องชมรมถ่ายภาพ · ก่อน 15:00 น.',
    badge: 'คืนวันนี้',
    dot: 'bg-accent',
    chip: 'bg-accent-soft text-accent-strong',
  },
]

export default function HomePage() {
  const [params] = useSearchParams()
  const sampleDialog = useRef<HTMLDialogElement>(null)
  const [sample, setSample] = useState<(typeof defaultSampleTodos)[number]>()
  if (params.get('view') === 'requests' || params.has('tab')) return <HomeRequestList />

  const scenario = params.get('case')
  const scoreQuery = scoreCaseQuery(scenario)
  const notificationsPath = `/member/notifications${scoreQuery}`
  const activities = getActivities()
  const loans = getDueLoans(activities)
  const dueCount = loans.filter((loan) => !loan.pendingInspection).length
  const score = getScoreCase(scenario)
  const verified = getMemberNotices(scenario).filter((notice) => notice.verified)
  const todo = [
    ...(scenario === 'new'
      ? []
      : scoreQuery && scenario !== 'normal'
        ? sampleTodos
        : defaultSampleTodos),
    ...score.actions.map((action) => ({
      id: action.title,
      title: action.title,
      note: action.detail,
      badge: action.action,
      to: 'to' in action ? action.to : `/member/reliability-score${scoreQuery}`,
      dot: action.tone === 'pending' ? 'bg-[#e08a00]' : 'bg-[#d64545]',
      chip:
        action.tone === 'pending'
          ? 'bg-tone-warning-bg text-tone-warning'
          : 'bg-tone-danger-bg text-tone-danger',
    })),
    ...verified.map((notice) => ({
      id: notice.id,
      title: notice.title,
      note: notice.body,
      badge: notice.action,
      to: notice.to,
      dot: 'bg-[#e08a00]',
      chip: 'bg-tone-warning-bg text-tone-warning',
    })),
  ]

  const visibleTodo = todo.slice(0, 3)
  const remainingTodoCount = todo.length - visibleTodo.length

  return (
    <div className="member-home grid w-full min-w-0 grid-cols-1 gap-3 px-4 pt-2 font-thai text-ink">
      <RoleSwitcher className="mt-1 mb-2" />
      <div className="flex items-center justify-between gap-2 px-1">
        <div>
          <p className="text-sm leading-[23px] text-ink-muted">
            สวัสดี {scenario === 'new' ? 'Nattawut' : 'สมชาย'}
          </p>
          <h1 className="text-2xl leading-8 font-semibold tracking-[-.01em]">
            {dueCount ? `มีของต้องคืน ${dueCount} รายการ` : 'วันนี้ไม่มีของต้องคืน'}
          </h1>
        </div>
        <MemberOriginLink
          to={`/member/reliability-score${scoreQuery}`}
          aria-label={`คะแนนความน่าเชื่อถือ ${score.score.toFixed(1)} จาก 5`}
          className="tap inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-frost px-3 text-sm font-semibold"
        >
          <ShieldCheck aria-hidden size={16} />
          {score.score.toFixed(1)}
        </MemberOriginLink>
      </div>

      <div className="mt-1 flex items-center gap-2 px-1">
        <h2 className={sectionTitle}>ของที่ต้องคืน</h2>
        <span className={countClass}>{dueCount}</span>
        <Link to="/member/borrowings" className={cn(headingLink, 'ml-auto')}>
          ดูทั้งหมด <ChevronRight aria-hidden size={16} />
        </Link>
      </div>
      {loans.length ? (
        <DueLoanCarousel loans={loans} />
      ) : (
        <p className="rounded-[28px] bg-white px-5 py-6 text-center text-sm text-ink-muted">
          ยังไม่มีอุปกรณ์ที่ต้องคืน
        </p>
      )}

      <WeeklyAgenda
        loans={loans}
        activities={activities}
        calendarPath={`/member/history?calendar=1${scoreQuery.replace('?', '&')}`}
      />

      <section aria-labelledby="home-todo-title" className="mt-[18px] grid gap-3">
        <div className="flex items-center gap-2 px-1">
          <h2 id="home-todo-title" className={sectionTitle}>
            ต้องทำ
          </h2>
          <span className={countClass}>{todo.length}</span>
          {remainingTodoCount > 0 && (
            <Link to={notificationsPath} className={cn(headingLink, 'ml-auto')}>
              ดูทั้งหมด ({todo.length}) <ChevronRight aria-hidden size={16} />
            </Link>
          )}
        </div>
        <div className="rounded-[28px] bg-white px-4 py-1.5">
          {visibleTodo.length ? (
            visibleTodo.map((item) => {
              const row =
                'tap flex w-full items-center gap-3 py-3 text-left not-last:border-b not-last:border-[#eef0f5]'
              const contents = (
                <>
                  <span
                    aria-hidden
                    className={cn('w-1 shrink-0 self-stretch rounded-full', item.dot)}
                  />
                  <span className="min-w-0 flex-1">
                    <strong className="block text-[15px] leading-[21px] font-semibold">
                      {item.title}
                    </strong>
                    <small className="mt-0.5 block text-xs leading-[19px] text-ink-muted">
                      {item.note}
                    </small>
                  </span>
                  <span className={cn('rounded-full px-2.5 py-1 text-xs font-semibold', item.chip)}>
                    {item.badge}
                  </span>
                </>
              )
              return 'to' in item && typeof item.to === 'string' ? (
                <MemberOriginLink key={item.id} to={item.to} className={row}>
                  {contents}
                </MemberOriginLink>
              ) : (
                <button
                  key={item.id}
                  type="button"
                  className={row}
                  aria-haspopup="dialog"
                  onClick={() => {
                    setSample(item)
                    sampleDialog.current?.showModal()
                  }}
                >
                  {contents}
                </button>
              )
            })
          ) : (
            <p className="py-4 text-sm text-ink-muted">ไม่มีรายการที่ต้องทำ</p>
          )}
          {remainingTodoCount > 0 && (
            <Link
              to={notificationsPath}
              className="tap flex items-center justify-center gap-1 py-3 text-sm font-semibold text-accent-strong"
            >
              อีก {remainingTodoCount} เรื่อง · ดูทั้งหมด <ChevronRight aria-hidden size={16} />
            </Link>
          )}
        </div>
      </section>
      <dialog
        ref={sampleDialog}
        className="member-request-dialog"
        aria-labelledby="home-sample-todo-title"
      >
        <p className="text-xs font-semibold text-ink-muted">ข้อมูลตัวอย่าง</p>
        <h2 id="home-sample-todo-title">{sample?.title}</h2>
        <p>{sample?.note}</p>
        <form method="dialog" className="member-flow-actions">
          <button>ปิด</button>
        </form>
      </dialog>
    </div>
  )
}
