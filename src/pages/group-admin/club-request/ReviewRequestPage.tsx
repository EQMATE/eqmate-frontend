import { FileText, Image } from 'lucide-react'
import { ClubRequestPageFrame } from '../../../features/group-admin/components/ClubRequestFlowContext'
import { useClubRequestFlow } from '../../../features/group-admin/components/clubRequestFlow'

function documentSize(size: number) {
  return size >= 1_000_000
    ? `${(size / 1_000_000).toFixed(1)} MB`
    : `${Math.max(1, Math.round(size / 1000))} KB`
}

export default function ReviewRequestPage() {
  const { form, setForm, next } = useClubRequestFlow()

  const submitRequest = () => {
    setForm((current) => ({ ...current, status: 'pending' }))
    next('status')
  }

  return (
    <ClubRequestPageFrame
      title="ตรวจทานคำขอ"
      subtitle="ขั้นตอนที่ 3: ตรวจสอบความถูกต้องก่อนส่งให้ SA"
      step={3}
      footer={
        <button
          type="button"
          onClick={submitRequest}
          className="min-h-12 w-full rounded-2xl bg-gradient-to-r from-[#5B6AF0] to-[#7C6EF7] py-3.5 font-semibold text-white shadow-[0_8px_24px_rgba(91,106,240,.2)] transition hover:-translate-y-0.5 active:scale-[0.99]"
        >
          ยืนยันส่งคำขอสร้างชมรม
        </button>
      }
    >
      <div className="space-y-4">
        <section className="rounded-2xl border border-indigo-50 bg-white p-4 shadow-[0_6px_24px_rgba(91,106,240,.08)]">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="font-bold text-slate-900">ข้อมูลผู้ขอและรายชื่อชมรม</h2>
            <button
              type="button"
              onClick={() => next('submit')}
              className="min-h-11 px-2 text-sm font-semibold text-[#5B6AF0]"
            >
              แก้ไข
            </button>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-rose-100 to-orange-100 font-bold text-rose-700">
              กน
            </div>
            <div className="min-w-0">
              <p className="font-semibold">{form.applicantName}</p>
              <p className="text-xs tabular-nums text-slate-500">{form.studentId}</p>
            </div>
          </div>
          <div className="mt-4 rounded-xl bg-slate-50 p-3">
            <p className="font-bold text-slate-900">{form.clubNameThai}</p>
            <p className="mt-1 text-sm text-slate-500">
              {form.clubNameEnglish} · {form.category}
            </p>
            <p className="mt-2 text-xs text-slate-600">การรับสมัคร: เปิดรับทั่วไป</p>
          </div>
        </section>

        <section className="rounded-2xl border border-indigo-50 bg-white p-4 shadow-[0_6px_24px_rgba(91,106,240,.08)]">
          <h2 className="mb-3 font-bold text-slate-900">สรุปนโยบายเริ่มต้น</h2>
          <div className="grid grid-cols-3 divide-x divide-slate-100 text-center">
            {[
              [`${form.policy.maxItems} ชิ้น`, 'จำนวนสูงสุด'],
              [`${form.policy.maxDurationHours} ชั่วโมง`, 'ระยะเวลายืม'],
              [`${form.policy.returnBufferHours} ชั่วโมง`, 'ผ่อนผัน'],
            ].map(([value, label]) => (
              <div key={label} className="px-1 py-2">
                <p className="text-sm font-bold tabular-nums text-[#5B6AF0]">{value}</p>
                <p className="mt-1 text-[10px] leading-4 text-slate-500">{label}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-indigo-50 bg-white p-4 shadow-[0_6px_24px_rgba(14,165,233,.08)]">
          <h2 className="mb-3 font-bold text-slate-900">เอกสารแนบ</h2>
          {form.documents.length ? (
            <ul className="space-y-2">
              {form.documents.map((document) => (
                <li
                  key={document.id}
                  className="flex items-center gap-3 rounded-xl border border-slate-100 p-3"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600">
                    {document.mimeType === 'application/pdf' ? (
                      <FileText className="h-5 w-5" aria-hidden="true" />
                    ) : (
                      <Image className="h-5 w-5" aria-hidden="true" />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{document.name}</span>
                    <span className="text-xs text-slate-500">{documentSize(document.size)}</span>
                  </span>
                  {document.verified && (
                    <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-700">
                      แนบไฟล์แล้ว
                    </span>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">ยังไม่มีเอกสารแนบ</p>
          )}
        </section>

        <label className="block rounded-2xl border border-indigo-50 bg-white p-4 text-sm font-semibold text-slate-900 shadow-[0_6px_24px_rgba(91,106,240,.08)]">
          หมายเหตุถึงเจ้าหน้าที่ SA (ถ้ามี)
          <textarea
            value={form.reviewerNote}
            onChange={(event) =>
              setForm((current) => ({ ...current, reviewerNote: event.target.value }))
            }
            rows={3}
            placeholder="ระบุข้อความเพิ่มเติม..."
            className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
          />
        </label>
      </div>
    </ClubRequestPageFrame>
  )
}
