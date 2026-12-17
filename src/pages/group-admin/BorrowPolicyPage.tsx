import { useState } from 'react'
import type { BorrowPolicy } from '../../types/groupAdmin'
import Counter from '../../features/group-admin/components/Counter'
import Toggle from '../../features/group-admin/components/Toggle'

const initialPolicy: BorrowPolicy = {
  academicYear: '2569',
  term: 'เทอม 1',
  memberAllowed: true,
  staffAllowed: true,
  externalAllowed: false,
  maxItems: 3,
  maxHours: 48,
  borrowConditions: 'ยืมได้เฉพาะอุปกรณ์ที่มีในคลัง',
  reminderHours: 24,
  penaltyLevel: 'ปกติ',
}

export default function BorrowPolicyPage() {
  const [tab, setTab] = useState<'borrower' | 'return'>('borrower')
  const [policy, setPolicy] = useState<BorrowPolicy>(initialPolicy)
  const [saved, setSaved] = useState(false)

  return (
    <section className="space-y-4">
      <h1 className="text-xl font-bold">นโยบายชมรม</h1>
      <div className="grid grid-cols-2 rounded-2xl bg-white p-1">
        <button type="button" onClick={() => setTab('borrower')} className={`rounded-xl py-3 text-sm font-semibold ${tab === 'borrower' ? 'bg-indigo-50 text-[#4F46E5]' : 'text-slate-500'}`}>สิทธิ์ผู้ยืม</button>
        <button type="button" onClick={() => setTab('return')} className={`rounded-xl py-3 text-sm font-semibold ${tab === 'return' ? 'bg-indigo-50 text-[#4F46E5]' : 'text-slate-500'}`}>กติกาการคืน</button>
      </div>

      {tab === 'borrower' ? (
        <>
          <div className="grid grid-cols-2 gap-3">
            <label className="rounded-2xl bg-white p-4 text-sm">ปีการศึกษา<select value={policy.academicYear} onChange={(event) => setPolicy((current) => ({ ...current, academicYear: event.target.value }))} className="mt-2 w-full rounded-lg border border-slate-200 p-2"><option>2569</option><option>2568</option></select></label>
            <label className="rounded-2xl bg-white p-4 text-sm">ภาคเรียน<select value={policy.term} onChange={(event) => setPolicy((current) => ({ ...current, term: event.target.value as BorrowPolicy['term'] }))} className="mt-2 w-full rounded-lg border border-slate-200 p-2"><option>เทอม 1</option><option>เทอม 2</option><option>ฤดูร้อน</option></select></label>
          </div>
          <div className="rounded-3xl bg-white p-5">
            {([
              ['memberAllowed', 'สมาชิกทั่วไป'],
              ['staffAllowed', 'Staff'],
              ['externalAllowed', 'บุคคลภายนอก'],
            ] as const).map(([key, label]) => (
              <div key={key} className="flex items-center justify-between border-b border-slate-100 py-4 last:border-0">
                <div><p className="font-semibold">{label}</p><p className="text-xs text-slate-500">อนุญาตให้ยืมอุปกรณ์</p></div>
                <Toggle checked={policy[key]} onChange={(checked) => setPolicy((current) => ({ ...current, [key]: checked }))} label={label} />
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Counter label="จำนวนชิ้นสูงสุด" value={policy.maxItems} suffix="ชิ้น" min={1} max={20} onChange={(maxItems) => setPolicy((current) => ({ ...current, maxItems }))} />
            <Counter label="เวลายืมสูงสุด" value={policy.maxHours} suffix="ชั่วโมง" min={1} max={168} onChange={(maxHours) => setPolicy((current) => ({ ...current, maxHours }))} />
          </div>
        </>
      ) : (
        <div className="space-y-3">
          <label className="block rounded-2xl bg-white p-5 text-sm">แจ้งเตือนล่วงหน้า
            <select value={policy.reminderHours} onChange={(event) => setPolicy((current) => ({ ...current, reminderHours: Number(event.target.value) }))} className="mt-2 w-full rounded-xl border border-slate-200 p-3"><option value={12}>12 ชั่วโมง</option><option value={24}>24 ชั่วโมง</option><option value={48}>48 ชั่วโมง</option></select>
          </label>
          <fieldset className="rounded-2xl bg-white p-5">
            <legend className="mb-3 text-sm font-medium">ระดับความเข้มงวดของบทลงโทษ</legend>
            <div className="grid grid-cols-3 gap-2">
              {(['ปกติ', 'ปานกลาง', 'เข้มงวด'] as const).map((level) => (
                <button key={level} type="button" onClick={() => setPolicy((current) => ({ ...current, penaltyLevel: level }))} className={`rounded-xl border py-3 text-sm ${policy.penaltyLevel === level ? 'border-[#4F46E5] bg-indigo-50 font-semibold text-[#4F46E5]' : 'border-slate-200 text-slate-600'}`}>{level}</button>
              ))}
            </div>
          </fieldset>
        </div>
      )}

      {saved && <p className="rounded-xl bg-emerald-50 p-3 text-center text-sm font-semibold text-emerald-700">บันทึกนโยบายเรียบร้อย</p>}
      <button type="button" onClick={() => setSaved(true)} className="w-full rounded-2xl bg-[#4F46E5] py-4 font-bold text-white">บันทึกนโยบาย</button>
    </section>
  )
}
