import { AlertTriangle, Check } from 'lucide-react'
import { ClubRequestPageFrame } from '../../../features/group-admin/components/ClubRequestFlowContext'
import { useClubRequestFlow } from '../../../features/group-admin/components/clubRequestFlow'

export default function CreateClubIntroPage() {
  const { next } = useClubRequestFlow()

  return (
    <ClubRequestPageFrame
      title="สร้างชมรมใหม่"
      footer={<button type="button" onClick={() => next('submit')} className="min-h-12 w-full rounded-xl bg-[#4F46E5] px-4 font-bold text-white shadow-sm">เริ่มกรอกคำขอสร้างชมรม</button>}
    >
      <div className="space-y-4">
        <section className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" strokeWidth={1.75} aria-hidden="true" />
            <div>
              <h2 className="font-bold text-amber-900">เตรียมข้อมูลให้พร้อมก่อนเริ่ม</h2>
              <p className="mt-1 text-sm leading-6 text-amber-800">กรุณาตรวจสอบข้อมูลผู้ก่อตั้งและเตรียมเอกสารประกอบให้ครบถ้วน เพื่อให้พิจารณาคำขอได้รวดเร็วขึ้น</p>
            </div>
          </div>
        </section>

        {/* <section className="rounded-2xl bg-white p-5 shadow-sm">
          <h2 className="font-bold">เอกสารที่ต้องใช้</h2>
          <ul className="mt-3 space-y-3">
            {['แผนการดำเนินงานของชมรม', 'รายชื่อสมาชิกผู้ก่อตั้งอย่างน้อย 10 คน', 'รายละเอียดผู้รับผิดชอบชมรม'].map((item) => (
              <li key={item} className="flex items-center gap-3 text-sm text-slate-700"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-50 text-emerald-700"><Check className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" /></span>{item}</li>
            ))}
          </ul>
        </section> */}

        <section className="rounded-2xl bg-white p-5 shadow-sm">
          <h2 className="font-bold">ขั้นตอนการสมัคร</h2>
          <ol className="mt-3 space-y-4">
            {[
              ['01', 'กรอกข้อมูลชมรม', 'ระบุชื่อ รายละเอียด และเอกสารประกอบ'],
              ['02', 'ตั้งค่านโยบายเริ่มต้น', 'กำหนดสิทธิ์และกติกาการยืมคืน'],
              ['03', 'ตรวจสอบและส่งคำขอ', 'ทีมผู้ดูแลจะตรวจสอบภายใน 3–5 วันทำการ'],
            ].map(([number, title, description]) => (
              <li key={number} className="flex gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-sm font-bold text-[#4F46E5]">{number}</span>
                <div><p className="font-semibold">{title}</p><p className="mt-0.5 text-xs leading-5 text-slate-500">{description}</p></div>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </ClubRequestPageFrame>
  )
}
