import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Check,
  CircleCheck,
  CircleX,
  Clock3,
  FileText,
  Info,
  Search,
  ShieldCheck,
  Sparkles,
  Upload,
  UserRound,
} from 'lucide-react'
import { useMemo, useState } from 'react'

interface Candidate {
  id: string
  initials: string
  name: string
  studentId: string
  faculty: string
  role: string
}

type TransferStep = 'select' | 'review' | 'status'
type TransferState = 'pending' | 'approved' | 'rejected' | 'expired'
type RangeFilter = '7 วันล่าสุด' | '30 วันล่าสุด' | 'ภาคการศึกษานี้'
type VacantState = 'pending' | 'approved'

const candidates: Candidate[] = [
  {
    id: 'm2',
    initials: 'พช',
    name: 'พชรพล ใจงาม',
    studentId: '65010222',
    faculty: 'คณะวิศวกรรมศาสตร์',
    role: 'Member',
  },
  {
    id: 'm3',
    initials: 'ศร',
    name: 'ศรัณย์ เมธา',
    studentId: '65010456',
    faculty: 'คณะวิศวกรรมศาสตร์',
    role: 'Member',
  },
  {
    id: 'm4',
    initials: 'อว',
    name: 'อรัญญา วัฒนะ',
    studentId: '64010218',
    faculty: 'คณะวิศวกรรมศาสตร์',
    role: 'Staff',
  },
]

const equipmentUsage = [
  { name: 'กล้อง DSLR Canon EOS', count: 48 },
  { name: 'ขาตั้งกล้อง Manfrotto', count: 35 },
  { name: 'ชุดไมโครโฟนไร้สาย', count: 22 },
  { name: 'ไฟสตูดิโอพกพา LED', count: 14 },
]

const statusLabels: Record<TransferState, string> = {
  pending: 'รอ SA ตรวจสอบ',
  approved: 'อนุมัติแล้ว',
  rejected: 'คำขอถูกปฏิเสธ',
  expired: 'คำขอหมดอายุ',
}

function DocumentPreview({ title }: { title: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600">
        <FileText className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium text-slate-800">{title}</span>
        <span className="text-xs text-slate-500">PDF · 1.2 MB</span>
      </span>
      <button type="button" className="shrink-0 text-xs font-semibold text-[#4F46E5]">
        ดูตัวอย่าง
      </button>
    </div>
  )
}

export default function LeadershipHandoverPage() {
  const [mainTab, setMainTab] = useState<'transfer' | 'stats'>('transfer')
  const [mode, setMode] = useState<'handover' | 'vacant'>('handover')
  const [step, setStep] = useState<TransferStep>('select')
  const [status, setStatus] = useState<TransferState>('pending')
  const [selectedId, setSelectedId] = useState(candidates[0].id)
  const [search, setSearch] = useState('')
  const [reason, setReason] = useState('')
  const [showStatusOptions, setShowStatusOptions] = useState(false)
  const [vacantFormOpen, setVacantFormOpen] = useState(false)
  const [nomineeId, setNomineeId] = useState('')
  const [voteResult, setVoteResult] = useState('')
  const [vacantStatus, setVacantStatus] = useState<VacantState | null>(null)
  const [range, setRange] = useState<RangeFilter>('30 วันล่าสุด')
  const selectedCandidate =
    candidates.find((candidate) => candidate.id === selectedId) ?? candidates[0]
  const filteredCandidates = useMemo(() => {
    const query = search.trim().toLocaleLowerCase()
    return candidates.filter((candidate) =>
      `${candidate.name} ${candidate.studentId}`.toLocaleLowerCase().includes(query),
    )
  }, [search])

  const renderTransferStatus = () => (
    <div className="space-y-3">
      <section className="rounded-2xl border border-indigo-50 bg-white p-5 shadow-[0_6px_24px_rgba(91,106,240,.09)]">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-bold text-slate-900">สถานะคำขอโอนประธาน</h2>
            <p className="mt-1 text-xs tabular-nums text-slate-500">
              คำขอ TR-69012 · ส่งเมื่อ 17 ธ.ค. 2569
            </p>
          </div>
          <span
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${
              status === 'pending'
                ? 'bg-amber-50 text-amber-700'
                : status === 'approved'
                  ? 'bg-emerald-50 text-emerald-700'
                  : status === 'rejected'
                    ? 'bg-rose-50 text-rose-700'
                    : 'bg-slate-100 text-slate-600'
            }`}
          >
            {statusLabels[status]}
          </span>
        </div>
        {status === 'pending' && (
          <div className="mt-4 flex gap-3 rounded-xl bg-amber-50 p-3 text-sm leading-5 text-amber-800">
            <Clock3 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            คำขอของคุณอยู่ระหว่างตรวจสอบโดยเจ้าหน้าที่ SA
          </div>
        )}
        {status === 'approved' && (
          <div className="mt-4 flex gap-3 rounded-xl bg-emerald-50 p-3 text-sm leading-5 text-emerald-700">
            <CircleCheck className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <span>
              <b>อนุมัติการโอนประธานแล้ว</b>
              <br />
              สิทธิ์ Group Admin ถูกส่งต่อให้ {selectedCandidate.name}
            </span>
          </div>
        )}
        {status === 'rejected' && (
          <div className="mt-4 rounded-xl bg-amber-50 p-3 text-sm leading-5 text-amber-800">
            <p className="flex items-center gap-2 font-semibold">
              <CircleX className="h-4 w-4 text-red-600" aria-hidden="true" />
              คำขอถูกปฏิเสธ
            </p>
            <p className="mt-1">กรุณาตรวจสอบเอกสารแต่งตั้งและส่งคำขอใหม่อีกครั้ง</p>
          </div>
        )}
        {status === 'expired' && (
          <div className="mt-4 rounded-xl bg-slate-50 p-3 text-sm leading-5 text-slate-600">
            <p className="font-semibold text-slate-800">ประวัติคำขอ</p>
            <p className="mt-1">คำขอหมดอายุ เนื่องจากยังไม่มีผู้รับโอนยืนยันภายใน 7 วัน</p>
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-slate-100 bg-white p-4">
        <button
          type="button"
          onClick={() => setShowStatusOptions((open) => !open)}
          className="text-xs font-medium text-slate-400"
        >
          {showStatusOptions ? 'ซ่อนตัวอย่างสถานะ' : 'ดูตัวอย่างสถานะคำขอ'}
        </button>
        {showStatusOptions && (
          <div className="mt-3 flex flex-wrap gap-2">
            {(['pending', 'approved', 'rejected', 'expired'] as const).map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={status === value}
                onClick={() => setStatus(value)}
                className={`min-h-11 rounded-full border px-3 text-xs transition ${status === value ? 'border-indigo-300 bg-indigo-50 text-[#5B6AF0]' : 'border-slate-200 text-slate-500 hover:bg-slate-50'}`}
              >
                {statusLabels[value]}
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  )

  const renderVacantReplacement = () => (
    <div className="space-y-4">
      <div className="flex gap-3 rounded-2xl border border-amber-200/80 bg-amber-50 p-4">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
        <div>
          <p className="font-semibold text-amber-900">สถานะ: ชมรมขาดประธาน (ไม่มีผู้ดูแลหลัก)</p>
          <p className="mt-1 text-sm leading-5 text-amber-800">
            ส่งรายชื่อผู้ได้รับเสนอชื่อพร้อมผลการประชุมให้ SA พิจารณาแต่งตั้ง
          </p>
        </div>
      </div>
      {!vacantFormOpen && (
        <button
          type="button"
          onClick={() => setVacantFormOpen(true)}
          className="min-h-12 w-full rounded-2xl bg-[#4F46E5] font-semibold text-white"
        >
          ส่งคำขอแต่งตั้งประธานทดแทน
        </button>
      )}
      {vacantFormOpen && (
        <div className="space-y-4 rounded-2xl border border-indigo-50 bg-white p-4 shadow-[0_6px_24px_rgba(91,106,240,.09)]">
          <h2 className="font-bold text-slate-900">ข้อมูลคำขอแต่งตั้งทดแทน</h2>
          <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-100 font-bold text-[#4F46E5]">
              มน
            </span>
            <div className="flex-1">
              <p className="font-semibold">มนัสนันท์ ธรรมดี</p>
              <p className="text-xs tabular-nums text-slate-500">Member · 65010602</p>
            </div>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600">
              Member
            </span>
          </div>
          <label className="block text-sm font-medium text-slate-700">
            ผู้ได้รับเสนอชื่อ
            <select
              value={nomineeId}
              onChange={(event) => setNomineeId(event.target.value)}
              className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3"
            >
              <option value="">เลือกสมาชิกที่เสนอชื่อ</option>
              {candidates.map((candidate) => (
                <option key={candidate.id} value={candidate.id}>
                  {candidate.name} · {candidate.studentId}
                </option>
              ))}
            </select>
          </label>
          <div className="rounded-2xl border border-indigo-50 p-3">
            <p className="mb-3 text-sm font-semibold">รายงานประชุม</p>
            <label className="flex min-h-24 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 text-center">
              <Upload className="h-5 w-5 text-[#4F46E5]" aria-hidden="true" />
              <span className="mt-1 text-sm font-semibold text-[#4F46E5]">
                แตะเพื่ออัปโหลดรายงานประชุม
              </span>
              <span className="text-xs text-slate-500">PDF หรือรูปภาพ</span>
              <input type="file" accept="application/pdf,image/*" className="sr-only" />
            </label>
            <div className="mt-3">
              <DocumentPreview title="รายงานประชุมโหวตประธาน.pdf" />
            </div>
          </div>
          <label className="block text-sm font-medium">
            ผลการลงคะแนนและมติที่ประชุม
            <textarea
              value={voteResult}
              onChange={(event) => setVoteResult(event.target.value)}
              rows={3}
              placeholder="ระบุจำนวนผู้เข้าร่วมและผลการลงคะแนน"
              className="mt-1.5 w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-indigo-400"
            />
          </label>
          <button
            type="button"
            disabled={!nomineeId || !voteResult.trim()}
            onClick={() => setVacantStatus('pending')}
            className="min-h-12 w-full rounded-2xl bg-gradient-to-r from-[#5B6AF0] to-[#7C6EF7] font-semibold text-white shadow-[0_6px_20px_rgba(91,106,240,.17)] transition active:scale-[0.99] disabled:opacity-50"
          >
            ส่งคำขอให้ SA พิจารณา
          </button>
          {vacantStatus && (
            <div className="flex items-center justify-between rounded-xl bg-amber-50 p-3 text-sm">
              <span className="font-semibold text-amber-800">
                {vacantStatus === 'approved' ? 'อนุมัติแต่งตั้งแล้ว' : 'รอ SA ตรวจสอบแต่งตั้ง'}
              </span>
              <button
                type="button"
                onClick={() => setVacantStatus(vacantStatus === 'pending' ? 'approved' : 'pending')}
                className="text-xs font-medium text-[#4F46E5]"
              >
                เปลี่ยนสถานะตัวอย่าง
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )

  return (
    <section className="space-y-4">
      <header className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-[#4F46E5]">
          <ShieldCheck className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">Leadership</h1>
          <p className="mt-1 text-sm text-slate-500">โอนประธานและสถิติชมรม</p>
        </div>
      </header>

      <div
        className="grid min-h-12 grid-cols-2 rounded-2xl border border-indigo-50 bg-white p-1 shadow-[0_6px_20px_rgba(91,106,240,.07)]"
        role="tablist"
        aria-label="Leadership"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mainTab === 'transfer'}
          onClick={() => setMainTab('transfer')}
          className={`min-h-11 rounded-xl px-2 text-xs font-semibold transition sm:text-sm ${mainTab === 'transfer' ? 'bg-gradient-to-r from-[#5B6AF0] to-[#7C6EF7] text-white shadow-[0_4px_12px_rgba(91,106,240,.18)]' : 'text-slate-500 hover:bg-indigo-50'}`}
        >
          โอนประธาน / แต่งตั้งทดแทน
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mainTab === 'stats'}
          onClick={() => setMainTab('stats')}
          className={`min-h-11 rounded-xl px-2 text-xs font-semibold transition sm:text-sm ${mainTab === 'stats' ? 'bg-gradient-to-r from-[#5B6AF0] to-[#7C6EF7] text-white shadow-[0_4px_12px_rgba(91,106,240,.18)]' : 'text-slate-500 hover:bg-indigo-50'}`}
        >
          สถิติชมรมพื้นฐาน
        </button>
      </div>

      {mainTab === 'transfer' ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              aria-pressed={mode === 'handover'}
              onClick={() => setMode('handover')}
              className={`min-h-11 rounded-lg px-2 text-xs font-semibold transition ${mode === 'handover' ? 'bg-white text-[#5B6AF0] shadow-sm' : 'text-slate-500'}`}
            >
              โอนประธาน
            </button>
            <button
              type="button"
              aria-pressed={mode === 'vacant'}
              onClick={() => setMode('vacant')}
              className={`min-h-11 rounded-lg px-2 text-xs font-semibold transition ${mode === 'vacant' ? 'bg-white text-[#5B6AF0] shadow-sm' : 'text-slate-500'}`}
            >
              ชมรมขาดประธาน
            </button>
          </div>

          {mode === 'vacant' ? (
            renderVacantReplacement()
          ) : step === 'select' ? (
            <div className="space-y-4">
              <section className="rounded-2xl border border-indigo-50 bg-white p-4 shadow-[0_6px_24px_rgba(91,106,240,.08)]">
                <h2 className="mb-3 font-bold text-slate-900">ประธานคนปัจจุบัน</h2>
                <div className="flex items-center gap-3 rounded-xl bg-indigo-50/70 p-3">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100 font-bold text-[#4F46E5]">
                    กน
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">กนกวรรณ สุขใจ</p>
                    <p className="text-xs tabular-nums text-slate-500">
                      65010123 · คณะวิศวกรรมศาสตร์
                    </p>
                  </div>
                  <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold text-[#4F46E5]">
                    Group Admin ปัจจุบัน
                  </span>
                </div>
              </section>

              <section className="rounded-2xl border border-indigo-50 bg-white p-4 shadow-[0_6px_24px_rgba(91,106,240,.08)]">
                <h2 className="font-bold text-slate-900">เลือกประธานคนใหม่</h2>
                <label className="mt-3 flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 px-3">
                  <Search className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="ค้นหาชื่อหรือรหัสนักศึกษา"
                    className="min-w-0 flex-1 text-sm outline-none"
                  />
                </label>
                <div className="mt-3 space-y-2">
                  {filteredCandidates.map((candidate) => (
                    <button
                      key={candidate.id}
                      type="button"
                      aria-pressed={selectedId === candidate.id}
                      onClick={() => setSelectedId(candidate.id)}
                      className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left ${selectedId === candidate.id ? 'border-[#4F46E5] bg-indigo-50' : 'border-slate-100'}`}
                    >
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white font-semibold text-[#4F46E5]">
                        {candidate.initials}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold">{candidate.name}</span>
                        <span className="text-xs tabular-nums text-slate-500">
                          {candidate.studentId} · {candidate.role}
                        </span>
                      </span>
                      {selectedId === candidate.id && (
                        <Check className="h-5 w-5 text-[#4F46E5]" aria-label="เลือกผู้รับโอนแล้ว" />
                      )}
                    </button>
                  ))}
                </div>
                <p className="mt-3 flex items-start gap-2 rounded-xl bg-indigo-50/70 p-3 text-xs leading-5 text-indigo-800">
                  <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  คำขอมีอายุ 7 วัน นับจากวันที่ส่ง หากผู้ได้รับเสนอชื่อไม่ยืนยันภายในกำหนด คำขอจะหมดอายุ
                </p>
              </section>

              <section className="space-y-3 rounded-2xl border border-indigo-50 bg-white p-4 shadow-[0_6px_24px_rgba(91,106,240,.08)]">
                <h2 className="font-bold text-slate-900">หนังสือแต่งตั้งประธานคนใหม่</h2>
                <label className="flex min-h-24 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 text-center">
                  <Upload className="h-5 w-5 text-[#4F46E5]" aria-hidden="true" />
                  <span className="mt-1 text-sm font-semibold text-[#4F46E5]">แตะเพื่ออัปโหลดไฟล์</span>
                  <span className="text-xs text-slate-500">PDF หรือรูปภาพ</span>
                  <input type="file" accept="application/pdf,image/*" className="sr-only" />
                </label>
                <DocumentPreview title="คำสั่งแต่งตั้งประธานคนใหม่.pdf" />
                <label className="block text-sm font-medium">
                  เหตุผลในการโอนประธาน
                  <textarea
                    value={reason}
                    onChange={(event) => setReason(event.target.value)}
                    rows={3}
                    placeholder="ระบุเหตุผลในการเปลี่ยนประธานชมรม"
                    className="mt-1.5 w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-indigo-400"
                  />
                </label>
              </section>

              <button
                type="button"
                onClick={() => setStep('review')}
                className="mt-6 mb-4 min-h-12 w-full rounded-2xl bg-gradient-to-r from-[#5B6AF0] to-[#7C6EF7] font-semibold text-white shadow-[0_8px_24px_rgba(91,106,240,.20)] transition hover:-translate-y-0.5 active:scale-[0.99]"
              >
                ถัดไป
              </button>
            </div>
          ) : step === 'review' ? (
            <div className="space-y-4">
              <section className="rounded-2xl border border-indigo-50 bg-white p-4 shadow-[0_6px_24px_rgba(91,106,240,.08)]">
                <h2 className="mb-4 font-bold text-slate-900">ตรวจทานคำขอโอนประธาน</h2>
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0 flex-1 rounded-xl bg-slate-50 p-3 text-center">
                    <UserRound className="mx-auto h-5 w-5 text-slate-400" aria-hidden="true" />
                    <p className="mt-2 text-xs text-slate-500">ประธานคนเดิม</p>
                    <p className="mt-1 text-sm font-semibold">กนกวรรณ สุขใจ</p>
                  </div>
                  <ArrowRight className="h-5 w-5 shrink-0 text-[#4F46E5]" aria-hidden="true" />
                  <div className="min-w-0 flex-1 rounded-xl bg-indigo-50 p-3 text-center">
                    <UserRound className="mx-auto h-5 w-5 text-[#4F46E5]" aria-hidden="true" />
                    <p className="mt-2 text-xs text-slate-500">ประธานคนใหม่</p>
                    <p className="mt-1 truncate text-sm font-semibold">{selectedCandidate.name}</p>
                  </div>
                </div>
              </section>
              <section className="space-y-3 rounded-2xl border border-indigo-50 bg-white p-4 shadow-[0_6px_24px_rgba(91,106,240,.08)]">
                <h2 className="font-bold text-slate-900">เอกสารแนบ</h2>
                <DocumentPreview title="คำสั่งแต่งตั้งประธานคนใหม่.pdf" />
                {reason && (
                  <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-600">{reason}</p>
                )}
              </section>
              <div className="flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-5 text-amber-800">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                เมื่อส่งคำขอแล้ว เจ้าหน้าที่ SA จะตรวจสอบเอกสารก่อนโอนสิทธิ์ Group Admin
              </div>
              <button
                type="button"
                onClick={() => {
                  setStatus('pending')
                  setStep('status')
                }}
                className="min-h-12 w-full rounded-2xl bg-gradient-to-r from-[#5B6AF0] to-[#7C6EF7] font-semibold text-white shadow-[0_8px_24px_rgba(91,106,240,.20)] transition active:scale-[0.99]"
              >
                ยืนยันส่งคำขอโอนประธานให้ SA
              </button>
              <button
                type="button"
                onClick={() => setStep('select')}
                className="min-h-11 w-full rounded-xl border border-indigo-200 bg-white font-semibold text-[#5B6AF0] transition hover:bg-indigo-50"
              >
                ย้อนกลับแก้ไข
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {renderTransferStatus()}
              <button
                type="button"
                onClick={() => setStep('select')}
                className="min-h-11 w-full rounded-xl border border-indigo-200 bg-white font-semibold text-[#4F46E5]"
              >
                สร้างคำขอใหม่
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(['7 วันล่าสุด', '30 วันล่าสุด', 'ภาคการศึกษานี้'] as const).map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={range === value}
                onClick={() => setRange(value)}
                className={`min-h-11 rounded-full border px-3 text-xs font-medium transition ${range === value ? 'border-[#5B6AF0] bg-indigo-50 text-[#5B6AF0]' : 'border-indigo-50 bg-white text-slate-500 hover:bg-indigo-50/50'}`}
              >
                {value}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-3 divide-x divide-slate-100 rounded-2xl border border-indigo-50 bg-white p-4 text-center shadow-[0_6px_24px_rgba(91,106,240,.08)]">
            <div>
              <p className="text-lg font-bold tabular-nums text-[#5B6AF0]">156</p>
              <p className="mt-1 text-[10px] leading-4 text-slate-500">ยอดการยืมทั้งหมด</p>
            </div>
            <div>
              <p className="text-lg font-bold tabular-nums text-emerald-600">92%</p>
              <p className="mt-1 text-[10px] leading-4 text-slate-500">คืนตรงเวลา %</p>
            </div>
            <div>
              <p className="text-lg font-bold tabular-nums text-amber-600">7</p>
              <p className="mt-1 text-[10px] leading-4 text-slate-500">เคสชำรุด/ล่าช้า</p>
            </div>
          </div>

          <section className="rounded-2xl border border-indigo-50 bg-white p-4 shadow-[0_6px_24px_rgba(14,165,233,.09)]">
            <h2 className="mb-4 font-bold text-slate-900">สถิติอุปกรณ์ที่ถูกยืมบ่อย</h2>
            <div className="space-y-4">
              {equipmentUsage.map((item) => (
                <div key={item.name}>
                  <div className="mb-1.5 flex items-center justify-between gap-3 text-xs">
                    <span className="truncate font-medium text-slate-700">{item.name}</span>{' '}
                    <span className="shrink-0 tabular-nums text-slate-500">{item.count} ครั้ง</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#5B6AF0] to-[#7C6EF7] transition-all duration-300"
                      style={{ width: `${(item.count / 48) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[10px] text-slate-400">ข้อมูลช่วง {range}</p>
          </section>

          <section className="rounded-2xl border border-indigo-50 bg-white p-4 shadow-[0_6px_24px_rgba(245,158,11,.09)]">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="font-bold text-slate-900">รายการแนะนำจัดซื้อ</h2>
              <span className="flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-[10px] font-semibold text-[#4F46E5]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                AI แนะนำซื้อเพิ่ม
              </span>
            </div>
            <div className="space-y-2">
              {['กล้อง DSLR Canon EOS (+1 ชุด)', 'ขาตั้งกล้อง Manfrotto (+2 ชุด)'].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-3 rounded-xl bg-slate-50 p-3 text-sm"
                >
                  <BarChart3 className="h-4 w-4 shrink-0 text-[#4F46E5]" aria-hidden="true" />
                  <span className="font-medium text-slate-700">{item}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </section>
  )
}
