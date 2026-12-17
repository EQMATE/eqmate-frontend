import { Check, CircleCheck, CircleX } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { ClubRequestPageFrame } from '../../../features/group-admin/components/ClubRequestFlowContext'
import { useClubRequestFlow } from '../../../features/group-admin/components/clubRequestFlow'

export default function RequestResultPage() {
  const { form } = useClubRequestFlow()
  const navigate = useNavigate()
  const approved = form.status === 'approved'

  return (
    <ClubRequestPageFrame title="ผลการพิจารณาคำขอ">
      <div className="space-y-4">
        <section className="overflow-hidden rounded-2xl bg-white shadow-sm">
          <div className={`px-5 py-4 ${approved ? 'bg-emerald-600' : 'bg-red-600'}`}>
            <p className="text-sm font-semibold text-white/90">ผลการพิจารณา · {form.requestId}</p>
            <h2 className="mt-1 text-xl font-bold text-white">{approved ? 'อนุมัติแล้ว' : 'ยังไม่ได้รับการอนุมัติ'}</h2>
          </div>
          <div className="p-5">
            <div className="flex items-center gap-3">
              <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${approved ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                {approved ? <CircleCheck className="h-7 w-7" strokeWidth={1.75} aria-hidden="true" /> : <CircleX className="h-7 w-7" strokeWidth={1.75} aria-hidden="true" />}
              </div>
              <div><p className="font-bold">{form.clubNameThai}</p><p className="text-sm text-slate-500">{form.clubNameEnglish}</p></div>
            </div>
            <p className="mt-4 text-sm leading-6 text-slate-600">{approved ? 'ยินดีด้วย! ชมรมของคุณพร้อมเริ่มต้นใช้งานระบบบริหารชมรมแล้ว' : 'กรุณาตรวจสอบข้อมูลและเอกสารที่ส่ง แล้วแก้ไขก่อนยื่นคำขออีกครั้ง'}</p>
          </div>
        </section>

        {approved && (
          <section className="rounded-2xl bg-white p-5 shadow-sm">
            <h2 className="font-bold">สิทธิ์ที่ได้รับ</h2>
            <ul className="mt-3 space-y-3">
              {['สร้างและจัดการโปรไฟล์ชมรม', 'เพิ่มสมาชิกและแต่งตั้ง Staff', 'จัดการอุปกรณ์และนโยบายการยืม', 'ติดตามสถิติการใช้งานชมรม'].map((permission) => (
                <li key={permission} className="flex items-center gap-3 text-sm text-slate-700"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-50 text-emerald-700"><Check className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" /></span>{permission}</li>
              ))}
            </ul>
          </section>
        )}

        <button type="button" onClick={() => approved ? navigate('/group-admin/dashboard') : navigate('/group-admin/club-request/submit')} className={`min-h-12 w-full rounded-xl px-4 font-bold text-white ${approved ? 'bg-[#4F46E5]' : 'bg-slate-700'}`}>
          {approved ? 'เข้าสู่หน้าบริหารชมรม' : 'แก้ไขและส่งคำขออีกครั้ง'}
        </button>
      </div>
    </ClubRequestPageFrame>
  )
}
