import { ChevronRight, ClipboardList, Crown, Pencil, ShieldCheck, Users } from 'lucide-react'
import { Link } from 'react-router-dom'

const menuItems = [
  { to: '/group-admin/members', title: 'รายชื่อสมาชิกชมรม', description: 'ค้นหา เพิ่ม และถอดสมาชิก', icon: Users },
  { to: '/group-admin/join-requests', title: 'คิวคำขอเข้าร่วมชมรม', description: 'พิจารณาผู้สมัครใหม่', icon: ClipboardList, badge: '3 รายการ' },
  { to: '/group-admin/club-info', title: 'แก้ไขข้อมูลชมรม', description: 'Club Info และช่องทางติดต่อ', icon: Pencil },
  { to: '/group-admin/staff', title: 'รายชื่อ Staff ชมรม', description: 'ดูรายชื่อทีมงานประจำชมรม', icon: ShieldCheck },
  { to: '/group-admin/leadership', title: 'โอน / แต่งตั้งประธาน', description: 'โอนสิทธิ์ Group Admin หรือแต่งตั้งประธานทดแทน', icon: Crown },
]

export default function ClubSettingsPage() {
  return (
    <section className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">บริหารชมรม</h1>
        <p className="mt-1 text-sm text-slate-500">จัดการข้อมูลและสมาชิกชมรมของคุณ</p>
      </header>

      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#5B6AF0] to-[#7465F7] font-semibold text-white">T</div>
        <div>
          <p className="font-bold text-slate-900">ชมรมถ่ายภาพ</p>
          <p className="mt-0.5 text-xs font-semibold text-[#5B6AF0]">บทบาท: Group Admin</p>
        </div>
      </div>

      <article className="club-profile-hero rounded-3xl border border-white bg-white p-7 text-center shadow-[0_8px_30px_rgba(91,106,240,0.06)]">
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-[#5B6AF0] to-[#7465F7] text-4xl font-semibold text-white shadow-[0_10px_24px_-6px_rgba(91,106,240,0.4)]">T</div>
        <h2 className="mt-4 text-xl font-bold text-slate-900">ชมรมถ่ายภาพ</h2>
        <p className="mt-1 text-sm text-slate-500">คณะวิศวกรรมศาสตร์ · ได้ตึก</p>
        <span className="mt-3 inline-flex rounded-full bg-indigo-50 px-4 py-1.5 text-xs font-semibold text-[#5B6AF0] ring-1 ring-indigo-100">บทบาท: Group Admin</span>
      </article>

      <div className="stats-card grid grid-cols-3 divide-x divide-slate-100 rounded-3xl border border-white bg-white py-5 px-2 text-center shadow-[0_8px_30px_rgba(91,106,240,0.06)]">
        <div><p className="text-2xl font-bold tabular-nums text-[#5B6AF0]">3</p><p className="mt-1 text-xs text-slate-500">สมาชิกทั้งหมด</p></div>
        <div><p className="text-2xl font-bold tabular-nums text-amber-500">3</p><p className="mt-1 text-xs text-slate-500">คำขอรออนุมัติ</p></div>
        <div><p className="text-2xl font-bold tabular-nums text-[#5B6AF0]">2</p><p className="mt-1 text-xs text-slate-500">Staff ชมรม</p></div>
      </div>

      <div className="space-y-3">
        {menuItems.map(({ to, title, description, icon: Icon, badge }) => (
          <Link key={to} to={to} className="home-menu-card flex items-center gap-4 rounded-2xl border border-white bg-white p-4 shadow-[0_6px_24px_rgba(91,106,240,.05)] transition-all duration-150 active:scale-[0.98]">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EEF2FF] text-[#5B6AF0]">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-bold text-slate-900">{title}</span>
              <span className="mt-0.5 block text-xs text-slate-500">{description}</span>
            </span>
            {badge && <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-200/70">{badge}</span>}
            <ChevronRight className="h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
          </Link>
        ))}
      </div>
    </section>
  )
}
