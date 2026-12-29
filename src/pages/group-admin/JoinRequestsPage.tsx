import { CalendarDays, ClipboardList, UserRoundCheck } from 'lucide-react'
import { useState } from 'react'
import { currentClub } from '../../features/auth/session'
import {
  clubs,
  decideMembership,
  getClubApplicationDate,
  getClubApplicationReason,
} from '../../features/clubs/club-directory'
import Modal from '../../features/group-admin/components/Modal'

interface JoinRequest {
  id: string
  initials: string
  name: string
  studentId: string
  faculty: string
  year: number
  appliedAt: string
  reason: string
  clubId?: string
}

const initialRequests: JoinRequest[] = [
  {
    id: 'j1',
    initials: 'นภ',
    name: 'นภัสชนก แสงทอง',
    studentId: '67014021',
    faculty: 'คณะวิศวกรรมศาสตร์',
    year: 2,
    appliedAt: '12 ธ.ค. 2569',
    reason: 'สนใจการถ่ายภาพและอยากพัฒนาทักษะการเล่าเรื่องผ่านภาพ รวมถึงเรียนรู้การใช้อุปกรณ์ถ่ายภาพให้ถูกวิธี',
  },
  {
    id: 'j2',
    initials: 'อต',
    name: 'อติชาต นิลกานต์',
    studentId: '67014036',
    faculty: 'คณะวิศวกรรมศาสตร์',
    year: 1,
    appliedAt: '14 ธ.ค. 2569',
    reason: 'อยากเข้าร่วมกิจกรรมถ่ายภาพของชมรมและช่วยบันทึกภาพกิจกรรมของคณะ',
  },
  {
    id: 'j3',
    initials: 'พช',
    name: 'พิชชา ดวงใส',
    studentId: '66022018',
    faculty: 'คณะวิทยาศาสตร์',
    year: 3,
    appliedAt: '16 ธ.ค. 2569',
    reason: 'ชื่นชอบการถ่ายภาพแนวธรรมชาติและอยากแลกเปลี่ยนประสบการณ์กับสมาชิกในชมรม',
  },
]

export default function JoinRequestsPage() {
  const club = clubs.find(({ name }) => name === currentClub())
  const [requests, setRequests] = useState(() => {
    const appliedAt = club && getClubApplicationDate(club.id)
    if (!club || !appliedAt) return initialRequests
    return [
      {
        id: `${club.id}-${appliedAt.getTime()}`,
        initials: 'สจ',
        name: 'สมชาย ใจดี',
        studentId: '660610999',
        faculty: '',
        year: 0,
        appliedAt: appliedAt.toLocaleDateString('th-TH', { timeZone: 'Asia/Bangkok' }),
        reason: getClubApplicationReason(club.id),
        clubId: club.id,
      },
      ...initialRequests,
    ]
  })
  const [selected, setSelected] = useState<JoinRequest | null>(null)
  const [notice, setNotice] = useState('')
  const [rejectionReason, setRejectionReason] = useState('')

  const decide = (approved: boolean) => {
    if (!selected) return
    if (selected.clubId) {
      if (club?.id !== selected.clubId) return
      try {
        decideMembership(club.id, approved ? 'approved' : 'rejected', rejectionReason)
      } catch {
        setNotice('บันทึกผลไม่ได้ กรุณาลองอีกครั้ง')
        return
      }
    }
    setRequests((current) => current.filter((request) => request.id !== selected.id))
    setNotice(approved ? `อนุมัติคำขอของ ${selected.name} แล้ว` : `ปฏิเสธคำขอของ ${selected.name} แล้ว`)
    setSelected(null)
  }

  return (
    <section className="space-y-4">
      <header className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-[#4F46E5]">
          <ClipboardList className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">คำขอเข้าร่วมชมรม</h1>
          <p className="mt-1 text-sm text-slate-500">{requests.length} รายการรอพิจารณา</p>
        </div>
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
        {requests.map((request) => (
          <button
            key={request.id}
            type="button"
            onClick={() => {
              setRejectionReason('')
              setSelected(request)
            }}
            className="flex w-full items-center gap-3 rounded-2xl border border-amber-100 bg-white p-4 text-left shadow-[0_4px_18px_rgba(245,158,11,.07)] transition hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(245,158,11,.12)] active:scale-[0.99]"
          >
            <span
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br font-bold ${request.id === 'j1' ? 'from-amber-100 to-orange-100 text-amber-800' : request.id === 'j2' ? 'from-sky-100 to-indigo-100 text-sky-800' : 'from-rose-100 to-violet-100 text-rose-700'}`}
            >
              {request.initials}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold text-slate-900">{request.name}</span>
              <span className="mt-1 block text-xs tabular-nums text-slate-500">
                {request.studentId} · สมัคร {request.appliedAt}
              </span>
            </span>
            <span className="shrink-0 rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-semibold text-amber-700">
              รอพิจารณา
            </span>
          </button>
        ))}
        {!requests.length && (
          <div className="rounded-2xl border border-indigo-50 bg-white p-8 text-center text-sm text-slate-500">
            ไม่มีคำขอค้างพิจารณา
          </div>
        )}
      </div>

      <Modal open={selected !== null} title="รายละเอียดคำขอ" onClose={() => setSelected(null)}>
        {selected && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-amber-100 to-orange-100 font-bold text-amber-800">
                {selected.initials}
              </span>
              <div className="min-w-0">
                <h2 className="font-bold text-slate-900">{selected.name}</h2>
                <p className="text-sm tabular-nums text-slate-500">
                  {selected.studentId} · {selected.faculty}
                </p>
              </div>
              <span className="ml-auto rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                รอพิจารณา
              </span>
            </div>

            {!selected.clubId && (
              <div className="grid grid-cols-3 divide-x divide-slate-100 rounded-xl bg-slate-50 py-3 text-center">
                <div>
                  <p className="text-[10px] text-slate-500">คณะ</p>
                  <p className="mt-1 text-xs font-semibold">
                    {selected.faculty.replace('คณะ', '')}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-500">ชั้นปี</p>
                  <p className="mt-1 text-xs font-semibold">ปี {selected.year}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-500">สมัคร</p>
                  <p className="mt-1 text-xs font-semibold">{selected.appliedAt}</p>
                </div>
              </div>
            )}

            {selected.reason && (
              <div className="rounded-xl bg-slate-50 p-3">
                <h3 className="text-sm font-semibold text-slate-800">เหตุผลที่อยากเข้าร่วมชมรม</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{selected.reason}</p>
              </div>
            )}

            <label className="grid gap-1.5 text-sm font-semibold text-slate-800">
              เหตุผลที่ไม่อนุมัติ
              <textarea
                rows={3}
                className="rounded-xl border border-slate-200 p-3 font-normal"
                value={rejectionReason}
                onChange={(event) => setRejectionReason(event.target.value)}
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={!rejectionReason.trim()}
                onClick={() => decide(false)}
                className="min-h-12 rounded-xl bg-rose-50 text-sm font-semibold text-rose-600 transition hover:bg-rose-100 active:scale-[0.99] disabled:opacity-50"
              >
                ปฏิเสธคำขอ
              </button>
              <button
                type="button"
                onClick={() => decide(true)}
                className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#5B6AF0] to-[#7C6EF7] text-sm font-semibold text-white shadow-[0_6px_18px_rgba(91,106,240,.16)] transition active:scale-[0.99]"
              >
                <UserRoundCheck className="h-4 w-4" aria-hidden="true" />
                อนุมัติเข้าร่วม
              </button>
            </div>
            <p className="flex items-center justify-center gap-1 text-xs tabular-nums text-slate-400">
              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
              ส่งคำขอเมื่อ {selected.appliedAt}
            </p>
          </div>
        )}
      </Modal>
    </section>
  )
}
