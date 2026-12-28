import MemberOriginLink from '../../components/member/MemberOriginLink'
import {
  Award,
  Bell,
  Check,
  ChevronRight,
  Info,
  LogOut,
  ShieldCheck,
  TriangleAlert,
  User,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { useRef } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { signOut } from '../../features/auth/session'
import { activationRequests, clubs, membershipStatus } from '../../features/clubs/club-directory'
import { getMemberNotices } from '../../features/notifications/summary'
import { getScoreCase, scoreCaseQuery } from '../../features/reliability-score/score-data'

const panel = 'rounded-[26px] bg-white'
const menuRow =
  'tap group relative flex min-h-[65px] w-full items-center gap-3 px-3.5 py-2.5 text-left not-last:after:absolute not-last:after:inset-x-[66px_14px] not-last:after:bottom-0 not-last:after:border-b not-last:after:border-[#e9edf5]'

type MenuItemProps = { icon: LucideIcon; title: string; description: string } & (
  { to: string; onClick?: never } | { to?: never; onClick: () => void }
)

function ProfileMenuItem({ icon: Icon, title, description, to, onClick }: MenuItemProps) {
  const content = (
    <>
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-sunken">
        <Icon aria-hidden size={18} />
      </span>
      <span className="min-w-0 flex-1">
        <strong className="block text-[15px] leading-[21px] font-semibold">{title}</strong>
        <small className="mt-0.5 block text-xs leading-[18px] text-ink-muted">{description}</small>
      </span>
      <ChevronRight aria-hidden size={16} className="shrink-0 text-[#98a2b7]" />
    </>
  )

  return to ? (
    <MemberOriginLink className={menuRow} to={to}>
      {content}
    </MemberOriginLink>
  ) : (
    <button type="button" className={menuRow} aria-haspopup="dialog" onClick={onClick}>
      {content}
    </button>
  )
}

export default function ProfilePage() {
  const [params] = useSearchParams()
  const scenario = params.get('case')
  const newMember = scenario === 'new'
  const scoreQuery = scoreCaseQuery(scenario)
  const personalInfo = useRef<HTMLDialogElement>(null)
  const help = useRef<HTMLDialogElement>(null)
  const name = newMember ? 'Nattawut Wattanakul' : 'สมชาย ใจดี'
  const studentId = newMember ? '660610128' : '660610999'
  const memberships = clubs.filter((club) => membershipStatus(club) === 'สมาชิก')
  const clubsPath = `/member/clubs?mine=1${scoreQuery.replace('?', '&')}`
  const scorePath = `/member/reliability-score${scoreQuery}`
  const notificationsPath = `/member/notifications${scoreQuery}`
  const score = getScoreCase(scenario)
  const inspections = getMemberNotices(scenario).filter((notice) => notice.verified)
  const inspectionAction = score.actions.find((action) => 'to' in action)
  const resultCount = inspections.length || Number(inspectionAction?.kind === 'damage')
  const activations = activationRequests()
  const stats = [
    {
      to: `/member/history?tab=history${scoreQuery ? '&' + scoreQuery.slice(1) : ''}`,
      icon: Award,
      value: newMember ? 0 : 12,
      unit: 'ครั้ง',
      label: 'ยืมสำเร็จ',
    },
    { to: clubsPath, icon: Users, value: memberships.length, unit: 'ชมรม', label: 'ที่เป็นสมาชิก' },
    { to: scorePath, icon: ShieldCheck, value: score.score.toFixed(1), label: 'คะแนน' },
  ]

  return (
    <>
      <header className="flex items-center gap-2 px-4 pt-[max(18px,env(safe-area-inset-top))]">
        <h1 className="flex-1 pl-1 text-2xl leading-8 font-semibold">โปรไฟล์</h1>
        <MemberOriginLink
          className="tap grid size-12 shrink-0 place-items-center rounded-full bg-frost"
          to={notificationsPath}
          aria-label="การแจ้งเตือน"
        >
          <Bell aria-hidden size={20} />
        </MemberOriginLink>
      </header>
      <div className="grid gap-3 px-4 pt-2">
        <section aria-label="บัญชีผู้ใช้" className="flex flex-col items-center pt-2 pb-1 text-center">
          <div className="relative grid size-28 place-items-center rounded-full border-4 border-white bg-[linear-gradient(135deg,#c7ccff,#eef0ff)] text-[38px] leading-none font-semibold text-accent-strong shadow-[0_12px_28px_#1e286429]">
            <span aria-hidden="true">{newMember ? 'NW' : 'สจ'}</span>
            <span
              aria-label="ยืนยันตัวตนแล้ว"
              className="absolute right-0.5 bottom-1 grid size-7 place-items-center rounded-full border-[3px] border-white bg-accent text-white"
            >
              <Check aria-hidden size={13} strokeWidth={3} />
            </span>
          </div>
          <h2 className="mt-3.5 text-2xl leading-8 font-semibold">{name}</h2>
          <p className="mt-0.5 text-sm leading-[22px] text-ink-muted">
            รหัสนักศึกษา {studentId} · คณะวิศวกรรมศาสตร์
          </p>
        </section>
        <section
          aria-label="สรุปบัญชี"
          className={`${panel} grid grid-cols-3 divide-x divide-[#e3e6ef] px-1.5 py-3`}
        >
          {stats.map(({ to, icon: Icon, value, unit, label }) => (
            <MemberOriginLink
              key={label}
              to={to}
              className="tap grid min-w-0 justify-items-center py-1 text-center"
            >
              <span className="flex items-center justify-center gap-[5px] text-[17px] leading-6 font-semibold text-accent">
                <Icon aria-hidden size={16} strokeWidth={2.2} />
                {value}
                {unit && <span className="text-[13px] font-medium">{unit}</span>}
              </span>
              <small className="flex items-center text-xs leading-6 text-ink-muted">
                {label}
                {!unit && <ChevronRight aria-hidden size={11} />}
              </small>
            </MemberOriginLink>
          ))}
        </section>
        {(inspections.length > 0 || inspectionAction) && (
          <Link
            to={
              inspections.length > 1
                ? notificationsPath
                : (inspections[0]?.to ?? inspectionAction?.to ?? scorePath)
            }
            className="tap flex min-h-11 items-center gap-3 rounded-[20px] bg-[#ffe3e1] px-3.5 py-2.5 text-sm leading-5 text-[#a8231e]"
          >
            <TriangleAlert aria-hidden size={18} className="shrink-0" />
            <span className="flex-1">
              <strong className="font-semibold">
                {resultCount ? `มีผลตรวจ ${resultCount} รายการ` : 'มีรายการรอตรวจสอบ'}
              </strong>{' '}
              · ดูรายละเอียด
            </span>
            <ChevronRight aria-hidden size={16} />
          </Link>
        )}
        <section aria-labelledby="profile-menu-title" className="mt-1.5 grid gap-3">
          <h2
            id="profile-menu-title"
            className="px-1.5 text-[13px] font-semibold tracking-[.02em] text-ink-muted"
          >
            บัญชี
          </h2>
          <div className={`${panel} py-1`}>
            <ProfileMenuItem
              icon={User}
              title="ข้อมูลส่วนตัว"
              description="ชื่อ รหัสนักศึกษา คณะ"
              onClick={() => personalInfo.current?.showModal()}
            />
            <ProfileMenuItem
              icon={ShieldCheck}
              title="คะแนนความน่าเชื่อถือ"
              description="ดูว่าคะแนนขึ้นลงจากอะไร"
              to={scorePath}
            />
            <ProfileMenuItem
              icon={Users}
              title="ชมรมของฉัน"
              description={
                memberships.map((club) => club.name.replace(/^ชมรม/, '')).join(' · ') ||
                'ดูสถานะสมาชิกชมรม'
              }
              to={clubsPath}
            />
          </div>
        </section>
        <section aria-labelledby="profile-settings-title" className="mt-1.5 grid gap-3">
          <h2
            id="profile-settings-title"
            className="px-1.5 text-[13px] font-semibold tracking-[.02em] text-ink-muted"
          >
            การตั้งค่า
          </h2>
          <div className={`${panel} py-1`}>
            <ProfileMenuItem
              icon={Bell}
              title="การแจ้งเตือน"
              description="เตือนก่อนถึงเวลาคืน · ผลคำขอ"
              to={notificationsPath}
            />
            <ProfileMenuItem
              icon={Info}
              title="ช่วยเหลือ"
              description="วิธียืม วิธีคืน ติดต่อ Staff"
              onClick={() => help.current?.showModal()}
            />
          </div>
        </section>
        <Link
          to="/member/login"
          onClick={signOut}
          replace
          className="tap flex h-[52px] items-center justify-center gap-2 rounded-full text-[15px] font-semibold text-[#a8231e]"
        >
          <LogOut aria-hidden size={18} />
          ออกจากระบบ
        </Link>
      </div>
      <dialog
        ref={personalInfo}
        className="member-request-dialog"
        aria-labelledby="profile-details-heading"
      >
        <h2 id="profile-details-heading">ข้อมูลส่วนตัว</h2>
        <dl className="member-receipt-facts">
          <div>
            <dt>ชื่อ</dt>
            <dd>{name}</dd>
          </div>
          <div>
            <dt>รหัสนักศึกษา</dt>
            <dd>{studentId}</dd>
          </div>
          <div>
            <dt>คณะ</dt>
            <dd>วิศวกรรมศาสตร์</dd>
          </div>
        </dl>
        {activations.length > 0 && (
          <ul className="mt-3 grid gap-2">
            {activations.map((entry) => (
              <li key={entry.key}>
                {entry.name} · {entry.approved ? 'Group Admin' : 'รอเปิดใช้'}
              </li>
            ))}
          </ul>
        )}
        <Link
          to="/member/login"
          className="inline-flex min-h-11 items-center text-sm font-semibold text-accent-strong"
        >
          สลับบทบาท / ชมรม
        </Link>
        <form method="dialog" className="member-flow-actions">
          <button>ปิด</button>
        </form>
      </dialog>
      <dialog ref={help} className="member-request-dialog" aria-labelledby="profile-help-heading">
        <h2 id="profile-help-heading">ช่วยเหลือ</h2>
        <div className="grid gap-2 text-sm">
          <p>
            <Link
              className="font-semibold text-accent-strong underline"
              to={`/member/equipment${scoreQuery}`}
            >
              วิธียืมอุปกรณ์
            </Link>{' '}
            · เลือกอุปกรณ์และช่วงเวลา แล้วส่งคำขอให้ชมรม
          </p>
          <p>
            <Link className="font-semibold text-accent-strong underline" to="/member/borrowings">
              วิธีคืนอุปกรณ์
            </Link>{' '}
            · เปิดใบคืนจากรายการที่กำลังยืม แล้วทำตามขั้นตอนในใบคืน
          </p>
          <p>ติดต่อ Staff ของชมรมได้ที่จุดรับ–คืนตามรายละเอียดของรายการยืม</p>
        </div>
        <form method="dialog" className="member-flow-actions">
          <button>ปิด</button>
        </form>
      </dialog>
    </>
  )
}
