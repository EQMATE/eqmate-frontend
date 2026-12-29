import { specialApprovalEnabled } from '../../features/borrowing/special-approval'
import {
  AlertCircle,
  Check,
  LockKeyhole,
  Minus,
  Pencil,
  Plus,
  Settings,
  ShieldCheck,
} from 'lucide-react'
import { useState } from 'react'
import type { BorrowPolicy } from '../../types/groupAdmin'
import Toggle from '../../features/group-admin/components/Toggle'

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
      <div className="flex shrink-0 items-center gap-2 rounded-xl bg-slate-50 p-1">
        <button
          type="button"
          aria-label={`ลด${label}`}
          disabled={value <= min}
          onClick={() => onChange(Math.max(min, value - 1))}
          className="flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-slate-200 bg-white transition hover:bg-indigo-50 disabled:opacity-40"
        >
          <Minus className="h-4 w-4" aria-hidden="true" />
        </button>
        <span className="min-w-14 text-center text-sm font-bold tabular-nums text-slate-900">
          {value} <span className="text-xs font-medium text-slate-500">{unit}</span>
        </span>
        <button
          type="button"
          aria-label={`เพิ่ม${label}`}
          disabled={value >= max}
          onClick={() => onChange(Math.min(max, value + 1))}
          className="flex min-h-11 min-w-11 items-center justify-center rounded-lg bg-indigo-50 text-[#5B6AF0] transition hover:bg-indigo-100 disabled:opacity-40"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
        </button>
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
  reminderHours: 24,
  penaltyLevel: 'ปกติ',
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
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-[#4F46E5]">
          <Settings className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">นโยบายชมรม</h1>
          <p className="mt-1 text-sm text-slate-500">ตั้งค่าสิทธิ์การยืมและกติกาการคืน</p>
        </div>
      </header>

      <div
        className="grid min-h-12 grid-cols-2 rounded-2xl border border-indigo-50 bg-white p-1 shadow-[0_6px_20px_rgba(91,106,240,.07)]"
        role="tablist"
        aria-label="หมวดนโยบายชมรม"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'borrower'}
          onClick={() => setTab('borrower')}
          className={`min-h-11 rounded-xl text-sm font-semibold transition ${tab === 'borrower' ? 'bg-gradient-to-r from-[#5B6AF0] to-[#7C6EF7] text-white shadow-[0_4px_12px_rgba(91,106,240,.18)]' : 'text-slate-500 hover:bg-indigo-50'}`}
        >
          สิทธิ์ผู้ยืม
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'return'}
          onClick={() => setTab('return')}
          className={`min-h-11 rounded-xl text-sm font-semibold transition ${tab === 'return' ? 'bg-gradient-to-r from-[#5B6AF0] to-[#7C6EF7] text-white shadow-[0_4px_12px_rgba(91,106,240,.18)]' : 'text-slate-500 hover:bg-indigo-50'}`}
        >
          กติกาการคืน
        </button>
      </div>

      {tab === 'borrower' ? (
        <div className="space-y-4">
          <section className="rounded-2xl border border-indigo-50 bg-white p-4 shadow-[0_6px_20px_rgba(91,106,240,.07)]">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-bold text-slate-900">
                <LockKeyhole className="h-4 w-4 text-slate-500" aria-hidden="true" />
                กฎส่วนกลาง
              </h2>
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-500">
                กฎส่วนกลาง
              </span>
            </div>
            <div className="space-y-2 text-sm text-slate-600">
              <p className="flex items-center gap-2">
                <Check className="h-4 w-4 text-slate-400" aria-hidden="true" />
                DSLR / กล้องถ่ายภาพ
              </p>
              <p className="flex items-center gap-2">
                <Check className="h-4 w-4 text-slate-400" aria-hidden="true" />
                ชำรุดหรือสูญหายตามเงื่อนไข Staff
              </p>
            </div>
          </section>

          <section className="rounded-2xl border border-indigo-50 bg-white p-4 shadow-[0_6px_20px_rgba(91,106,240,.07)]">
            <h2 className="mb-2 flex items-center gap-2 font-bold text-slate-900">
              <ShieldCheck className="h-4 w-4 text-[#4F46E5]" aria-hidden="true" />
              สิทธิ์ผู้ยืม
            </h2>
            {(
              [
                ['memberAllowed', 'สมาชิกในชมรม', 'สมาชิกในชมรมสามารถยืมอุปกรณ์ได้'],
                ['externalAllowed', 'ผู้ใช้ CMU นอกชมรม', 'อนุญาตให้ผู้ใช้ CMU ที่ไม่ได้เป็นสมาชิกยืมได้'],
                ['staffAllowed', 'การยืมข้ามชมรม', 'สมาชิกชมรมอื่นสามารถยืมอุปกรณ์ได้'],
              ] as const
            ).map(([key, label, description]) => (
              <div
                key={key}
                className="flex min-h-[64px] items-center justify-between gap-3 border-b border-slate-100 py-3 last:border-0"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-800">{label}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{description}</p>
                </div>
                <Toggle
                  checked={policy[key]}
                  onChange={(checked) => {
                    setPolicy((current) => ({ ...current, [key]: checked }))
                    setSaved(false)
                  }}
                  label={label}
                />
              </div>
            ))}
          </section>

          <section className="rounded-2xl border border-indigo-50 bg-white p-4 shadow-[0_6px_20px_rgba(91,106,240,.07)]">
            <h2 className="mb-1 flex items-center gap-2 font-bold text-slate-900">
              <Pencil className="h-4 w-4 text-[#4F46E5]" aria-hidden="true" />
              จำนวนและระยะเวลาสูงสุด
            </h2>
            <InlineStepper
              label="สมาชิก: จำนวนชิ้นสูงสุด"
              value={policy.maxItems}
              unit="ชิ้น"
              max={20}
              onChange={(value) => {
                setPolicy((current) => ({ ...current, maxItems: value }))
                setSaved(false)
              }}
            />
            <InlineStepper
              label="สมาชิก: ระยะเวลายืมสูงสุด"
              value={policy.maxHours}
              unit="ชม."
              max={720}
              onChange={(value) => {
                setPolicy((current) => ({ ...current, maxHours: value }))
                setSaved(false)
              }}
            />
            <InlineStepper
              label="ยืมข้ามชมรม: จำนวนชิ้นสูงสุด"
              value={crossClubMaxItems}
              unit="ชิ้น"
              max={20}
              onChange={(value) => {
                setCrossClubMaxItems(value)
                setSaved(false)
              }}
            />
            <InlineStepper
              label="ยืมข้ามชมรม: ระยะเวลา"
              value={crossClubMaxHours}
              unit="ชม."
              max={720}
              onChange={(value) => {
                setCrossClubMaxHours(value)
                setSaved(false)
              }}
            />
          </section>

          {specialApprovalEnabled && (
            <section className="rounded-2xl border border-indigo-50 bg-white p-4 shadow-[0_6px_20px_rgba(91,106,240,.07)]">
              <h2 className="mb-3 font-bold text-slate-900">ผู้รับรอง</h2>
              <div className="grid grid-cols-2 gap-3">
                {(
                  [
                    ['name', 'ชื่อ-สกุล'],
                    ['studentId', 'รหัสนักศึกษา/บุคลากร'],
                    ['phone', 'เบอร์โทร'],
                    ['relation', 'ความสัมพันธ์'],
                  ] as const
                ).map(([key, label]) => (
                  <label key={key} className="block text-[11px] font-medium text-slate-600">
                    {label}
                    <input
                      value={guarantor[key]}
                      onChange={(event) => {
                        setGuarantor((current) => ({ ...current, [key]: event.target.value }))
                        setSaved(false)
                      }}
                      placeholder={label}
                      className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-indigo-400"
                    />
                  </label>
                ))}
              </div>
            </section>
          )}
        </div>
      ) : (
        <section className="rounded-2xl border border-indigo-50 bg-white p-4 shadow-[0_6px_20px_rgba(91,106,240,.07)]">
          <h2 className="mb-2 flex items-center gap-2 font-bold text-slate-900">
            <Pencil className="h-4 w-4 text-[#4F46E5]" aria-hidden="true" />
            กติกาการคืน
          </h2>
          <InlineStepper
            label="ผ่อนผันคืนช้าสูงสุด"
            value={policy.reminderHours}
            unit="ชม."
            min={0}
            max={72}
            onChange={(value) => {
              setPolicy((current) => ({ ...current, reminderHours: value }))
              setSaved(false)
            }}
          />
          <div className="mt-4 flex flex-wrap gap-2">
            {(['ปกติ', 'ชำรุด', 'สูญหาย'] as const).map((rule) => (
              <button
                key={rule}
                type="button"
                aria-pressed={returnRule === rule}
                onClick={() => {
                  setReturnRule(rule)
                  setSaved(false)
                }}
                className={`min-h-11 rounded-full border px-4 text-sm font-medium transition ${returnRule === rule ? 'border-[#5B6AF0] bg-indigo-50 text-[#5B6AF0]' : 'border-slate-200 text-slate-600'}`}
              >
                {rule}
              </button>
            ))}
          </div>
          <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-slate-500">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-indigo-400" aria-hidden="true" />
            ระบบจะบันทึกสภาพอุปกรณ์เมื่อคืน และแจ้ง Staff เมื่อต้องตรวจสอบความเสียหายหรือสูญหาย
          </p>
        </section>
      )}

      {saved && (
        <p
          role="status"
          className="rounded-xl bg-emerald-50 p-3 text-center text-sm font-semibold text-emerald-700"
        >
          บันทึกนโยบายเรียบร้อย
        </p>
      )}
      <button
        type="button"
        onClick={save}
        className="mt-6 mb-4 min-h-12 w-full rounded-2xl bg-gradient-to-r from-[#5B6AF0] to-[#7C6EF7] py-3.5 font-semibold text-white shadow-[0_8px_24px_rgba(91,106,240,.20)] transition hover:-translate-y-0.5 active:scale-[0.99]"
      >
        บันทึกนโยบาย
      </button>
    </section>
  )
}
