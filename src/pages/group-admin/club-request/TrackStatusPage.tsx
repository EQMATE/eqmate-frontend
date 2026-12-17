import { useState } from 'react'
import StatusStepper from '../../../features/group-admin/components/StatusStepper'
import { ClubRequestPageFrame } from '../../../features/group-admin/components/ClubRequestFlowContext'
import { useClubRequestFlow } from '../../../features/group-admin/components/clubRequestFlow'

export default function TrackStatusPage() {
  const { form, setForm, next } = useClubRequestFlow()
  const [showDetails, setShowDetails] = useState(false)
  const statusLabel = form.status === 'reviewing' ? 'กำลังพิจารณา' : form.status === 'approved' ? 'อนุมัติแล้ว' : form.status === 'rejected' ? 'ไม่ผ่านการพิจารณา' : 'รอตรวจสอบ'
  const statusStyle = form.status === 'approved' ? 'bg-emerald-50 text-emerald-700' : form.status === 'rejected' ? 'bg-red-50 text-red-700' : form.status === 'reviewing' ? 'bg-indigo-50 text-indigo-700' : 'bg-amber-50 text-amber-800'

  return (
    <ClubRequestPageFrame title="ติดตามสถานะคำขอ">
      <div className="space-y-4">
        <section className="rounded-2xl bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between gap-2">
            <div><p className="text-xs text-slate-500">หมายเลขคำขอ</p><p className="mt-1 font-bold">{form.requestId}</p></div>
            <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyle}`}>{statusLabel}</span>
          </div>
          <div className="my-6"><StatusStepper status={form.status} /></div>
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="font-semibold">{form.clubNameThai}</p>
            <p className="mt-1 text-xs text-slate-500">ส่งคำขอเมื่อ 17 ธันวาคม 2569 · ผู้ยื่น {form.applicantName}</p>
          </div>
          <button type="button" onClick={() => setShowDetails((current) => !current)} className="mt-3 min-h-11 w-full rounded-xl border border-indigo-100 text-sm font-semibold text-[#4F46E5]">{showDetails ? 'ซ่อนรายละเอียดคำขอ' : 'ดูรายละเอียดคำขอ'}</button>
          {showDetails && <div className="mt-3 space-y-2 rounded-xl border border-slate-100 p-3 text-sm"><p><span className="text-slate-500">ประเภทชมรม:</span> {form.category}</p><p><span className="text-slate-500">เอกสารแนบ:</span> {form.documents.length} ไฟล์</p><p><span className="text-slate-500">จำนวนยืมสูงสุด:</span> {form.policy.maxItems} ชิ้น / {form.policy.maxDurationHours} ชั่วโมง</p></div>}
        </section>

        {form.status === 'pending' && (
          <button type="button" onClick={() => setForm((current) => ({ ...current, status: 'reviewing' }))} className="min-h-11 w-full rounded-xl border border-indigo-200 bg-white font-semibold text-[#4F46E5]">จำลองสถานะ: เริ่มพิจารณา</button>
        )}
        {form.status === 'reviewing' && (
          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={() => setForm((current) => ({ ...current, status: 'rejected' }))} className="min-h-11 rounded-xl border border-red-200 bg-white text-sm font-semibold text-red-600">จำลองไม่อนุมัติ</button>
            <button type="button" onClick={() => { setForm((current) => ({ ...current, status: 'approved' })); next('result') }} className="min-h-11 rounded-xl bg-emerald-600 text-sm font-semibold text-white">จำลองอนุมัติ</button>
          </div>
        )}
        {form.status === 'rejected' && (
          <div className="rounded-2xl border border-red-100 bg-red-50 p-4">
            <p className="font-bold text-red-800">คำขอไม่ผ่านการพิจารณา</p>
            <p className="mt-1 text-sm text-red-700">ตรวจสอบข้อมูลและเอกสารให้ครบถ้วน แล้วส่งคำขอใหม่ได้</p>
            <button type="button" onClick={() => next('submit')} className="mt-3 min-h-11 w-full rounded-xl bg-white font-semibold text-red-700">กลับไปแก้ไขคำขอ</button>
          </div>
        )}
        <div className="rounded-2xl border border-indigo-100 bg-indigo-50 p-4">
          <h2 className="font-bold text-indigo-900">ขั้นตอนถัดไป</h2>
          <p className="mt-1 text-sm leading-6 text-indigo-800">{form.status === 'approved' ? 'คำขอได้รับการอนุมัติแล้ว คุณสามารถเข้าสู่หน้าบริหารชมรมได้' : 'ทีมงานจะตรวจสอบข้อมูลและเอกสารภายใน 3–5 วันทำการ คุณจะได้รับการแจ้งเตือนเมื่อมีการเปลี่ยนแปลงสถานะ'}</p>
          {form.status === 'approved' && <button type="button" onClick={() => next('result')} className="mt-3 min-h-11 w-full rounded-xl bg-[#4F46E5] font-bold text-white">ดูผลการพิจารณา</button>}
        </div>
      </div>
    </ClubRequestPageFrame>
  )
}
