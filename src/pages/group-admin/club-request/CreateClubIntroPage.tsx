import { AlertTriangle, Lock } from 'lucide-react'
import { ClubRequestPageFrame } from '../../../features/group-admin/components/ClubRequestFlowContext'
import { useClubRequestFlow } from '../../../features/group-admin/components/clubRequestFlow'

export default function CreateClubIntroPage() {
  const { next } = useClubRequestFlow()

  return (
    <ClubRequestPageFrame
      title="สร้างชมรมใหม่"
      subtitle="ยื่นคำขอจัดตั้งชมรมและรอการอนุมัติจาก SA"
      footer={
        <button
          type="button"
          onClick={() => next('submit')}
          className="min-h-12 w-full rounded-2xl bg-gradient-to-r from-[#5B6AF0] to-[#7C6EF7] py-3.5 font-semibold text-white shadow-[0_8px_24px_rgba(91,106,240,.2)] transition hover:-translate-y-0.5 active:scale-[0.99]"
        >
          เริ่มกรอกคำขอสร้างชมรม
        </button>
      }
    >
      <div className="space-y-4">
        <section className="rounded-2xl border border-amber-200/80 bg-amber-50 p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
            <p className="text-sm leading-6 text-amber-900">
              คุณยังไม่ได้รับสิทธิ์ผู้ดูแลชมรม (Group Admin) สิทธิ์การบริหารชมรมและอุปกรณ์จะเปิดใช้งานหลังจากเจ้าหน้าที่
              (SA) อนุมัติคำขอแล้วเท่านั้น
            </p>
          </div>
        </section>

        <section className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/90 p-4 opacity-80">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-500">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-semibold text-slate-700">เข้าสู่หน้าบริหารชมรม (รอ SA อนุมัติ)</h2>
            <p className="mt-1 text-sm text-slate-500">เมนูนี้เปิดใช้งานเมื่อได้รับอนุมัติ</p>
          </div>
        </section>

        <section className="rounded-2xl border border-indigo-50 bg-white p-5 shadow-[0_6px_24px_rgba(91,106,240,.08)]">
          <h2 className="font-bold text-slate-900">ขั้นตอนการสมัคร</h2>
          <ol className="mt-4 space-y-4">
            {[
              ['01', 'กรอกข้อมูลชมรม', 'ระบุชื่อ รายละเอียด และเอกสารประกอบ'],
              ['02', 'ตั้งค่านโยบายเริ่มต้น', 'กำหนดสิทธิ์และกติกาการยืมคืน'],
              ['03', 'ตรวจสอบและส่งคำขอ', 'SA จะตรวจสอบข้อมูลและเอกสารประกอบ'],
            ].map(([number, title, description]) => (
              <li key={number} className="flex gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-sm font-bold text-[#4F46E5]">
                  {number}
                </span>
                <div>
                  <p className="font-semibold text-slate-800">{title}</p>
                  <p className="mt-0.5 text-xs leading-5 text-slate-500">{description}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </ClubRequestPageFrame>
  )
}
