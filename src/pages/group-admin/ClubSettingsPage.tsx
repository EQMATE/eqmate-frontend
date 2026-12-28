import {
  ChevronRight,
  ClipboardList,
  IdCard,
  Settings2,
  ShieldCheck,
  UsersRound,
} from 'lucide-react'
import { Link } from 'react-router-dom'

const menuItems = [
  {
    to: '/group-admin/members',
    title: 'รายชื่อสมาชิกชมรม',
    description: 'ค้นหา เพิ่ม และถอดสมาชิก',
    icon: UsersRound,
  },
  {
    to: '/group-admin/join-requests',
    title: 'คิวคำขอเข้าร่วมชมรม',
    description: 'พิจารณาผู้สมัครใหม่',
    icon: ClipboardList,
    badge: '3 รายการ',
  },
  {
    to: '/group-admin/club-info',
    title: 'แก้ไขข้อมูลชมรม',
    description: 'Club Info และช่องทางติดต่อ',
    icon: IdCard,
  },
  {
    to: '/group-admin/staff',
    title: 'รายชื่อ Staff ชมรม',
    description: 'ดูรายชื่อทีมงานประจำชมรม',
    icon: ShieldCheck,
  },
]

export default function ClubSettingsPage() {
  return (
    <section className="space-y-5">
      <header>
        <h1 className="text-xl font-bold tracking-tight text-slate-900">บริหารชมรม</h1>
        <p className="mt-1 text-sm text-slate-500">จัดการข้อมูลและสมาชิกชมรมของคุณ</p>
      </header>

      <article className="rounded-2xl border border-white/80 bg-white/85 p-5 shadow-[0_6px_24px_rgba(91,106,240,0.10)]">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#5B6AF0] to-[#7C6EF7] text-2xl font-bold text-white shadow-[0_8px_24px_rgba(91,106,240,.2)]">
            T
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-lg font-bold text-slate-900">ชมรมถ่ายภาพ</h2>
            <p className="mt-1 text-sm text-slate-500">คณะวิศวกรรมศาสตร์ · ได้ตึก</p>
            <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-[#4F46E5]">
              <Settings2 className="h-3.5 w-3.5" aria-hidden="true" />
              บทบาท: Group Admin
            </span>
          </div>
        </div>
      </article>

      <div className="grid grid-cols-3 divide-x divide-slate-100 rounded-2xl border border-white/80 bg-white/85 p-4 text-center shadow-[0_6px_24px_rgba(91,106,240,0.10)]">
        <div>
          <p className="text-xl font-bold tabular-nums text-slate-900">3</p>
          <p className="mt-1 text-[11px] leading-4 text-slate-500">สมาชิกทั้งหมด</p>
        </div>
        <div>
          <p className="text-xl font-bold tabular-nums text-amber-600">3</p>
          <p className="mt-1 text-[11px] leading-4 text-slate-500">คำขอรออนุมัติ</p>
        </div>
        <div>
          <p className="text-xl font-bold tabular-nums text-slate-900">2</p>
          <p className="mt-1 text-[11px] leading-4 text-slate-500">Staff ชมรม</p>
        </div>
      </div>

      <div className="space-y-3">
        {menuItems.map(({ to, title, description, icon: Icon, badge }) => (
          <Link
            key={to}
            to={to}
            className="flex items-center gap-3 rounded-2xl border border-indigo-50 bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-[0_6px_20px_rgba(91,106,240,0.12)] active:scale-[0.99]"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-50 to-sky-50 text-[#5B6AF0]">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold text-slate-900">{title}</span>
              <span className="mt-1 block text-xs text-slate-500">{description}</span>
            </span>
            {badge && (
              <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-semibold text-amber-700">
                {badge}
              </span>
            )}
            <ChevronRight className="h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
          </Link>
        ))}
      </div>
    </section>
  )
}
