import { Info, Lock, ShieldCheck } from 'lucide-react'

const deductionRows = [
  { rule: 'คืนตรงเวลา / ก่อนกำหนด', deduction: '+0.1', tone: 'positive', detail: 'เมื่อคืนครบสภาพปกติ' },
  { rule: 'คืนช้าไม่เกิน 15 นาที', deduction: '0', tone: 'neutral' },
  { rule: 'เกิน 15 นาที – 1 ชั่วโมง', deduction: '−0.1', tone: 'warning' },
  { rule: 'เกิน 1 – 24 ชั่วโมง', deduction: '−0.2', tone: 'warning' },
  { rule: 'เกิน 24 – 72 ชั่วโมง', deduction: '−0.5', tone: 'risk', detail: 'ระงับสิทธิ์ชั่วคราว' },
  { rule: 'เกิน 72 ชั่วโมง', deduction: '−1.0', tone: 'risk' },
] as const

const pillStyles = {
  positive: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70',
  neutral: 'bg-slate-100 text-slate-600 ring-1 ring-slate-200/80',
  warning: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200/70',
  risk: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200/70',
} as const

export default function SystemPolicyCard() {
  return (
    <section className="rounded-3xl border border-white bg-white/90 p-5 shadow-[0_8px_30px_rgba(91,106,240,0.06)] backdrop-blur-md">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-[#5B6AF0]">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="font-bold tracking-tight text-slate-900">เกณฑ์คะแนนและการคืนล่าช้า</h2>
            <p className="mt-1 text-xs leading-5 text-slate-500">ทุกชมรมใน EQmate ใช้เกณฑ์เดียวกัน คำนวณอัตโนมัติโดยระบบ</p>
          </div>
        </div>
        <span className="flex shrink-0 items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-600 ring-1 ring-slate-200/80">
          <Lock className="h-3 w-3" aria-hidden="true" />
          ล็อกโดยระบบ
        </span>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-indigo-50/70 p-3">
          <p className="text-2xl font-bold tabular-nums tracking-tight text-[#5B6AF0]">5.0</p>
          <p className="mt-1 text-[10px] leading-4 text-slate-600">คะแนนเริ่มต้น · ช่วง 0.0–5.0</p>
        </div>
        <div className="rounded-2xl bg-rose-50/80 p-3">
          <p className="text-2xl font-bold tabular-nums tracking-tight text-rose-700">&lt; 2.0</p>
          <p className="mt-1 text-[10px] leading-4 text-slate-600">ระงับสิทธิ์อัตโนมัติ · คะแนน หรือค้างคืน &gt; 24 ชม.</p>
        </div>
      </div>

      <div className="mt-5 overflow-hidden rounded-2xl border border-slate-100 bg-white/70">
        {deductionRows.map((row, index) => (
          <div key={row.rule} className={`grid grid-cols-[1fr_auto] items-center gap-3 px-3 py-3.5 ${index < deductionRows.length - 1 ? 'border-b border-slate-100' : ''}`}>
            <div>
              <p className="text-xs font-medium leading-5 text-slate-700">{row.rule}</p>
              {row.detail && <p className="mt-0.5 text-[10px] leading-4 text-slate-500">{row.detail}</p>}
            </div>
            <span className={`min-w-14 rounded-full px-2.5 py-1 text-center text-xs font-bold tabular-nums ${pillStyles[row.tone]}`}>{row.deduction}</span>
          </div>
        ))}
      </div>

      <div className="mt-4 flex items-start gap-2 rounded-2xl bg-indigo-50/70 p-3 text-xs leading-5 text-slate-600">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500" aria-hidden="true" />
        <p>หักคะแนนครั้งเดียวต่อรายการยืม (คิดจากชิ้นที่ช้าที่สุด) ไม่หักรายวัน • No-show เกิน 24 ชม. ครั้งแรกตักเตือน ครั้งถัดไปใน 90 วัน −0.2</p>
      </div>
    </section>
  )
}
