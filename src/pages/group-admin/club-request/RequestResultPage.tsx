import { Check, CircleX } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { ClubRequestPageFrame } from '../../../features/group-admin/components/ClubRequestFlowContext'
import { useClubRequestFlow } from '../../../features/group-admin/components/clubRequestFlow'

export default function RequestResultPage() {
  const { form } = useClubRequestFlow()
  const navigate = useNavigate()
  const approved = form.status === 'approved'

  return (
    <ClubRequestPageFrame title="ผลการพิจารณาคำขอ" subtitle="รายละเอียดคำขอสร้างชมรม">
      <div className="mx-auto w-full max-w-4xl space-y-4">
        <section className="rounded-2xl border border-indigo-50 bg-white p-4 shadow-[0_6px_24px_rgba(91,106,240,.08)]">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-sm text-slate-500">ผลการพิจารณา</p>
              <p className="mt-1 text-xs text-slate-400">{form.requestId}</p>
            </div>
            <span
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${approved ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}
            >
              {approved ? 'อนุมัติจัดตั้งชมรมแล้ว' : 'ยังไม่ได้รับการอนุมัติ'}
            </span>
          </div>

          {approved ? (
            <>
              <div className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm leading-6 text-emerald-700">
                ยินดีด้วย! เจ้าหน้าที่ได้อนุมัติคำขอสร้างชมรมของคุณเรียบร้อยแล้ว ระบบได้เปิดสิทธิ์ 'Group Admin' ให้คุณแล้ว
              </div>

              <div className="mt-4 flex items-center gap-3">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#5B6AF0] to-[#7C6EF7] text-xl font-bold text-white shadow-[0_6px_18px_rgba(91,106,240,.18)]">
                  T
                </div>
                <div>
                  <h2 className="font-bold text-slate-900">{form.clubNameThai}</h2>
                  <p className="text-sm text-slate-500">คณะวิศวกรรมศาสตร์</p>
                </div>
              </div>

              <ul className="mt-4 space-y-3 rounded-xl bg-slate-50 p-3">
                {[
                  ['ข้อมูลชมรมและผู้ขอ', 'ผ่านการตรวจสอบ'],
                  ['หนังสือคำสั่งแต่งตั้ง', 'เอกสารถูกต้องครบถ้วน'],
                  ['นโยบายเริ่มต้นชมรม', 'เปิดใช้งานแล้ว'],
                  ['สิทธิ์ผู้ดูแลชมรม (Group Admin)', 'เปิดใช้งานแล้ว'],
                ].map(([label, detail]) => (
                  <li key={label} className="flex items-start gap-2 text-sm">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                      aria-hidden="true"
                    />
                    <span>
                      <span className="font-medium text-slate-800">{label}:</span>{' '}
                      <span className="text-slate-600">{detail}</span>
                    </span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => navigate('/group-admin/dashboard')}
                className="mt-4 min-h-12 w-full rounded-2xl bg-gradient-to-r from-[#5B6AF0] to-[#7C6EF7] py-3.5 font-semibold text-white shadow-[0_8px_24px_rgba(91,106,240,.2)] transition hover:-translate-y-0.5 active:scale-[0.99]"
              >
                เข้าสู่หน้าบริหารชมรม
              </button>
            </>
          ) : (
            <div className="mt-4 rounded-xl bg-red-50 p-4 text-red-700">
              <div className="flex items-center gap-2 font-semibold">
                <CircleX className="h-5 w-5" aria-hidden="true" />
                คำขอยังไม่ได้รับการอนุมัติ
              </div>
              <p className="mt-2 text-sm leading-6">
                กรุณาตรวจสอบข้อมูลและเอกสารที่ส่ง แล้วแก้ไขก่อนยื่นคำขออีกครั้ง
              </p>
              <button
                type="button"
                onClick={() => navigate('/group-admin/club-request/submit')}
                className="mt-3 min-h-11 w-full rounded-xl bg-white font-semibold text-red-700"
              >
                แก้ไขและส่งคำขออีกครั้ง
              </button>
            </div>
          )}
        </section>
      </div>
    </ClubRequestPageFrame>
  )
}
