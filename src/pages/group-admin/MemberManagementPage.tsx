import { useState } from 'react'
import type { ClubMember } from '../../types/groupAdmin'
import Modal from '../../features/group-admin/components/Modal'

const members: ClubMember[] = [
  { id: 'm1', name: 'กนกวรรณ ใจดี', studentId: '65123456', email: 'kanokwan@eqmate.ac.th', role: 'staff', status: 'active', joinedAt: '12 ม.ค. 2567', borrowCount: 18 },
  { id: 'm2', name: 'พีรพัฒน์ กล้าได้', studentId: '65123457', email: 'peerawat@eqmate.ac.th', role: 'member', status: 'active', joinedAt: '18 ม.ค. 2567', borrowCount: 12 },
  { id: 'm3', name: 'มานี มีทรัพย์', studentId: '65123458', email: 'manee@eqmate.ac.th', role: 'member', status: 'active', joinedAt: '2 ก.พ. 2567', borrowCount: 7 },
]

const requests: ClubMember[] = [
  { id: 'r1', name: 'ชญานิศ มีแรง', studentId: '66123460', email: 'chayanit@eqmate.ac.th', role: 'member', status: 'pending', joinedAt: '-', borrowCount: 0 },
  { id: 'r2', name: 'ธนกฤต วงศ์ดี', studentId: '66123461', email: 'thanakrit@eqmate.ac.th', role: 'member', status: 'pending', joinedAt: '-', borrowCount: 0 },
  { id: 'r3', name: 'ศิริพร ใสสะอาด', studentId: '66123462', email: 'siriporn@eqmate.ac.th', role: 'member', status: 'pending', joinedAt: '-', borrowCount: 0 },
]

export default function MemberManagementPage() {
  const [tab, setTab] = useState<'members' | 'requests'>('members')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<ClubMember | null>(null)
  const [pendingRequests, setPendingRequests] = useState(requests)

  const visibleMembers = members.filter((member) => `${member.name} ${member.studentId}`.includes(search))

  return (
    <section className="space-y-4">
      <h1 className="text-xl font-bold">จัดการสมาชิก</h1>
      <div className="grid grid-cols-2 rounded-2xl bg-white p-1">
        <button type="button" onClick={() => setTab('members')} className={`rounded-xl py-3 text-sm font-semibold ${tab === 'members' ? 'bg-indigo-50 text-[#4F46E5]' : 'text-slate-500'}`}>รายชื่อสมาชิก</button>
        <button type="button" onClick={() => setTab('requests')} className={`rounded-xl py-3 text-sm font-semibold ${tab === 'requests' ? 'bg-indigo-50 text-[#4F46E5]' : 'text-slate-500'}`}>คำขอเข้าร่วม ({pendingRequests.length})</button>
      </div>

      {tab === 'members' ? (
        <>
          <label className="block rounded-2xl bg-white px-4">
            <span className="sr-only">ค้นหาสมาชิก</span>
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="ค้นชื่อหรือรหัสนักศึกษา" className="w-full py-4 outline-none" />
          </label>
          <div className="space-y-3">
            {visibleMembers.map((member) => (
              <button key={member.id} type="button" onClick={() => setSelected(member)} className="flex w-full items-center gap-3 rounded-2xl bg-white p-4 text-left">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-100 font-bold text-[#4F46E5]">{member.name.charAt(0)}</span>
                <span className="min-w-0 flex-1"><b className="block truncate">{member.name}</b><span className="text-xs text-slate-500">{member.studentId} · ยืม {member.borrowCount} ครั้ง</span></span>
                <span className={`rounded-full px-2 py-1 text-xs ${member.role === 'staff' ? 'bg-indigo-50 text-[#4F46E5]' : 'bg-slate-100 text-slate-600'}`}>{member.role === 'staff' ? 'Staff' : 'สมาชิก'}</span>
              </button>
            ))}
          </div>
        </>
      ) : (
        <div className="space-y-3">
          {pendingRequests.length === 0 && <div className="rounded-2xl bg-white p-8 text-center text-slate-500">ไม่มีคำขอค้างพิจารณา</div>}
          {pendingRequests.map((member) => (
            <article key={member.id} className="rounded-2xl bg-white p-4">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 font-bold">{member.name.charAt(0)}</span>
                <div><h2 className="font-bold">{member.name}</h2><p className="text-xs text-slate-500">{member.studentId}</p></div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setPendingRequests((current) => current.filter((item) => item.id !== member.id))} className="rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-600">ปฏิเสธ</button>
                <button type="button" onClick={() => setPendingRequests((current) => current.filter((item) => item.id !== member.id))} className="rounded-xl bg-[#4F46E5] py-2.5 text-sm font-semibold text-white">อนุมัติ</button>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal open={selected !== null} title="จัดการสมาชิก" onClose={() => setSelected(null)}>
        {selected && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-100 text-xl font-bold text-[#4F46E5]">{selected.name.charAt(0)}</span>
              <div><h3 className="font-bold">{selected.name}</h3><p className="text-sm text-slate-500">{selected.studentId}</p></div>
            </div>
            <dl className="grid grid-cols-2 gap-2 text-sm"><div className="rounded-xl bg-slate-50 p-3"><dt className="text-slate-500">อีเมล</dt><dd className="mt-1 break-all">{selected.email}</dd></div><div className="rounded-xl bg-slate-50 p-3"><dt className="text-slate-500">เข้าร่วม</dt><dd className="mt-1">{selected.joinedAt}</dd></div></dl>
            <button type="button" onClick={() => setSelected(null)} className="w-full rounded-xl border border-indigo-200 py-3 font-semibold text-[#4F46E5]">{selected.role === 'staff' ? 'เปลี่ยนเป็นสมาชิกทั่วไป' : 'แต่งตั้งเป็น Staff'}</button>
            <button type="button" onClick={() => setSelected(null)} className="w-full rounded-xl bg-red-50 py-3 font-semibold text-red-600">ลบออกจากชมรม</button>
          </div>
        )}
      </Modal>
    </section>
  )
}
