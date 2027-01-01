import { AlertCircle, Check, LockKeyhole, Minus, Pencil, Plus, Settings, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import type { BorrowPolicy } from '../../types/groupAdmin'
import Toggle from '../../features/group-admin/components/Toggle'
import SystemPolicyCard from '../../features/group-admin/components/SystemPolicyCard'

interface GuarantorInfo {
  name: string
  studentId: string
  phone: string
  relation: string
}

interface InlineStepperProps {
  label: string
  value: number
  unit: string
  min?: number
  max: number
  onChange: (value: number) => void
}

function InlineStepper({ label, value, unit, min = 1, max, onChange }: InlineStepperProps) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-slate-100 py-3 last:border-0">
      <span className="min-w-0 text-sm text-slate-700">{label}</span>
      <div className="inline-flex shrink-0 items-center gap-1 rounded-full bg-slate-100/80 p-1 ring-1 ring-slate-200/60">
        <button type="button" aria-label={`ลด${label}`} disabled={value <= min} onClick={() => onChange(Math.max(min, value - 1))} className="flex h-7 w-7 !min-h-0 !min-w-0 items-center justify-center rounded-full bg-white text-slate-700 shadow-sm transition-all active:scale-90 disabled:opacity-35 disabled:shadow-none"><Minus className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" /></button>
        <span className="min-w-[52px] text-center text-sm font-bold tabular-nums text-slate-900">{value} <span className="text-[11px] font-medium text-slate-500">{unit}</span></span>
        <button type="button" aria-label={`เพิ่ม${label}`} disabled={value >= max} onClick={() => onChange(Math.min(max, value + 1))} className="flex h-7 w-7 !min-h-0 !min-w-0 items-center justify-center rounded-full bg-gradient-to-br from-[#5B6AF0] to-[#7465F7] text-white shadow-sm transition-all active:scale-90 disabled:opacity-35 disabled:shadow-none"><Plus className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" /></button>
      </div>
    </div>
  )
}

const initialPolicy: BorrowPolicy = {
  academicYear: '2569',
  term: 'เทอม 1',
  memberAllowed: true,
  staffAllowed: true,
  externalAllowed: true,
  maxItems: 3,
  maxHours: 72,
  borrowConditions: 'ยืมอุปกรณ์ได้ตามสิทธิ์และระยะเวลาที่กำหนด',
}

const initialGuarantor: GuarantorInfo = { name: '', studentId: '', phone: '', relation: '' }

export default function BorrowPolicyPage() {
  const [tab, setTab] = useState<'borrower' | 'return'>('borrower')
  const [policy, setPolicy] = useState<BorrowPolicy>(initialPolicy)
  const [crossClubMaxItems, setCrossClubMaxItems] = useState(1)
  const [crossClubMaxHours, setCrossClubMaxHours] = useState(24)
  const [guarantor, setGuarantor] = useState(initialGuarantor)
  const [returnRule, setReturnRule] = useState<'ปกติ' | 'ชำรุด' | 'สูญหาย'>('ปกติ')
  const [saved, setSaved] = useState(false)

  const save = () => setSaved(true)

  return (
    <section className="space-y-4">
      <header className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-[#4F46E5]"><Settings className="h-5 w-5" aria-hidden="true" /></span>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">นโยบายชมรม</h1>
          <p className="mt-1 text-sm text-slate-500">ตั้งค่าสิทธิ์การยืมและกติกาการคืน</p>
        </div>
      </header>

      <div className="relative grid min-h-[42px] grid-cols-2 rounded-2xl bg-white/55 p-1.5 ring-1 ring-white/80 shadow-inner backdrop-blur-md" role="tablist" aria-label="หมวดนโยบายชมรม">
        <button type="button" role="tab" aria-selected={tab === 'borrower'} onClick={() => setTab('borrower')} className={`min-h-[42px] rounded-xl text-sm font-semibold transition-all duration-200 active:scale-[0.98] ${tab === 'borrower' ? 'bg-gradient-to-r from-[#5B6AF0] to-[#7465F7] text-white shadow-[0_6px_16px_-4px_rgba(91,106,240,.45)]' : 'text-slate-500 hover:text-slate-700'}`}>สิทธิ์ผู้ยืม</button>
        <button type="button" role="tab" aria-selected={tab === 'return'} onClick={() => setTab('return')} className={`min-h-[42px] rounded-xl text-sm font-semibold transition-all duration-200 active:scale-[0.98] ${tab === 'return' ? 'bg-gradient-to-r from-[#5B6AF0] to-[#7465F7] text-white shadow-[0_6px_16px_-4px_rgba(91,106,240,.45)]' : 'text-slate-500 hover:text-slate-700'}`}>กติกาการคืน</button>
      </div>

      {tab === 'borrower' ? (
        <div className="space-y-4">
        <section className="rounded-2xl border border-indigo-50 bg-white p-4 shadow-[0_6px_20px_rgba(91,106,240,.07)]">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-bold text-slate-900"><LockKeyhole className="h-4 w-4 text-slate-500" aria-hidden="true" />กฎส่วนกลาง</h2>
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-500">กฎส่วนกลาง</span>
            </div>
            <div className="space-y-2 text-sm text-slate-600">
              <p className="flex items-center gap-2"><Check className="h-4 w-4 text-slate-400" aria-hidden="true" />ชำรุดหรือสูญหายตามเงื่อนไข Staff</p>
            </div>
          </section>

          <section className="rounded-2xl border border-indigo-50 bg-white p-4 shadow-[0_6px_20px_rgba(91,106,240,.07)]">
            <h2 className="mb-2 flex items-center gap-2 font-bold text-slate-900"><ShieldCheck className="h-4 w-4 text-[#4F46E5]" aria-hidden="true" />สิทธิ์ผู้ยืม</h2>
            {([
              ['memberAllowed', 'สมาชิกในชมรม', 'สมาชิกในชมรมสามารถยืมอุปกรณ์ได้'],
              ['externalAllowed', 'ผู้ใช้ CMU นอกชมรม', 'อนุญาตให้ผู้ใช้ CMU ที่ไม่ได้เป็นสมาชิกยืมได้'],
              ['staffAllowed', 'การยืมข้ามชมรม', 'สมาชิกชมรมอื่นสามารถยืมอุปกรณ์ได้'],
            ] as const).map(([key, label, description]) => (
              <div key={key} className="flex min-h-[64px] items-center justify-between gap-3 border-b border-slate-100 py-3 last:border-0">
                <div><p className="text-sm font-semibold text-slate-800">{label}</p><p className="mt-0.5 text-xs text-slate-500">{description}</p></div>
                <Toggle checked={policy[key]} onChange={(checked) => { setPolicy((current) => ({ ...current, [key]: checked })); setSaved(false) }} label={label} />
              </div>
            ))}
          </section>

          <section className="rounded-2xl border border-indigo-50 bg-white p-4 shadow-[0_6px_20px_rgba(91,106,240,.07)]">
            <h2 className="mb-1 flex items-center gap-2 font-bold text-slate-900"><Pencil className="h-4 w-4 text-[#4F46E5]" aria-hidden="true" />จำนวนและระยะเวลาสูงสุด</h2>
            <InlineStepper label="สมาชิก: จำนวนชิ้นสูงสุด" value={policy.maxItems} unit="ชิ้น" max={20} onChange={(value) => { setPolicy((current) => ({ ...current, maxItems: value })); setSaved(false) }} />
            <InlineStepper label="สมาชิก: ระยะเวลายืมสูงสุด" value={policy.maxHours} unit="ชม." max={720} onChange={(value) => { setPolicy((current) => ({ ...current, maxHours: value })); setSaved(false) }} />
            <InlineStepper label="ยืมข้ามชมรม: จำนวนชิ้นสูงสุด" value={crossClubMaxItems} unit="ชิ้น" max={20} onChange={(value) => { setCrossClubMaxItems(value); setSaved(false) }} />
            <InlineStepper label="ยืมข้ามชมรม: ระยะเวลา" value={crossClubMaxHours} unit="ชม." max={720} onChange={(value) => { setCrossClubMaxHours(value); setSaved(false) }} />
          </section>

          <section className="rounded-2xl border border-indigo-50 bg-white p-4 shadow-[0_6px_20px_rgba(91,106,240,.07)]">
            <h2 className="mb-3 font-bold text-slate-900">ผู้รับรอง</h2>
            <div className="grid grid-cols-2 gap-3">
              {([
                ['name', 'ชื่อ-สกุล'],
                ['studentId', 'รหัสนักศึกษา/บุคลากร'],
                ['phone', 'เบอร์โทร'],
                ['relation', 'ความสัมพันธ์'],
              ] as const).map(([key, label]) => (
                <label key={key} className="block text-[11px] font-medium text-slate-600">
                  {label}
                  <input value={guarantor[key]} onChange={(event) => { setGuarantor((current) => ({ ...current, [key]: event.target.value })); setSaved(false) }} placeholder={label} className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-indigo-400" />
                </label>
              ))}
            </div>
          </section>
        </div>
      ) : (
        <div className="space-y-4">
          <SystemPolicyCard />
          <section className="rounded-2xl border border-indigo-50 bg-white p-4 shadow-[0_6px_20px_rgba(91,106,240,.07)]">
            <h2 className="mb-2 flex items-center gap-2 font-bold text-slate-900"><Pencil className="h-4 w-4 text-[#4F46E5]" aria-hidden="true" />กติกาการคืน</h2>
            <div className="grid grid-cols-3 gap-2">
              {(['ปกติ', 'ชำรุด', 'สูญหาย'] as const).map((rule) => {
                const activeStyle = rule === 'ปกติ'
                  ? 'bg-emerald-50 text-emerald-700 ring-1.5 ring-emerald-400/70 shadow-sm'
                  : rule === 'ชำรุด'
                    ? 'bg-amber-50 text-amber-700 ring-1.5 ring-amber-400/70 shadow-sm'
                    : 'bg-rose-50 text-rose-700 ring-1.5 ring-rose-400/70 shadow-sm'
                return (
                  <button key={rule} type="button" aria-pressed={returnRule === rule} onClick={() => { setReturnRule(rule); setSaved(false) }} className={`min-h-[42px] rounded-xl text-sm font-semibold flex items-center justify-center gap-1.5 transition-all duration-200 active:scale-[0.97] ${returnRule === rule ? activeStyle : 'bg-slate-50/80 text-slate-500 ring-1 ring-slate-200/70 hover:bg-slate-100'}`}>{rule}</button>
                )
              })}
            </div>
            <p className="mt-3 flex items-start gap-2 rounded-xl bg-slate-50/80 px-3 py-2.5 text-xs text-slate-500">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-indigo-400" aria-hidden="true" />
              ระบบจะบันทึกสภาพอุปกรณ์เมื่อคืน และแจ้ง Staff เมื่อต้องตรวจสอบความเสียหายหรือสูญหาย
            </p>
          </section>
        </div>
      )}

      {saved && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-center text-sm font-semibold text-emerald-700">บันทึกนโยบายเรียบร้อย</p>}
      <button type="button" onClick={save} className="mt-6 mb-4 min-h-12 w-full rounded-2xl bg-gradient-to-r from-[#5B6AF0] to-[#7465F7] py-3.5 font-semibold text-white shadow-[0_10px_24px_-6px_rgba(91,106,240,.45)] transition-all duration-150 active:scale-[0.98]">บันทึกนโยบาย</button>
    </section>
  )
}
