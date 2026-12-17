import { useState } from 'react'
import { Check, CircleCheck } from 'lucide-react'
import type { ClubMember, TransferRequest } from '../../types/groupAdmin'

const candidates: ClubMember[] = [
  { id: 'm1', name: 'กนกวรรณ ใจดี', studentId: '65123456', email: 'kanokwan@eqmate.ac.th', role: 'staff', status: 'active', joinedAt: '12 ม.ค. 2567', borrowCount: 18 },
  { id: 'm2', name: 'พีรพัฒน์ กล้าได้', studentId: '65123457', email: 'peerawat@eqmate.ac.th', role: 'member', status: 'active', joinedAt: '18 ม.ค. 2567', borrowCount: 12 },
]

export default function LeadershipHandoverPage() {
  const [recipientId, setRecipientId] = useState(candidates[1].id)
  const [reason, setReason] = useState('')
  const [otp, setOtp] = useState('')
  const [status, setStatus] = useState<TransferRequest['status']>('pending')
  const [showConfirm, setShowConfirm] = useState(false)
  const recipient = candidates.find((candidate) => candidate.id === recipientId) ?? candidates[0]

  const submit = () => {
    if (otp.length < 4) return
    setStatus('success')
    setShowConfirm(false)
  }

  return (
    <section className="space-y-4">
      <h1 className="text-xl font-bold">โอนสิทธิ์หัวหน้าชมรม</h1>
      <div className="rounded-3xl bg-white p-5">
        <label className="text-sm font-medium">เลือกผู้รับโอน</label>
        <div className="mt-3 space-y-2">
          {candidates.map((candidate) => (
            <button key={candidate.id} type="button" onClick={() => setRecipientId(candidate.id)} className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-left ${recipientId === candidate.id ? 'border-[#4F46E5] bg-indigo-50' : 'border-slate-200'}`}>
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white font-bold text-[#4F46E5]">{candidate.name.charAt(0)}</span>
              <span className="flex-1"><b className="block">{candidate.name}</b><span className="text-xs text-slate-500">{candidate.studentId} · {candidate.role === 'staff' ? 'Staff' : 'สมาชิก'}</span></span>
              {recipientId === candidate.id && <Check className="h-5 w-5 text-[#4F46E5]" strokeWidth={1.75} aria-label="เลือกผู้รับโอนแล้ว" />}
            </button>
          ))}
        </div>
      </div>
      <label className="block rounded-2xl bg-white p-5 text-sm font-medium">เหตุผล<textarea value={reason} onChange={(event) => setReason(event.target.value)} placeholder="ระบุเหตุผลการโอนสิทธิ์" className="mt-2 min-h-24 w-full rounded-xl border border-slate-200 px-3 py-3" /></label>

      {status === 'success' ? (
        <div className="rounded-3xl bg-emerald-50 p-6 text-center"><CircleCheck className="mx-auto h-8 w-8 text-emerald-700" strokeWidth={1.75} aria-hidden="true" /><h2 className="mt-2 font-bold text-emerald-700">โอนสิทธิ์สำเร็จ</h2><p className="mt-1 text-sm text-emerald-700">สิทธิ์หัวหน้าชมรมถูกโอนให้ {recipient.name}</p></div>
      ) : (
        <button type="button" onClick={() => setShowConfirm(true)} className="w-full rounded-2xl bg-[#4F46E5] py-4 font-bold text-white">ดำเนินการโอนสิทธิ์</button>
      )}

      <div className="rounded-2xl bg-white p-4">
        <div className="flex items-center justify-between"><span className="text-sm font-medium">สถานะคำขอล่าสุด</span><span className={`rounded-full px-3 py-1 text-xs ${status === 'pending' ? 'bg-amber-50 text-amber-700' : status === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>{status === 'pending' ? 'รอดำเนินการ' : status === 'success' ? 'สำเร็จ' : 'ยกเลิก'}</span></div>
        {status === 'pending' && <button type="button" onClick={() => setStatus('cancelled')} className="mt-3 w-full rounded-xl border border-slate-200 py-2 text-sm text-slate-600">ยกเลิกคำขอ</button>}
      </div>

      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-end bg-slate-900/40 md:items-center md:justify-center">
          <button type="button" className="absolute inset-0" onClick={() => setShowConfirm(false)} aria-label="ปิด" />
          <section className="relative w-full rounded-t-3xl bg-white p-5 md:max-w-md md:rounded-3xl">
            <h2 className="text-lg font-bold">ยืนยันรหัส OTP</h2><p className="mt-2 text-sm text-slate-500">ส่งรหัส 4 หลักไปยังเบอร์ที่ลงทะเบียน</p>
            <input value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 4))} inputMode="numeric" placeholder="กรอก OTP" className="mt-4 w-full rounded-xl border border-slate-200 p-4 text-center text-xl tracking-[0.5em]" />
            <button type="button" onClick={submit} className="mt-4 w-full rounded-2xl bg-[#4F46E5] py-3 font-bold text-white">ยืนยันโอนสิทธิ์</button>
          </section>
        </div>
      )}
    </section>
  )
}
