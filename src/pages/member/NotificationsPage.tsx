import ClubApplicationSheet from '../../components/member/ClubApplicationSheet'
import { clubs } from '../../features/clubs/club-directory'
import { useClubApplicationRoute } from '../../features/clubs/useClubApplicationRoute'
import { photographyClub, searchableEquipment } from '../../features/equipment/catalog'
import { useMemberBack } from '../../utils/useMemberBack'
import MemberOriginLink from '../../components/member/MemberOriginLink'
import {
  ArrowRight,
  Bell,
  Box,
  House,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleX,
  Clock,
  Hourglass,
  Info,
  Settings,
  ShoppingBag,
  Sparkles,
  Star,
  TriangleAlert,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import {
  getMemberNotices,
  markNoticesRead,
  noticeCategories,
  readNoticeIds,
  type Notice,
  type NoticeKind,
} from '../../features/notifications/summary'
import { cn } from '../../utils/cn'

const noticeIcons = {
  return: { Icon: Clock, color: 'bg-accent-soft text-accent-strong' },
  overdue: { Icon: TriangleAlert, color: 'bg-[#ffe3e1] text-[#a8231e]' },
  pickup: { Icon: Check, color: 'bg-[#e2f3e6] text-[#1c6b36]' },
  partial: { Icon: TriangleAlert, color: 'bg-[#fff0d4] text-[#8a5300]' },
  request: { Icon: ShoppingBag, color: 'bg-accent-soft text-accent-strong' },
  rejected: { Icon: CircleX, color: 'bg-[#e8ebf2] text-[#4b5468]' },
  cancelled: { Icon: CircleX, color: 'bg-[#e8ebf2] text-[#4b5468]' },
  score: { Icon: Sparkles, color: 'bg-[#e2f3e6] text-[#1c6b36]' },
  verified: { Icon: Camera, color: 'bg-accent-soft text-accent-strong' },
  info: { Icon: Info, color: 'bg-accent-soft text-accent-strong' },
  waiting: { Icon: Hourglass, color: 'bg-[#fff0d4] text-[#8a5300]' },
  photo: { Icon: Camera, color: 'bg-[#fff0d4] text-[#8a5300]' },
  damage: { Icon: Camera, color: 'bg-[#ffe3e1] text-[#a8231e]' },
  penalty: { Icon: TriangleAlert, color: 'bg-[#ffe3e1] text-[#a8231e]' },
} satisfies Record<NoticeKind, { Icon: typeof Clock; color: string }>
const headerButton = 'tap grid size-12 shrink-0 place-items-center rounded-full bg-frost'
const carouselButton =
  'tap grid size-11 shrink-0 place-items-center rounded-full bg-accent text-white disabled:bg-frost disabled:text-ink disabled:opacity-45'
const taskTag =
  'inline-flex min-h-7 items-center gap-[5px] rounded-full px-2.5 text-[13px] font-semibold'
const listCard = 'tap flex w-full items-start gap-3 rounded-[22px] px-3.5 py-4 text-left'

function slideStride(carousel: HTMLDivElement) {
  const nextSlide = carousel.children[1] as HTMLElement | undefined
  return nextSlide?.offsetLeft ?? carousel.clientWidth
}

export default function NotificationsPage() {
  const back = useMemberBack('/member', 'กลับหน้าแรก')
  const { state } = useLocation()
  const [params, setParams] = useSearchParams()
  const category = noticeCategories.find((name) => name === params.get('category')) ?? 'ทั้งหมด'
  const notices = getMemberNotices(params.get('case'))
  const applicationRoute = useClubApplicationRoute()
  const applicationClub = clubs.find((club) => club.id === applicationRoute.clubId)
  const inventory = applicationClub
    ? searchableEquipment.filter((item) => (item.club ?? photographyClub) === applicationClub.name)
    : []
  const [, refresh] = useState(0)
  const [read, setRead] = useState(readNoticeIds)
  const [slide, setSlide] = useState(0)
  const [selected, setSelected] = useState<Notice>()
  const dialog = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const categoryRow = useRef<HTMLDivElement>(null)
  const [categoryEdges, setCategoryEdges] = useState({ left: false, right: false })

  useEffect(() => {
    const row = categoryRow.current
    if (!row) return

    const updateEdges = () => {
      const left = row.scrollLeft > 1
      const right = row.scrollWidth - row.clientWidth - row.scrollLeft > 1
      setCategoryEdges((previous) =>
        previous.left === left && previous.right === right ? previous : { left, right },
      )
    }

    updateEdges()
    const observer = new ResizeObserver(updateEdges)
    observer.observe(row)
    for (const tab of row.children) observer.observe(tab)
    row.addEventListener('scroll', updateEdges, { passive: true })
    return () => {
      observer.disconnect()
      row.removeEventListener('scroll', updateEdges)
    }
  }, [])
  const urgent = notices.flatMap((notice) => (notice.todo ? [{ notice, task: notice.todo }] : []))
  const unread = notices.filter((notice) => !notice.initiallyRead && !read.includes(notice.id))
  const unreadIds = new Set(unread.map(({ id }) => id))
  const matchesCategory = (notice: Notice, name: (typeof noticeCategories)[number]) =>
    name === 'ทั้งหมด' || notice.category === name || notice.secondaryCategory === name
  const visible = notices.filter((notice) => matchesCategory(notice, category))
  const groups = (['วันนี้', 'เมื่อวาน', 'ก่อนหน้านี้'] as const).map((label) => ({
    label,
    entries: visible.filter((notice) => (notice.group ?? 'วันนี้') === label),
  }))

  function mark(ids: string[]) {
    const next = markNoticesRead(ids)
    setRead((previous) => [...new Set([...previous, ...next])])
  }

  function goToSlide(index: number) {
    const carousel = track.current
    if (!carousel) return
    carousel.scrollTo({ left: index * slideStride(carousel) })
  }

  return (
    <section className="member-notifications mx-auto w-full max-w-[560px] font-thai text-ink">
      <header className="flex items-center gap-2 px-4 pt-[max(16px,env(safe-area-inset-top))] pb-1">
        <Link className={headerButton} {...back}>
          <ChevronLeft aria-hidden size={21} />
        </Link>
        <h1 className="flex-1 text-center text-member-title">แจ้งเตือน</h1>
        <MemberOriginLink
          className={headerButton}
          to={`/member/notifications/settings${params.size ? `?${params}` : ''}`}
          aria-label="ตั้งค่าการแจ้งเตือน"
        >
          <Settings aria-hidden size={21} />
        </MemberOriginLink>
      </header>
      <div className="grid gap-4 px-4 pt-2.5 pb-10">
        {urgent.length > 0 && (
          <section aria-label="ต้องทำ" className="grid min-w-0 gap-2.5">
            <h2 className="px-1 text-2xl leading-8 font-semibold">
              ต้องทำ <span className="font-normal text-[#7b8499]">{urgent.length} อย่าง</span>
            </h2>
            <div
              ref={track}
              className="relative flex min-w-0 snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain scroll-smooth [scrollbar-width:none] motion-reduce:scroll-auto"
              onScroll={(event) => {
                const carousel = event.currentTarget
                const stride = slideStride(carousel)
                if (!stride) return
                setSlide(
                  Math.min(
                    urgent.length - 1,
                    Math.max(0, Math.round(carousel.scrollLeft / stride)),
                  ),
                )
              }}
            >
              {urgent.map(({ notice, task }) => {
                const pickup = notice.action === 'ดูจุดรับ'
                const overdue = notice.kind === 'overdue'
                return (
                  <article
                    key={notice.id}
                    className={cn(
                      'flex w-full shrink-0 snap-start snap-always flex-col gap-3 rounded-[30px] p-[18px]',
                      overdue ? 'bg-[#fff1f0]' : 'bg-white',
                    )}
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      {(task.clubs ?? [notice.meta]).map((club) => (
                        <span key={club} className={cn(taskTag, 'bg-[#f0f2f9] text-[#4b5468]')}>
                          <House aria-hidden size={14} />
                          {club}
                        </span>
                      ))}
                      {task.quantity !== undefined && (
                        <span className={cn(taskTag, 'bg-[#f2f4fa] text-[#4b5468]')}>
                          <Box aria-hidden size={14} />
                          {task.quantity} ชิ้น
                        </span>
                      )}
                      <span
                        className={cn(
                          taskTag,
                          'ml-auto shrink-0 px-3',
                          overdue
                            ? 'bg-[#ffe3e1] text-[#a8231e]'
                            : pickup
                              ? 'bg-accent-soft text-accent-strong'
                              : 'bg-accent text-white',
                        )}
                      >
                        {task.badge}
                      </span>
                    </div>
                    <h3 className="text-[20px] leading-7 font-semibold">{task.title}</h3>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {task.time && (
                        <span className="text-[52px] leading-[58px] font-bold tracking-[-0.04em]">
                          {task.time}
                        </span>
                      )}
                      <MemberOriginLink
                        to={notice.to}
                        onClick={() => mark([notice.id])}
                        className={cn(
                          'tap ml-auto flex h-14 items-center gap-3 rounded-full font-semibold',
                          'bg-accent pr-1.5 pl-5 text-base text-white',
                        )}
                      >
                        {notice.action}
                        <span className="grid size-11 place-items-center rounded-full bg-white text-accent">
                          <ArrowRight aria-hidden size={18} />
                        </span>
                      </MemberOriginLink>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <span
                        className={cn(
                          taskTag,
                          overdue
                            ? 'bg-[#ffe3e1] text-[#a8231e]'
                            : pickup
                              ? 'bg-[#fff0d4] text-[#8a5300]'
                              : 'bg-accent-soft text-accent-strong',
                        )}
                      >
                        <Clock aria-hidden size={13} />
                        {task.note}
                      </span>
                      {pickup && (
                        <span className={cn(taskTag, 'bg-tone-danger-bg text-tone-danger')}>
                          <CircleX aria-hidden size={13} />
                          ไม่มารับ = ยกเลิก
                        </span>
                      )}
                      {!pickup && !overdue && (
                        <span className={cn(taskTag, 'bg-[#e2f3e6] text-[#1c6b36]')}>
                          <Star aria-hidden size={13} />
                          +0.1 ถ้าตรงเวลา
                        </span>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>
            {urgent.length > 1 && (
              <div className="mt-1.5 flex items-center justify-between gap-2">
                <div className="flex min-w-0 overflow-x-auto [scrollbar-width:none]">
                  {urgent.map(({ notice }, index) => (
                    <button
                      type="button"
                      key={notice.id}
                      aria-label={`การ์ดที่ ${index + 1} จาก ${urgent.length}`}
                      aria-current={index === slide}
                      className="grid h-11 w-9 shrink-0 place-items-center"
                      onClick={() => goToSlide(index)}
                    >
                      <span
                        className={cn(
                          'h-1.5 rounded-full bg-accent',
                          index === slide ? 'w-[22px]' : 'w-1.5 opacity-25',
                        )}
                      />
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    aria-label="รายการก่อนหน้า"
                    disabled={slide === 0}
                    className={carouselButton}
                    onClick={() => goToSlide(slide - 1)}
                  >
                    <ChevronLeft aria-hidden size={18} />
                  </button>
                  <button
                    type="button"
                    aria-label="รายการถัดไป"
                    disabled={slide >= urgent.length - 1}
                    className={carouselButton}
                    onClick={() => goToSlide(slide + 1)}
                  >
                    <ChevronRight aria-hidden size={18} />
                  </button>
                </div>
              </div>
            )}
          </section>
        )}
        <div
          ref={categoryRow}
          role="group"
          aria-label="ประเภทแจ้งเตือน"
          style={
            categoryEdges.left || categoryEdges.right
              ? {
                  maskImage: `linear-gradient(to right, ${categoryEdges.left ? 'transparent, black 32px' : 'black'}, ${categoryEdges.right ? 'black calc(100% - 32px), transparent' : 'black'})`,
                }
              : undefined
          }
          className="-mr-4 flex min-w-0 gap-1.5 overflow-x-auto pr-4 [scrollbar-width:none]"
        >
          {noticeCategories.map((name) => {
            const count = unread.filter((notice) => matchesCategory(notice, name)).length
            return (
              <button
                type="button"
                key={name}
                aria-pressed={name === category}
                onClick={() => {
                  const next = new URLSearchParams(params)
                  if (name === 'ทั้งหมด') next.delete('category')
                  else next.set('category', name)
                  setParams(next, { replace: true, state })
                }}
                className={cn(
                  'tap inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-frost text-sm font-semibold aria-pressed:bg-accent aria-pressed:text-white',
                  'px-3',
                )}
              >
                {name}
                {count > 0 && (
                  <span
                    className={cn(
                      'inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px]',
                      name === category ? 'bg-white/15' : 'bg-accent-soft text-accent-strong',
                    )}
                  >
                    {count}
                  </span>
                )}
              </button>
            )
          })}
        </div>
        <div className="-mt-1.5 flex items-center justify-between px-1">
          <span role="status" className="text-[13px] text-ink-muted">
            {unread.length ? `ยังไม่อ่าน ${unread.length} รายการ` : 'อ่านครบแล้ว'}
          </span>
          <button
            type="button"
            disabled={!unread.length}
            onClick={() => mark(notices.map((notice) => notice.id))}
            className="tap min-h-11 text-sm font-semibold disabled:opacity-50"
          >
            อ่านทั้งหมด
          </button>
        </div>
        {groups.map(
          ({ label, entries }) =>
            entries.length > 0 && (
              <section key={label} className="grid gap-2">
                <h2 className="px-1 text-sm leading-6 font-semibold text-ink-muted">{label}</h2>
                <div className="grid gap-2">
                  {entries.map((notice) => {
                    const { Icon, color } = noticeIcons[notice.kind]
                    const isUnread = unreadIds.has(notice.id)
                    const showAction =
                      notice.kind === 'return' ||
                      notice.kind === 'overdue' ||
                      notice.kind === 'damage' ||
                      notice.verified
                    const style = cn(
                      listCard,
                      isUnread ? 'bg-[#f3f3fd] ring-1 ring-inset ring-[#e0e4fb]' : 'bg-white',
                    )
                    const contents = (
                      <>
                        <span
                          className={cn(
                            'grid size-11 shrink-0 place-items-center rounded-[14px]',
                            color,
                          )}
                        >
                          <Icon aria-hidden size={20} strokeWidth={2.2} />
                        </span>
                        <span className="flex min-w-0 flex-1 flex-col items-start gap-1">
                          <span className="flex w-full items-center gap-1.5 text-xs text-ink-muted">
                            <span className="flex min-w-0 flex-1 items-center gap-1.5">
                              <span className="inline-flex h-[22px] shrink-0 items-center rounded-full bg-[#eef0f6] px-2 text-[11px] font-bold text-[#3f4759]">
                                {notice.category}
                              </span>
                              <span className="truncate">{notice.meta}</span>
                            </span>
                            {notice.date && <span className="shrink-0">{notice.date}</span>}
                            {isUnread && (
                              <span
                                aria-label="ยังไม่อ่าน"
                                className="size-2 shrink-0 rounded-full bg-accent"
                              />
                            )}
                          </span>
                          <strong className="text-[15px] leading-[21px] font-semibold">
                            {notice.title}
                          </strong>
                          <span className="text-[13px] leading-5 text-ink-muted">
                            {notice.body}
                          </span>
                          {showAction && (
                            <span
                              className={cn(
                                'mt-1.5 inline-flex min-h-9 items-center rounded-full px-4 text-[13px] font-semibold',
                                notice.verified || notice.kind === 'damage'
                                  ? 'bg-white text-[#a8231e] ring-[1.5px] ring-inset ring-[#f3b4b0]'
                                  : 'bg-accent text-white',
                              )}
                            >
                              {notice.action}
                            </span>
                          )}
                        </span>
                        {!showAction && (
                          <ChevronRight
                            aria-hidden
                            size={18}
                            strokeWidth={2.2}
                            className="shrink-0 self-center text-[#a0a8ba]"
                          />
                        )}
                      </>
                    )
                    return notice.verified || notice.demoDetail || notice.applicationClubId ? (
                      <button
                        type="button"
                        key={notice.id}
                        className={style}
                        aria-haspopup="dialog"
                        onClick={(event) => {
                          mark([notice.id])
                          if (notice.applicationClubId) {
                            applicationRoute.open(notice.applicationClubId)
                            return
                          }

                          trigger.current = event.currentTarget
                          setSelected(notice)
                          dialog.current?.showModal()
                        }}
                      >
                        {contents}
                      </button>
                    ) : (
                      <MemberOriginLink
                        key={notice.id}
                        className={style}
                        to={notice.to}
                        onClick={() => mark([notice.id])}
                      >
                        {contents}
                      </MemberOriginLink>
                    )
                  })}
                </div>
              </section>
            ),
        )}
        {!visible.length && (
          <div className="grid justify-items-center gap-3 rounded-[28px] bg-white p-8 text-center">
            <Bell aria-hidden />
            <h2>หมวดนี้ยังไม่มีแจ้งเตือน</h2>
            <Link className="text-accent" to="/member/equipment">
              ดูอุปกรณ์ที่ยืมได้
            </Link>
          </div>
        )}
      </div>
      {applicationClub && (
        <ClubApplicationSheet
          key={applicationClub.id}
          club={applicationClub}
          equipmentCount={inventory.reduce((total, item) => total + item.total, 0)}
          openLending={inventory.some((item) => item.permission !== 'members-only')}
          onClose={applicationRoute.close}
          onChange={() => refresh((revision) => revision + 1)}
        />
      )}
      <dialog
        ref={dialog}
        className="member-request-dialog"
        aria-labelledby="notice-result"
        onClose={() => trigger.current?.focus()}
      >
        <h2 id="notice-result">{selected?.title}</h2>
        <p>{selected?.body}</p>
        {selected?.demoDetail && <p>ตัวอย่างการแจ้งเตือน</p>}
        <form method="dialog" className="member-flow-actions">
          <button>ปิด</button>
          {selected && !selected.demoDetail && (
            <MemberOriginLink className="member-flow-primary" to={selected.to}>
              ดูผลล่าสุด
            </MemberOriginLink>
          )}
        </form>
      </dialog>
    </section>
  )
}
