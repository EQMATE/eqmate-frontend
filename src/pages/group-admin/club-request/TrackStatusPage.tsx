import { Info, Lock } from 'lucide-react'
import { useState } from 'react'
import StatusStepper from '../../../features/group-admin/components/StatusStepper'
import { ClubRequestPageFrame } from '../../../features/group-admin/components/ClubRequestFlowContext'
import { useClubRequestFlow } from '../../../features/group-admin/components/clubRequestFlow'

export default function TrackStatusPage() {
  const { form, setForm, next } = useClubRequestFlow()
  const [showDetails, setShowDetails] = useState(false)
  const statusLabel =
    form.status === 'approved'
      ? 'อนุมัติแล้ว'
      : form.status === 'rejected'
        ? 'ไม่ผ่านการพิจารณา'
        : form.status === 'reviewing'
          ? 'กำลังพิจารณา'
          : 'รอผลการอนุมัติ'
  const statusStyle =
    form.status === 'approved'
      ? 'bg-emerald-50 text-emerald-700'
      : form.status === 'rejected'
        ? 'bg-red-50 text-red-700'
        : 'bg-amber-50 text-amber-800'

  return (
    <ClubRequestPageFrame title="ติดตามสถานะคำขอ" subtitle="ส่งคำขอสร้างชมรมเรียบร้อยแล้ว">
      <div className="space-y-4">
        <section className="rounded-2xl border border-indigo-50 bg-white p-5 shadow-[0_6px_24px_rgba(91,106,240,.08)]">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="font-bold text-slate-900">คำขอสร้างชมรมของคุณ</h2>
              <p className="mt-1 text-xs text-slate-500">หมายเลขคำขอ {form.requestId}</p>
            </div>
            <span
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyle}`}
            >
              {statusLabel}
            </span>
          </div>
          <div className="my-6">
            <StatusStepper status={form.status} />
          </div>
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="font-semibold">{form.clubNameThai}</p>
            <p className="mt-1 text-xs text-slate-500">ผู้ยื่น {form.applicantName}</p>
          </div>
          <button
            type="button"
            onClick={() => setShowDetails((current) => !current)}
            className="mt-3 min-h-11 w-full rounded-xl border border-indigo-200 bg-white text-sm font-semibold text-[#5B6AF0] transition hover:bg-indigo-50"
          >
            {showDetails ? 'ซ่อนรายละเอียดคำขอที่ส่ง' : 'เปิดดูรายละเอียดคำขอที่ส่ง'}
          </button>
          {showDetails && (
            <div className="mt-3 space-y-2 rounded-xl border border-slate-100 p-3 text-sm">
              <p>
                <span className="text-slate-500">ประเภทชมรม:</span> {form.category}
              </p>
              <p>
                <span className="text-slate-500">เอกสารแนบ:</span> {form.documents.length} ไฟล์
              </p>
              <p>
                <span className="text-slate-500">จำนวนยืมสูงสุด:</span> {form.policy.maxItems} ชิ้น /{' '}
                {form.policy.maxDurationHours} ชั่วโมง
              </p>
              {form.status === 'pending' && (
                <button
                  type="button"
                  onClick={() => setForm((current) => ({ ...current, status: 'reviewing' }))}
                  className="min-h-11 w-full rounded-lg bg-slate-50 text-xs font-semibold text-slate-500"
                >
                  จำลองสถานะ: เริ่มพิจารณา
                </button>
              )}
              {form.status === 'reviewing' && (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setForm((current) => ({ ...current, status: 'rejected' }))}
                    className="min-h-11 rounded-lg bg-rose-50 text-xs font-semibold text-rose-600"
                  >
                    จำลองไม่อนุมัติ
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setForm((current) => ({ ...current, status: 'approved' }))
                      next('result')
                    }}
                    className="min-h-11 rounded-lg bg-emerald-50 text-xs font-semibold text-emerald-700"
                  >
                    จำลองอนุมัติ
                  </button>
                </div>
              )}
            </div>
          )}
        </section>

        {form.status !== 'approved' && (
          <div className="flex gap-3 rounded-2xl border border-sky-100 bg-sky-50/80 p-4">
            <Lock className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" aria-hidden="true" />
            <p className="text-sm leading-6 text-indigo-900">
              ระหว่างรอ SA ตรวจสอบ คุณจะยังไม่สามารถเข้าใช้งานเมนูบริหารชมรมได้
            </p>
          </div>
        )}

        {form.status === 'approved' && (
          <button
            type="button"
            onClick={() => next('result')}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#5B6AF0] to-[#7C6EF7] font-semibold text-white shadow-[0_8px_24px_rgba(91,106,240,.2)]"
          >
            <Info className="h-4 w-4" aria-hidden="true" />
            ดูผลการพิจารณา
          </button>
        )}
        {form.status === 'rejected' && (
          <div className="rounded-2xl border border-red-100 bg-red-50 p-4">
            <p className="font-bold text-red-800">คำขอไม่ผ่านการพิจารณา</p>
            <p className="mt-1 text-sm text-red-700">ตรวจสอบข้อมูลและเอกสารให้ครบถ้วน แล้วส่งคำขอใหม่ได้</p>
            <button
              type="button"
              onClick={() => next('submit')}
              className="mt-3 min-h-11 w-full rounded-xl bg-white font-semibold text-red-700"
            >
              กลับไปแก้ไขคำขอ
            </button>
          </div>
        )}
      </div>
    </ClubRequestPageFrame>
  )
}
