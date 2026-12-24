import { Search, ShieldCheck, UserPlus } from 'lucide-react'
import { useMemo, useState } from 'react'
import Modal from '../../features/group-admin/components/Modal'

interface StaffMember {
  id: string
  initials: string
  name: string
  studentId: string
  role: string
  active: boolean
}

interface MemberOption {
  id: string
  initials: string
  name: string
  studentId: string
}

const memberOptions: MemberOption[] = [
  { id: 'm1', initials: 'กน', name: 'กนกวรรณ สุขใจ', studentId: '65010123' },
  { id: 'm2', initials: 'พช', name: 'พชรพล ใจงาม', studentId: '65010222' },
  { id: 'm3', initials: 'ศร', name: 'ศรัณย์ เมธา', studentId: '65010456' },
]

const initialStaff: StaffMember[] = [
  {
    id: 's1',
    initials: 'อว',
    name: 'อรัญญา วัฒนะ',
    studentId: '64010218',
    role: 'หัวหน้าฝ่ายกิจกรรม',
    active: true,
  },
  {
    id: 's2',
    initials: 'ธต',
    name: 'ธราธร ตั้งใจ',
    studentId: '64010402',
    role: 'หัวหน้าฝ่ายเทคนิค',
    active: true,
  },
]

const roles = ['หัวหน้าฝ่ายกิจกรรม', 'หัวหน้าฝ่ายเทคนิค', 'ผู้ดูแลอุปกรณ์', 'ผู้ประสานงาน']

export default function StaffManagementPage() {
  const [staff, setStaff] = useState(initialStaff)
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState('')
  const [role, setRole] = useState('')
  const [notice, setNotice] = useState('')

  const filteredMembers = useMemo(() => {
    const query = search.trim().toLocaleLowerCase()
    return memberOptions.filter(
      (member) =>
        !staff.some((person) => person.id === member.id) &&
        `${member.name} ${member.studentId}`.toLocaleLowerCase().includes(query),
    )
  }, [search, staff])

  const addStaff = () => {
    const member = memberOptions.find((option) => option.id === selectedId)
    if (!member || !role) return
    setStaff((current) => [...current, { ...member, role, active: true }])
    setOpen(false)
    setSearch('')
    setSelectedId('')
    setRole('')
    setNotice(`แต่งตั้ง ${member.name} เป็น Staff แล้ว`)
  }

  return (
    <section className="space-y-4">
      <header className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-[#4F46E5]">
          <ShieldCheck className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="text-xl font-bold tracking-tight text-slate-900">รายชื่อ Staff ชมรม</h1>
          <p className="mt-1 text-sm text-slate-500">{staff.length} คนในทีมงาน</p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#5B6AF0] to-[#7C6EF7] px-3 text-sm font-semibold text-white shadow-[0_6px_20px_rgba(91,106,240,.18)] transition hover:-translate-y-0.5 active:scale-[0.98]"
        >
          <UserPlus className="h-4 w-4" aria-hidden="true" />
          เพิ่ม Staff
        </button>
      </header>

      {notice && (
        <p
          role="status"
          className="rounded-xl bg-emerald-50 p-3 text-sm font-medium text-emerald-700"
        >
          {notice}
        </p>
      )}

      <div className="space-y-3">
        {staff.map((person) => (
          <article
            key={person.id}
            className="flex items-center gap-3 rounded-2xl border border-indigo-50 bg-white p-4 shadow-[0_4px_18px_rgba(91,106,240,0.08)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(91,106,240,0.12)]"
          >
            <span
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br font-bold ${person.id === 's1' ? 'from-amber-100 to-rose-100 text-amber-800' : 'from-sky-100 to-indigo-100 text-sky-800'}`}
            >
              {person.initials}
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="truncate font-semibold text-slate-900">{person.name}</h2>
              <p className="mt-1 text-xs tabular-nums text-slate-500">
                {person.role} · {person.studentId}
              </p>
              <span className="mt-2 inline-flex rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-[#4F46E5]">
                Staff
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-label={`สถานะ ${person.name}`}
              aria-checked={person.active}
              onClick={() =>
                setStaff((current) =>
                  current.map((item) =>
                    item.id === person.id ? { ...item, active: !item.active } : item,
                  ),
                )
              }
              className={`relative flex h-11 w-14 shrink-0 items-center rounded-full px-1 transition-colors ${person.active ? 'bg-gradient-to-r from-[#5B6AF0] to-[#7C6EF7]' : 'bg-slate-300'}`}
            >
              <span
                className={`h-6 w-6 rounded-full bg-white shadow-sm transition-transform ${person.active ? 'translate-x-6' : 'translate-x-0'}`}
              />
            </button>
          </article>
        ))}
      </div>

      <Modal open={open} title="แต่งตั้ง Staff" onClose={() => setOpen(false)}>
        <label className="flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 px-3">
          <Search className="h-4 w-4 text-slate-400" aria-hidden="true" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="ค้นหาสมาชิก"
            className="min-w-0 flex-1 outline-none"
          />
        </label>
        <div className="mt-3 max-h-48 space-y-2 overflow-y-auto">
          {filteredMembers.map((member) => (
            <button
              key={member.id}
              type="button"
              aria-pressed={selectedId === member.id}
              onClick={() => setSelectedId(member.id)}
              className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left ${selectedId === member.id ? 'border-[#4F46E5] bg-indigo-50' : 'border-slate-100'}`}
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-indigo-100 to-violet-100 text-sm font-bold text-[#5B6AF0]">
                {member.initials}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{member.name}</span>
                <span className="text-xs tabular-nums text-slate-500">{member.studentId}</span>
              </span>
              {selectedId === member.id && (
                <span
                  className="h-4 w-4 rounded-full border-[5px] border-[#4F46E5]"
                  aria-label="เลือกแล้ว"
                />
              )}
            </button>
          ))}
          {!filteredMembers.length && (
            <p className="rounded-xl bg-slate-50 p-3 text-center text-sm text-slate-500">
              ไม่พบสมาชิกที่สามารถแต่งตั้งได้
            </p>
          )}
        </div>
        <label className="mt-4 block text-sm font-medium text-slate-700">
          ตำแหน่ง
          <select
            value={role}
            onChange={(event) => setRole(event.target.value)}
            className="mt-2 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3"
          >
            <option value="">เลือกตำแหน่ง</option>
            {roles.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          disabled={!selectedId || !role}
          onClick={addStaff}
          className="mt-5 min-h-12 w-full rounded-2xl bg-gradient-to-r from-[#5B6AF0] to-[#7C6EF7] font-semibold text-white shadow-[0_6px_20px_rgba(91,106,240,.18)] transition active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
        >
          ยืนยันแต่งตั้งเป็น Staff
        </button>
      </Modal>
    </section>
  )
}
