import { Search, Trash2, UserPlus, UsersRound } from 'lucide-react'
import { useMemo, useState } from 'react'
import Modal from '../../features/group-admin/components/Modal'

interface Member {
  id: string
  initials: string
  name: string
  studentId: string
  faculty: string
  email: string
  joinedAt: string
}

const initialMembers: Member[] = [
  {
    id: 'm1',
    initials: 'กน',
    name: 'กนกวรรณ สุขใจ',
    studentId: '65010123',
    faculty: 'คณะวิศวกรรมศาสตร์',
    email: 'kanokwan@eqmate.ac.th',
    joinedAt: '12 ม.ค. 2569',
  },
  {
    id: 'm2',
    initials: 'พช',
    name: 'พชรพล ใจงาม',
    studentId: '65010222',
    faculty: 'คณะวิศวกรรมศาสตร์',
    email: 'pacharaphon@eqmate.ac.th',
    joinedAt: '18 ม.ค. 2569',
  },
  {
    id: 'm3',
    initials: 'ศร',
    name: 'ศรัณย์ เมธา',
    studentId: '65010456',
    faculty: 'คณะวิศวกรรมศาสตร์',
    email: 'saran@eqmate.ac.th',
    joinedAt: '2 ก.พ. 2569',
  },
]

export default function MemberManagementPage() {
  const [members, setMembers] = useState(initialMembers)
  const [search, setSearch] = useState('')
  const [studentId, setStudentId] = useState('')
  const [addOpen, setAddOpen] = useState(false)
  const [selected, setSelected] = useState<Member | null>(null)
  const [notice, setNotice] = useState('')

  const visibleMembers = useMemo(() => {
    const query = search.trim().toLocaleLowerCase()
    return members.filter((member) =>
      `${member.name} ${member.studentId} ${member.faculty}`.toLocaleLowerCase().includes(query),
    )
  }, [members, search])

  const addMember = () => {
    const id = studentId.trim()
    if (!id) return
    const nextMember: Member = {
      id: `m${Date.now()}`,
      initials: 'ส',
      name: 'สมาชิกใหม่',
      studentId: id,
      faculty: 'คณะวิศวกรรมศาสตร์',
      email: `${id}@student.cmu.ac.th`,
      joinedAt: 'วันนี้',
    }
    setMembers((current) => [nextMember, ...current])
    setStudentId('')
    setAddOpen(false)
    setNotice('เพิ่มสมาชิกเข้าชมรมแล้ว')
  }

  const removeMember = () => {
    if (!selected) return
    setMembers((current) => current.filter((member) => member.id !== selected.id))
    setSelected(null)
    setNotice('ถอดสมาชิกออกจากชมรมแล้ว')
  }

  return (
    <section className="space-y-4">
      <header className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-[#4F46E5]">
          <UsersRound className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="text-xl font-bold tracking-tight text-slate-900">รายชื่อสมาชิก</h1>
          <p className="mt-1 text-sm text-slate-500">{members.length} คนในชมรม</p>
        </div>
      </header>

      <div className="flex gap-2">
        <label className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-xl border border-indigo-50 bg-white px-3 shadow-[0_4px_18px_rgba(91,106,240,0.08)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_6px_20px_rgba(91,106,240,0.12)]">
          <Search className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="ค้นหาชื่อหรือรหัสนักศึกษา"
            className="min-w-0 flex-1 bg-transparent text-sm outline-none"
          />
        </label>
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#5B6AF0] to-[#7C6EF7] px-3 text-sm font-semibold text-white shadow-[0_6px_20px_rgba(91,106,240,0.18)] transition duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
        >
          <UserPlus className="h-4 w-4" aria-hidden="true" />
          เพิ่มสมาชิก
        </button>
      </div>

      {notice && (
        <p
          role="status"
          className="rounded-xl bg-emerald-50 p-3 text-sm font-medium text-emerald-700"
        >
          {notice}
        </p>
      )}

      <div className="space-y-3">
        {visibleMembers.map((member) => (
          <button
            key={member.id}
            type="button"
            onClick={() => setSelected(member)}
            className="flex min-h-20 w-full items-center gap-3 rounded-2xl border border-indigo-50 bg-white p-4 text-left shadow-[0_4px_18px_rgba(91,106,240,.07)] transition hover:-translate-y-0.5 hover:border-indigo-100 hover:shadow-[0_8px_24px_rgba(91,106,240,.12)] active:scale-[0.99]"
          >
            <span
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br font-bold ${
                member.id === 'm1'
                  ? 'from-rose-100 to-orange-100 text-rose-700'
                  : member.id === 'm2'
                    ? 'from-sky-100 to-indigo-100 text-sky-700'
                    : 'from-emerald-100 to-teal-100 text-emerald-700'
              }`}
            >
              {member.initials}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold text-slate-900">{member.name}</span>
              <span className="mt-1 block text-xs tabular-nums text-slate-500">
                {member.studentId} · {member.faculty}
              </span>
            </span>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
              Member
            </span>
          </button>
        ))}
        {!visibleMembers.length && (
          <div className="rounded-2xl border border-indigo-50 bg-white p-8 text-center text-sm text-slate-500">
            ไม่พบสมาชิกที่ค้นหา
          </div>
        )}
      </div>

      <Modal open={addOpen} title="เพิ่มสมาชิกเข้าชมรม" onClose={() => setAddOpen(false)}>
        <label className="block text-sm font-medium text-slate-700">
          รหัสนักศึกษา
          <input
            autoFocus
            value={studentId}
            onChange={(event) => setStudentId(event.target.value)}
            placeholder="เช่น 65013022"
            inputMode="numeric"
            className="mt-2 min-h-12 w-full rounded-xl border border-slate-200 px-3 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
          />
        </label>
        <button
          type="button"
          disabled={!studentId.trim()}
          onClick={addMember}
          className="mt-5 min-h-12 w-full rounded-2xl bg-gradient-to-r from-[#5B6AF0] to-[#7C6EF7] font-semibold text-white shadow-[0_6px_20px_rgba(91,106,240,.18)] transition active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
        >
          ยืนยันเพิ่มสมาชิก
        </button>
      </Modal>

      <Modal open={selected !== null} title="รายละเอียดสมาชิก" onClose={() => setSelected(null)}>
        {selected && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-rose-100 to-orange-100 text-lg font-bold text-rose-700">
                {selected.initials}
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="font-bold text-slate-900">{selected.name}</h2>
                <p className="text-sm tabular-nums text-slate-500">
                  {selected.studentId} · {selected.faculty}
                </p>
              </div>
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600">
                Member
              </span>
            </div>
            <div className="rounded-xl bg-slate-50 p-3 text-sm">
              <p>
                <span className="text-slate-500">อีเมล:</span> {selected.email}
              </p>
              <p className="mt-1 tabular-nums">
                <span className="text-slate-500">เข้าร่วมเมื่อ:</span> {selected.joinedAt}
              </p>
            </div>
            <button
              type="button"
              onClick={removeMember}
              className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 text-sm font-semibold text-rose-600 transition hover:bg-rose-100 active:scale-[0.99]"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              ถอดออกจากชมรม
            </button>
          </div>
        )}
      </Modal>
    </section>
  )
}
