import { FileText, Image } from 'lucide-react'
import { ClubRequestPageFrame } from '../../../features/group-admin/components/ClubRequestFlowContext'
import { useClubRequestFlow } from '../../../features/group-admin/components/clubRequestFlow'

function documentSize(size: number) {
  return size >= 1_000_000 ? `${(size / 1_000_000).toFixed(1)} MB` : `${Math.max(1, Math.round(size / 1000))} KB`
}

export default function ReviewRequestPage() {
  const { form, setForm, next } = useClubRequestFlow()

  const submitRequest = () => {
    setForm((current) => ({ ...current, status: 'pending' }))
    next('status')
  }

  return (
    <ClubRequestPageFrame
      title="ตรวจสอบคำขอ"
      step={3}
      footer={<button type="button" onClick={submitRequest} className="min-h-12 w-full rounded-xl bg-[#4F46E5] px-4 font-bold text-white">ยืนยันส่งคำขอสร้างชมรม</button>}
    >
      <div className="space-y-4">
        <section className="rounded-2xl bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between"><h2 className="font-bold">ข้อมูลผู้ยื่นคำขอ</h2><button type="button" onClick={() => next('submit')} className="min-h-11 px-2 text-sm font-semibold text-[#4F46E5]">แก้ไข</button></div>
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-100 font-bold text-[#4F46E5]">{form.applicantName.slice(0, 1)}</div>
            <div><p className="font-semibold">{form.applicantName}</p><p className="text-xs text-slate-500">{form.studentId} · {form.applicantRole}</p></div>
          </div>
          <div className="mt-4 border-t border-slate-100 pt-3">
            <h3 className="font-bold">{form.clubNameThai}</h3>
            <p className="mt-0.5 text-sm text-slate-500">{form.clubNameEnglish} · {form.category}</p>
            <p className="mt-2 text-sm leading-6 text-slate-700">{form.description}</p>
          </div>
        </section>

        <section className="rounded-2xl bg-white p-4 shadow-sm">
          <h2 className="mb-3 font-bold">นโยบายการยืม</h2>
          <div className="grid grid-cols-3 gap-2 text-center">
            {[
              [form.policy.maxItems, 'ชิ้น', 'จำนวนสูงสุด'],
              [form.policy.maxDurationHours, 'ชั่วโมง', 'ระยะเวลายืม'],
              [form.policy.returnBufferHours, 'ชั่วโมง', 'ผ่อนผันคืน'],
            ].map(([value, unit, label]) => (
              <div key={label} className="rounded-xl bg-indigo-50/70 px-1 py-3">
                <p className="font-bold text-[#4F46E5]">{value} <span className="text-[10px] font-medium">{unit}</span></p>
                <p className="mt-1 text-[10px] leading-4 text-slate-500">{label}</p>
              </div>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {form.policy.membersAllowed && <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600">สมาชิก</span>}
            {form.policy.staffAllowed && <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600">Staff</span>}
            {form.policy.externalAllowed && <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600">บุคคลภายนอก</span>}
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600">กติกา: {form.policy.penaltyRule}</span>
          </div>
        </section>

        <section className="rounded-2xl bg-white p-4 shadow-sm">
          <h2 className="mb-3 font-bold">เอกสารประกอบ</h2>
          {form.documents.length ? <ul className="space-y-2">{form.documents.map((document) => (
            <li key={document.id} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-50 text-red-600">
                {document.mimeType === 'application/pdf' ? <FileText className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" /> : <Image className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />}
              </span>
              <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{document.name}</span><span className="text-xs text-slate-500">{documentSize(document.size)}</span></span>
              {document.verified && <span className="rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-semibold text-emerald-700">พร้อม</span>}
            </li>
          ))}</ul> : <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">ยังไม่มีเอกสารประกอบ</p>}
        </section>

        <label className="block rounded-2xl bg-white p-4 text-sm font-medium shadow-sm">หมายเหตุเพิ่มเติมถึงผู้พิจารณา (ถ้ามี)
          <textarea value={form.reviewerNote} onChange={(event) => setForm((current) => ({ ...current, reviewerNote: event.target.value }))} rows={3} placeholder="ระบุข้อมูลเพิ่มเติมที่ต้องการแจ้ง" className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100" />
        </label>
      </div>
    </ClubRequestPageFrame>
  )
}
