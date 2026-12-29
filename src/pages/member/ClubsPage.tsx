import MemberOriginLink from '../../components/member/MemberOriginLink'
import {
  Check,
  ChevronRight,
  Plus,
  Search,
  ShieldAlert,
  SlidersHorizontal,
  User,
  UserPlus,
  Users,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import ClubFilterSheet from '../../components/member/ClubFilterSheet'
import { Link, useMatch, useSearchParams } from 'react-router-dom'
import ClubApplicationSheet from '../../components/member/ClubApplicationSheet'
import { clubArtwork } from '../../features/clubs/club-artwork'
import {
  clubs,
  getClubApplicationDate,
  getClubMembershipDecisions,
  setClubApplication,
  inventorsClubId,
  membershipStatus,
} from '../../features/clubs/club-directory'
import { photographyClub, searchableEquipment } from '../../features/equipment/catalog'
import { cn } from '../../utils/cn'
const featuredClubIds = [inventorsClubId, 'CL-07', 'CL-04', 'CL-01']
const applicationDateFormat = new Intl.DateTimeFormat('th-TH', {
  day: 'numeric',
  month: 'short',
  timeZone: 'Asia/Bangkok',
})
const tab =
  'tap flex h-12 min-w-0 items-center justify-center gap-1.5 rounded-full whitespace-nowrap text-sm font-semibold'
const heading = 'mb-[5px] text-[17px] leading-[25px] font-semibold'

const lendingOptions = [
  ['all', 'ทั้งหมด'],
  ['open', 'คนนอกยืมได้'],
  ['member', 'เฉพาะสมาชิก'],
] as const
const statusOptions = [
  ['all', 'ทั้งหมด'],
  ['guest', 'ยังไม่เข้าร่วม'],
  ['pending', 'รอตอบรับ'],
  ['joined', 'เป็นสมาชิกแล้ว'],
] as const
const categories = [
  { id: 'camera', label: 'กล้อง/ถ่ายภาพ', catalog: ['กล้องและถ่ายภาพ'] },
  { id: 'audio', label: 'เครื่องเสียง/ดนตรี', catalog: ['เครื่องเสียง'] },
  { id: 'tools', label: 'เครื่องมือช่าง', catalog: ['งานประดิษฐ์'] },
  { id: 'computer', label: 'คอมพิวเตอร์', catalog: ['หุ่นยนต์', 'คอมพิวเตอร์'] },
  { id: 'camp', label: 'แคมป์/กิจกรรม', catalog: ['แคมป์', 'กิจกรรม', 'อุปกรณ์แคมป์'] },
] as const
const sortOptions = [
  ['equipment', 'อุปกรณ์มากสุด'],
  ['name', 'ชื่อ ก–ฮ'],
] as const
type ClubFilters = {
  lending: (typeof lendingOptions)[number][0]
  status: (typeof statusOptions)[number][0]
  categories: string[]
  sort: (typeof sortOptions)[number][0]
}
const defaults: ClubFilters = { lending: 'all', status: 'all', categories: [], sort: 'equipment' }
const thaiNames = new Intl.Collator('th')

export default function ClubsPage() {
  const [params, setParams] = useSearchParams()
  const isJoinClubsPage = useMatch('/member/guest')
  const [, refresh] = useState(0)
  const [cancelled, setCancelled] = useState<{ clubId: string; date: Date; reason: string }>()
  const [applicationError, setApplicationError] = useState('')
  useEffect(() => {
    if (!cancelled) return
    const timer = window.setTimeout(() => setCancelled(undefined), 4000)
    return () => window.clearTimeout(timer)
  }, [cancelled])
  const query = params.get('q') ?? ''
  const mine = params.get('mine') === '1'
  const showAll = params.get('all') === '1' || Boolean(query.trim())
  const active: ClubFilters = {
    lending: lendingOptions.find(([id]) => id === params.get('lending'))?.[0] ?? defaults.lending,
    status: statusOptions.find(([id]) => id === params.get('membership'))?.[0] ?? defaults.status,
    categories: categories
      .map(({ id }) => id)
      .filter((id) => params.getAll('equipment').includes(id)),
    sort: params.get('sort') === 'name' ? 'name' : 'equipment',
  }
  const activeCount =
    Number(active.lending !== 'all') +
    Number(active.status !== 'all') +
    active.categories.length +
    Number(active.sort === 'name')
  const [draft, setDraft] = useState<ClubFilters>(defaults)
  const dialog = useRef<HTMLDialogElement>(null)
  const clubRows = clubs.map((club) => {
    const status = membershipStatus(club)
    const inventory = searchableEquipment.filter(
      (item) => (item.club ?? photographyClub) === club.name,
    )
    const equipmentCount = inventory.reduce((total, item) => total + item.total, 0)
    const open = inventory.some((item) => item.permission !== 'members-only')
    return { club, status, inventory, equipmentCount, open }
  })
  const selected = clubRows.find(({ club }) => club.id === params.get('application'))
  const joined = clubRows.filter(({ status }) => status === 'สมาชิก')
  const matches = clubRows.filter(
    ({ club, status }) =>
      (!mine || status === 'สมาชิก') && (club.name + club.category).includes(query.trim()),
  )

  function filterRows(filters: ClubFilters) {
    return matches.filter((row) => {
      if (
        filters.lending !== 'all' &&
        (!row.inventory.length ||
          row.status === 'รอเปิดใช้' ||
          row.open !== (filters.lending === 'open'))
      )
        return false
      if (filters.status === 'joined' && row.status !== 'สมาชิก') return false
      if (filters.status === 'pending' && row.status !== 'รออนุมัติ') return false
      if (filters.status === 'guest' && !['Guest', 'ถูกปฏิเสธ'].includes(row.status)) return false
      return (
        !filters.categories.length ||
        categories.some(
          ({ id, catalog }) =>
            filters.categories.includes(id) &&
            row.inventory.some((item) => catalog.some((category) => category === item.category)),
        )
      )
    })
  }

  const filtered = filterRows(active)
  if (activeCount || params.has('sort')) {
    filtered.sort((first, second) =>
      active.sort === 'name'
        ? thaiNames.compare(first.club.name, second.club.name)
        : second.equipmentCount - first.equipmentCount,
    )
  }
  const nonMembers = filtered.filter(({ status }) => status !== 'สมาชิก')
  const featured = featuredClubIds
    .flatMap((id) => nonMembers.filter(({ club }) => club.id === id))
    .slice(0, 4)
  const discoverable =
    showAll || activeCount || params.has('sort') || !featured.length ? nonMembers : featured
  const discoveryGroup = { title: 'ชมรมที่ยังไม่ได้เป็นสมาชิก', list: discoverable, member: false }
  const membershipGroup = {
    title: 'ชมรมของฉัน',
    list: filtered.filter(({ status }) => status === 'สมาชิก'),
    member: true,
  }
  const groups = mine
    ? [membershipGroup]
    : isJoinClubsPage
      ? [discoveryGroup]
      : [discoveryGroup, membershipGroup]

  const canShowAll =
    !mine && !showAll && !params.has('sort') && featured.length > 0 &&
    nonMembers.length > featured.length
  const membersSearch = new URLSearchParams({ mine: '1' })
  const discoverySearch = new URLSearchParams()
  const scenario = params.get('case')
  if (scenario) {
    membersSearch.set('case', scenario)
    discoverySearch.set('case', scenario)
  }

  function applyFilters() {
    const next = new URLSearchParams(params)
    for (const key of ['lending', 'membership', 'equipment', 'sort']) next.delete(key)
    if (draft.lending !== 'all') next.set('lending', draft.lending)
    if (draft.status !== 'all') next.set('membership', draft.status)
    for (const category of draft.categories) next.append('equipment', category)
    next.set('sort', draft.sort)
    setParams(next, { replace: true })
    dialog.current?.close()
  }

  function searchWith(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    return next
  }

  return (
    <div className="px-4 pt-2.5 font-thai text-ink">
      {(!isJoinClubsPage || !mine || joined.length > 0) && (
        <nav
          aria-label="สำรวจและจัดการสมาชิกชมรม"
          className="grid grid-cols-2 gap-1 rounded-full bg-frost-soft p-1"
        >
          <Link
            className={cn(tab, mine && 'bg-accent text-white')}
            aria-current={mine ? 'page' : undefined}
            to={
              isJoinClubsPage && !mine
                ? { pathname: '/member', search: discoverySearch.toString() }
                : { search: mine ? params.toString() : membersSearch.toString() }
            }
          >
            <Users aria-hidden size={17} strokeWidth={2.2} /> สมาชิก{' '}
            <span className="text-xs font-medium opacity-75">{joined.length} ชมรม</span>
          </Link>
          <Link
            className={cn(tab, !mine && 'bg-accent font-bold text-white')}
            aria-current={!mine ? 'page' : undefined}
            to={{ pathname: '/member/guest', search: isJoinClubsPage && !mine ? params.toString() : discoverySearch.toString() }}
          >
            <UserPlus aria-hidden size={17} strokeWidth={2.2} /> ขอเข้าร่วมชมรม
          </Link>
        </nav>
      )}
      <div className="mt-3 grid min-w-0 gap-3">
        <div className="px-1">
          <h1 className="text-[28px] leading-9 font-semibold tracking-[-0.02em]">{mine ? 'ชมรมของฉัน' : 'สำรวจชมรม'}</h1>
        </div>
        <form
          role="search"
          className="flex min-h-14 items-center gap-2.5 rounded-full bg-white pr-1.5 pl-[18px] text-ink-muted"
          onSubmit={(event) => {
            event.preventDefault()
            setParams(searchWith('q', query.trim()), { replace: true })
          }}
        >
          <Search aria-hidden className="shrink-0" size={20} />
          <input
            className="h-11 min-w-0 flex-1 rounded-full bg-transparent text-[15px] text-ink placeholder:text-ink-muted"
            type="search"
            aria-label="ค้นหาชมรม"
            placeholder="ค้นหาชมรม"
            value={query}
            onChange={(event) => setParams(searchWith('q', event.target.value), { replace: true })}
          />
          <button
            type="button"
            aria-label="ตัวกรองชมรม"
            aria-haspopup="dialog"
            onClick={() => {
              setDraft(active)
              dialog.current?.showModal()
            }}
            className="tap grid size-11 shrink-0 place-items-center rounded-full bg-accent text-white"
          >
            <SlidersHorizontal aria-hidden size={18} />
          </button>
        </form>
        <div className="mt-2 grid gap-3">
          {groups.map(
            ({ title, list, member }) =>
              list.length > 0 && (
                <section
                  key={title}
                  aria-label={title}
                  className="rounded-[24px] bg-white px-4 pt-3.5 pb-0.5"
                >
                  <div className="-mt-1.5 -mr-1 -mb-1 flex min-h-11 items-center gap-2">
                    <h2 className={cn(heading, 'mb-0 min-w-0 flex-1')}>{title}</h2>
                    {!member && canShowAll && (
                      <Link
                        aria-label="ดูชมรมทั้งหมด"
                        className="tap inline-flex min-h-11 shrink-0 items-center gap-0.5 px-1 text-[13px] font-semibold text-accent-strong"
                        to={{ search: searchWith('all', '1').toString() }}
                      >
                        ดูทั้งหมด <ChevronRight aria-hidden size={16} />
                      </Link>
                    )}
                    {member && <span className="text-xs text-ink-muted">{list.length} ชมรม</span>}
                  </div>
                  <ul>
                    {list.map(({ club, status, inventory, equipmentCount, open }) => {
                      const application = getClubApplicationDate(club.id)
                      const BadgeIcon = member ? User : open ? Check : ShieldAlert
                      const badge = member
                        ? 'บทบาท · สมาชิก'
                        : status === 'รอเปิดใช้'
                          ? status
                          : !inventory.length
                            ? 'ยังไม่มีรายการอุปกรณ์'
                            : open
                              ? 'คนนอกยืมได้'
                              : 'เฉพาะสมาชิก'
                      const action = member
                        ? 'ดูของ'
                        : status === 'รออนุมัติ'
                          ? 'รอตอบรับ'
                          : status === 'รอเปิดใช้'
                            ? 'รายละเอียด'
                            : status === 'ถูกปฏิเสธ'
                              ? 'ไม่อนุมัติ'
                              : 'ขอเข้าร่วม'
                      const decision = getClubMembershipDecisions(club.id).at(-1)?.decision
                      const canApply = status !== 'รอเปิดใช้' && (!member || decision === 'approved')
                      const artwork = clubArtwork[club.id]

                      return (
                        <li
                          key={club.id}
                          className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-2 not-last:shadow-[inset_0_-1px_0_#e3e7f1]"
                        >
                          <span className="grid size-14 place-items-center rounded-2xl bg-sunken">
                            {artwork ? (
                              <img src={artwork} alt="" className="size-12 object-contain" />
                            ) : (
                              <Users aria-hidden size={26} className="text-ink-muted" />
                            )}
                          </span>
                          <div className="flex min-w-0 flex-col items-start gap-0.5">
                            <h3 className="text-[15px] leading-[21px] font-semibold">
                              {club.name}
                            </h3>
                            <p className="text-xs leading-5 text-ink-muted">
                              {application ? (
                                <>
                                  ส่งคำขอเมื่อ{' '}
                                  <time dateTime={application.toISOString()}>
                                    {applicationDateFormat.format(application)}
                                  </time>
                                </>
                              ) : (
                                `อุปกรณ์ ${equipmentCount} ชิ้น`
                              )}
                            </p>
                            <span
                              className={cn(
                                'inline-flex min-h-6 items-center gap-1 rounded-full py-0.5 pr-[9px] pl-[7px] text-xs leading-4 font-semibold',
                                member || !inventory.length || status === 'รอเปิดใช้'
                                  ? 'bg-sunken text-ink'
                                  : open
                                    ? 'bg-[#e2f3e6] text-[#1c6b36]'
                                    : 'bg-[#fff0d4] text-[#8a5300]',
                              )}
                            >
                              <BadgeIcon
                                aria-hidden
                                className="shrink-0"
                                size={12}
                                strokeWidth={2.4}
                              />
                              {badge}
                            </span>
                          </div>
                          {canApply ? (
                            <button
                              type="button"
                              aria-haspopup="dialog"
                              aria-label={`${action} ${club.name}`}
                              onClick={() =>
                                setParams(searchWith('application', club.id), { replace: true })
                              }
                              className={cn(
                                'tap flex min-h-10 items-center justify-center gap-1 rounded-full px-3.5 text-[13px] font-semibold whitespace-nowrap',
                                status === 'รออนุมัติ'
                                  ? 'bg-[#fff0d4] text-[#8a5300]'
                                  : status === 'ถูกปฏิเสธ'
                                    ? 'bg-[#ffe3e1] text-[#a8231e]'
                                    : member
                                      ? 'bg-sunken text-ink'
                                      : 'bg-accent text-white',
                              )}
                            >
                              {action}
                              {(status === 'รออนุมัติ' || status === 'ถูกปฏิเสธ') && (
                                <ChevronRight aria-hidden size={13} />
                              )}
                            </button>
                          ) : (
                            <MemberOriginLink
                              className="tap flex min-h-10 items-center rounded-full bg-sunken px-3.5 text-[13px] font-semibold"
                              to={{
                                pathname: '/member/clubs/' + club.id,
                                search: params.toString(),
                              }}
                              aria-label={`${action} ${club.name}`}
                            >
                              {action}
                            </MemberOriginLink>
                          )}
                        </li>
                      )
                    })}
                  </ul>
                </section>
              ),
          )}
          {groups.every((group) => !group.list.length) && (
            <p role="status" className="rounded-[24px] bg-white p-4 text-ink-muted">
              {activeCount
                ? 'ไม่พบชมรมที่ตรงกับตัวกรอง'
                : query.trim()
                  ? 'ไม่พบชมรมที่ตรงกับคำค้น'
                  : 'ยังไม่มีชมรมในรายการ'}
            </p>
          )}
        </div>
        <MemberOriginLink
          className="tap inline-flex min-h-11 items-center gap-1.5 justify-self-center px-4 text-sm font-semibold text-accent-strong"
          to="/member/clubs/new"
        >
          <Plus aria-hidden size={16} /> ขอเปิดใช้งานชมรม
        </MemberOriginLink>
      </div>
      {selected && selected.status !== 'รอเปิดใช้' && (
        <ClubApplicationSheet
          key={selected.club.id}
          club={selected.club}
          equipmentCount={selected.equipmentCount}
          openLending={selected.open}
          onClose={() => setParams(searchWith('application', ''), { replace: true })}
          onChange={() => refresh((revision) => revision + 1)}
          onCancel={(application) => setCancelled({ ...application, clubId: selected.club.id })}
        />
      )}
      {cancelled && (
        <div className="fixed inset-x-4 bottom-[calc(100px+env(safe-area-inset-bottom))] z-40 mx-auto flex max-w-[528px] items-center gap-3 rounded-[20px] bg-white p-2.5 shadow-[0_14px_30px_#1e28642e]">
          {clubArtwork[cancelled.clubId] && (
            <img
              src={clubArtwork[cancelled.clubId]}
              alt=""
              className="size-10 rounded-[14px] bg-[#f2f4fa] p-1"
            />
          )}
          <div role="status" className="min-w-0 flex-1 text-xs text-ink-muted">
            <strong className="block text-sm font-semibold text-ink">ยกเลิกคำขอแล้ว</strong>
            {clubs.find(({ id }) => id === cancelled.clubId)?.name}
          </div>
          <button
            type="button"
            className="tap h-10 rounded-full bg-accent-soft px-4 text-[13px] font-semibold text-accent-strong"
            onClick={() => {
              try {
                setClubApplication(cancelled.clubId, true, cancelled.reason, cancelled.date)
                setCancelled(undefined)
                setApplicationError('')
                refresh((revision) => revision + 1)
              } catch {
                setApplicationError('กู้คืนคำขอไม่ได้ กรุณาลองอีกครั้ง')
              }
            }}
          >
            เลิกทำ
          </button>
          {applicationError && (
            <p role="alert" className="text-xs text-tone-danger">
              {applicationError}
            </p>
          )}
        </div>
      )}
      <ClubFilterSheet
        dialogRef={dialog}
        subtitle={`สำรวจชมรม · ${activeCount ? `ใช้ตัวกรอง ${activeCount} รายการ` : 'ยังไม่ได้กรอง'}`}
        groups={[
          {
            title: 'การให้ยืม',
            description: 'ดูว่าชมรมไหนยืมได้เลย ไม่ต้องสมัครก่อน',
            options: lendingOptions.map(([id, label]) => ({
              label,
              selected: draft.lending === id,
              count: filterRows({ ...defaults, lending: id }).length,
              onClick: () => setDraft({ ...draft, lending: id }),
            })),
          },
          {
            title: 'สถานะของฉัน',
            options: statusOptions.map(([id, label]) => ({
              label,
              selected: draft.status === id,
              count: filterRows({ ...defaults, status: id }).length,
              onClick: () => setDraft({ ...draft, status: id }),
            })),
          },
          {
            title: 'มีอุปกรณ์ประเภท',
            description: 'เลือกได้หลายอย่าง',
            options: categories.map(({ id, label }) => ({
              label,
              selected: draft.categories.includes(id),
              count: filterRows({ ...defaults, categories: [id] }).length,
              onClick: () =>
                setDraft({
                  ...draft,
                  categories: draft.categories.includes(id)
                    ? draft.categories.filter((category) => category !== id)
                    : [...draft.categories, id],
                }),
            })),
          },
        ]}
        sort={sortOptions.map(([id, label]) => ({
          label,
          selected: draft.sort === id,
          onClick: () => setDraft({ ...draft, sort: id }),
        }))}
        resultCount={filterRows(draft).length}
        onReset={() => setDraft(defaults)}
        onApply={applyFilters}
      />
    </div>
  )
}
