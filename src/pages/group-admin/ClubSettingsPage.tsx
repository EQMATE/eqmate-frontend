import { useState } from 'react'
import { Bot, ChartNoAxesColumn, ChevronRight, Pencil, ShieldCheck, UserPlus, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { ClubInfo } from '../../types/groupAdmin'

const club: ClubInfo = {
  id: 'club-robotics',
  name: 'ชมรมหุ่นยนต์มหาวิทยาลัย',
  type: 'เทคโนโลยี',
  description: 'พื้นที่สร้างสรรค์และพัฒนาโครงงานด้านหุ่นยนต์ อิเล็กทรอนิกส์ และเทคโนโลยี',
  memberCount: 48,
  establishedYear: 2564,
}

export default function ClubSettingsPage() {
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(club.name)
  const [description, setDescription] = useState(club.description)

  return (
    <section className="space-y-4">
      <div className="rounded-3xl bg-white p-5 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-indigo-100 text-[#4F46E5]"><Bot className="h-8 w-8" strokeWidth={1.75} aria-hidden="true" /></div>
          <div className="min-w-0 flex-1">
            <p className="text-xs text-[#4F46E5]">รหัสชมรม {club.id}</p>
            <h1 className="truncate text-xl font-bold">{name}</h1>
            <p className="mt-1 text-sm text-slate-500">{club.memberCount} สมาชิก · ก่อตั้ง {club.establishedYear}</p>
          </div>
        </div>
      </div>

      {editing ? (
        <div className="rounded-3xl bg-white p-5">
          <h2 className="mb-4 font-bold">แก้ไขข้อมูลชมรม</h2>
          <label className="block text-sm">ชื่อชมรม<input value={name} onChange={(event) => setName(event.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3" /></label>
          <label className="mt-3 block text-sm">คำอธิบาย<textarea value={description} onChange={(event) => setDescription(event.target.value)} className="mt-1 min-h-28 w-full rounded-xl border border-slate-200 px-3 py-3" /></label>
          <button type="button" onClick={() => setEditing(false)} className="mt-4 w-full rounded-2xl bg-[#4F46E5] py-3 font-bold text-white">บันทึกข้อมูล</button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3">
            <Link to="/group-admin/members" className="rounded-2xl bg-white p-4">
              <Users className="h-5 w-5 text-[#4F46E5]" strokeWidth={1.75} aria-hidden="true" /><p className="mt-2 font-bold">รายชื่อสมาชิก</p><p className="mt-1 text-xs text-slate-500">ดูและจัดการบทบาท</p>
            </Link>
            <Link to="/group-admin/members?tab=requests" className="rounded-2xl bg-white p-4">
              <UserPlus className="h-5 w-5 text-[#4F46E5]" strokeWidth={1.75} aria-hidden="true" /><p className="mt-2 font-bold">คำขอเข้าร่วม</p><p className="mt-1 text-xs text-[#4F46E5]">3 คำขอรออนุมัติ</p>
            </Link>
          </div>
          <button type="button" onClick={() => setEditing(true)} className="flex w-full items-center justify-between rounded-2xl bg-white p-4 text-left">
            <span className="flex items-center gap-3"><Pencil className="h-5 w-5 text-slate-500" strokeWidth={1.75} aria-hidden="true" /><b>แก้ไขข้อมูลชมรม</b></span><ChevronRight className="h-5 w-5 text-slate-400" strokeWidth={1.75} aria-hidden="true" />
          </button>
          <Link to="/group-admin/staff" className="flex items-center justify-between rounded-2xl bg-white p-4">
            <span className="flex items-center gap-3"><ShieldCheck className="h-5 w-5 text-slate-500" strokeWidth={1.75} aria-hidden="true" /><b>รายชื่อ Staff</b></span><ChevronRight className="h-5 w-5 text-slate-400" strokeWidth={1.75} aria-hidden="true" />
          </Link>
          <Link to="/group-admin/analytics" className="flex items-center justify-between rounded-2xl bg-white p-4">
            <span className="flex items-center gap-3"><ChartNoAxesColumn className="h-5 w-5 text-slate-500" strokeWidth={1.75} aria-hidden="true" /><b>ภาพรวมและสถิติ</b></span><ChevronRight className="h-5 w-5 text-slate-400" strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </>
      )}
    </section>
  )
}
