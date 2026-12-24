import MemberOriginLink from '../../components/member/MemberOriginLink'
import { ArrowRight, Check, Search, ShieldAlert, User, UserPlus, Users } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  clubs,
  getClubApplicationDate,
  inventorsClubId,
  membershipStatus,
} from '../../features/clubs/club-directory'
import { photographyClub, searchableEquipment } from '../../features/equipment/catalog'
import { cn } from '../../utils/cn'
import camera from '../../assets/member/account/club-camera.svg'
import microphone from '../../assets/member/account/club-microphone.svg'
import tent from '../../assets/member/account/club-tent.svg'
import speaker from '../../assets/member/catalog/speaker.svg'

const featuredClubIds = [inventorsClubId, 'CL-02', 'CL-04', 'CL-07', 'CL-01']
const clubArtwork: Record<string, string> = {
  [inventorsClubId]: microphone,
  'CL-02': camera,
  'CL-03': camera,
  'CL-04': speaker,
  'CL-07': tent,
}
const applicationDateFormat = new Intl.DateTimeFormat('th-TH', {
  day: 'numeric',
  month: 'short',
  timeZone: 'Asia/Bangkok',
})
const tab =
  'tap flex h-12 min-w-0 items-center justify-center gap-1.5 rounded-full whitespace-nowrap text-sm font-semibold'
const heading = 'mb-[5px] text-[17px] leading-[25px] font-semibold'

export default function ClubsPage() {
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const mine = params.get('mine') === '1'
  const showAll = params.get('all') === '1' || Boolean(query.trim())
  const joined = clubs.filter((club) => membershipStatus(club) === 'สมาชิก')
  const matches = clubs.filter((club) => (club.name + club.category).includes(query.trim()))
  const nonMembers = matches.filter((club) => !joined.includes(club))
  const featured = featuredClubIds
    .flatMap((id) => nonMembers.filter((club) => club.id === id))
    .slice(0, 4)
  const discoverable = showAll || !featured.length ? nonMembers : featured
  const groups = [
    { title: 'ชมรมที่ยังไม่ได้เป็นสมาชิก', list: mine ? [] : discoverable, member: false },
    { title: 'ชมรมของฉัน', list: matches.filter((club) => joined.includes(club)), member: true },
  ]

  function searchWith(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    return next
  }

  return (
    <div className="px-4 pt-2.5 text-ink">
      <nav
        aria-label="สำรวจและจัดการสมาชิกชมรม"
        className="grid grid-cols-2 gap-1 rounded-full bg-frost-soft p-1"
      >
        <Link
          className={cn(tab, mine && 'bg-accent text-white')}
          aria-current={mine ? 'page' : undefined}
          to={{ search: searchWith('mine', '1').toString() }}
        >
          <Users aria-hidden size={17} strokeWidth={2.2} /> สมาชิก{' '}
          <span className="text-xs font-medium opacity-75">{joined.length} ชมรม</span>
        </Link>
        <Link
          className={cn(tab, !mine && 'bg-accent font-bold text-white')}
          aria-current={!mine ? 'page' : undefined}
          to={{ search: searchWith('mine', '').toString() }}
        >
          <UserPlus aria-hidden size={17} strokeWidth={2.2} /> ขอเข้าร่วมชมรม
        </Link>
      </nav>
      <div className="mt-5 grid gap-3">
        <div className="px-1">
          <h1 className="text-[28px] leading-9 font-semibold tracking-[-0.02em]">สำรวจชมรม</h1>
          <p className="mt-1 text-[15px] leading-[23px] text-ink-muted">
            บางชมรมให้คนนอกยืมได้เลย บางชมรมต้องเป็นสมาชิกก่อน ดูได้จากป้ายของแต่ละชมรม
          </p>
        </div>
        <form
          role="search"
          className="flex min-h-11 items-center gap-2.5 rounded-full bg-white pr-1.5 pl-[18px] text-ink-muted"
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
            type="submit"
            aria-label="ค้นหาชมรม"
            className="tap grid size-11 shrink-0 place-items-center rounded-full bg-accent text-white"
          >
            <ArrowRight aria-hidden size={18} />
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
                  <div className="flex items-baseline justify-between gap-2">
                    <h2 className={heading}>{title}</h2>
                    {member && <span className="text-xs text-ink-muted">{list.length} ชมรม</span>}
                  </div>
                  <ul>
                    {list.map((club) => {
                      const status = membershipStatus(club)
                      const application = getClubApplicationDate(club.id)
                      const inventory = searchableEquipment.filter(
                        (item) => (item.club ?? photographyClub) === club.name,
                      )
                      const equipmentCount = inventory.reduce(
                        (total, item) => total + item.total,
                        0,
                      )
                      const open = inventory.some((item) => item.permission !== 'members-only')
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
                            : 'ขอเข้าร่วม'
                      const artwork = clubArtwork[club.id]

                      return (
                        <li
                          key={club.id}
                          className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-3 not-last:shadow-[inset_0_-1px_0_#e3e7f1]"
                        >
                          <span className="grid size-14 place-items-center rounded-2xl bg-sunken">
                            {artwork ? (
                              <img src={artwork} alt="" className="size-12 object-contain" />
                            ) : (
                              <Users aria-hidden size={26} className="text-ink-muted" />
                            )}
                          </span>
                          <div className="flex min-w-0 flex-col items-start gap-1">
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
                          <MemberOriginLink
                            className={cn(
                              'tap flex min-h-10 items-center justify-center rounded-full px-3.5 text-[13px] font-semibold whitespace-nowrap',
                              status === 'รออนุมัติ'
                                ? 'bg-[#e8ebf2] text-[#4d4d45]'
                                : member || status === 'รอเปิดใช้'
                                  ? 'bg-sunken text-ink'
                                  : 'bg-accent text-white',
                            )}
                            to={{ pathname: '/member/clubs/' + club.id, search: params.toString() }}
                            aria-label={`${action} ${club.name}`}
                          >
                            {action}
                          </MemberOriginLink>
                        </li>
                      )
                    })}
                  </ul>
                </section>
              ),
          )}
          {groups.every((group) => !group.list.length) && (
            <p role="status" className="rounded-[24px] bg-white p-4 text-ink-muted">
              {query.trim() ? 'ไม่พบชมรมที่ตรงกับคำค้น' : 'ยังไม่มีชมรมในรายการ'}
            </p>
          )}
        </div>
        <div className="flex flex-wrap justify-center gap-x-4 text-sm font-semibold text-accent">
          {!mine && !showAll && featured.length > 0 && nonMembers.length > featured.length && (
            <Link
              className="inline-flex min-h-11 items-center"
              to={{ search: searchWith('all', '1').toString() }}
            >
              ดูชมรมทั้งหมด
            </Link>
          )}
          <MemberOriginLink className="inline-flex min-h-11 items-center" to="/member/clubs/new">
            ขอเปิดใช้งานชมรม
          </MemberOriginLink>
        </div>
      </div>
    </div>
  )
}
