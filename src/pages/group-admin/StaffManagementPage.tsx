import { useState } from 'react'
import type { ClubStaff } from '../../types/groupAdmin'
import Modal from '../../features/group-admin/components/Modal'

const staffSeed: ClubStaff[] = [
  { id: 's1', name: 'กนกวรรณ ใจดี', studentId: '65123456', email: 'kanokwan@eqmate.ac.th', roleName: 'หัวหน้าชมรม', permissions: ['บริหารทั้งหมด'], active: true },
  { id: 's2', name: 'สมชาย ตั้งใจ', studentId: '65123470', email: 'somchai@eqmate.ac.th', roleName: 'ผู้ดูแลคลัง', permissions: ['จัดการอุปกรณ์', 'อนุมัติการยืม'], active: true },
]

export default function StaffManagementPage() {
  const [staff, setStaff] = useState(staffSeed)
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')

  const addStaff = () => {
    if (!name.trim()) return
    setStaff((current) => [...current, { id: `s${current.length + 1}`, name: name.trim(), studentId: '66124000', email: `${name.trim()}@eqmate.ac.th`, roleName: 'ผู้อนุมัติ', permissions: ['อนุมัติการยืม'], active: true }])
    setName('')
    setOpen(false)
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between"><h1 className="text-xl font-bold">รายชื่อ Staff</h1><button type="button" onClick={() => setOpen(true)} className="rounded-xl bg-[#4F46E5] px-4 py-2 text-sm font-bold text-white">+ เพิ่ม Staff</button></div>
      <div className="space-y-3">
        {staff.map((person) => (
          <article key={person.id} className="rounded-2xl bg-white p-4">
            <div className="flex items-start gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100 font-bold text-[#4F46E5]">{person.name.charAt(0)}</span>
              <div className="min-w-0 flex-1"><h2 className="font-bold">{person.name}</h2><p className="text-xs text-slate-500">{person.roleName} · {person.studentId}</p><div className="mt-2 flex flex-wrap gap-1">{person.permissions.map((permission) => <span key={permission} className="rounded-full bg-slate-100 px-2 py-1 text-xs text-slate-600">{permission}</span>)}</div></div>
              <button type="button" onClick={() => setStaff((current) => current.map((item) => item.id === person.id ? { ...item, active: !item.active } : item))} className={`mt-1 h-6 w-11 rounded-full p-1 ${person.active ? 'bg-[#4F46E5]' : 'bg-slate-300'}`}><span className={`block h-4 w-4 rounded-full bg-white transition ${person.active ? 'translate-x-5' : ''}`} /></button>
            </div>
          </article>
        ))}
      </div>
      <Modal open={open} title="เพิ่ม Staff" onClose={() => setOpen(false)}>
        <label className="block text-sm">ชื่อผู้ใช้งานจากรายชื่อสมาชิก<input value={name} onChange={(event) => setName(event.target.value)} placeholder="พิมพ์ชื่อสมาชิก" className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3" /></label>
        <button type="button" onClick={addStaff} className="mt-4 w-full rounded-2xl bg-[#4F46E5] py-3 font-bold text-white">เพิ่มและกำหนดสิทธิ์</button>
      </Modal>
    </section>
  )
}
