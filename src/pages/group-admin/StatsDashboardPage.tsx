import { BarChart3, Sparkles } from 'lucide-react'
import { useState } from 'react'

type RangeFilter = '7 วันล่าสุด' | '30 วันล่าสุด' | 'ภาคการศึกษานี้'

const equipmentUsage = [
  { name: 'กล้อง DSLR Canon EOS', count: 48 },
  { name: 'ขาตั้งกล้อง Manfrotto', count: 35 },
  { name: 'ชุดไมโครโฟนไร้สาย', count: 22 },
  { name: 'ไฟสตูดิโอพกพา LED', count: 14 },
]

export default function StatsDashboardPage() {
  const [range, setRange] = useState<RangeFilter>('30 วันล่าสุด')

  return (
    <section className="space-y-4">
      <header>
        <h1 className="text-xl font-bold tracking-tight text-slate-900">สถิติชมรม</h1>
        <p className="mt-1 text-sm text-slate-500">ภาพรวมการยืมและอุปกรณ์ของชมรม</p>
      </header>

      <div className="flex flex-wrap gap-2">
        {(['7 วันล่าสุด', '30 วันล่าสุด', 'ภาคการศึกษานี้'] as const).map((value) => (
          <button key={value} type="button" aria-pressed={range === value} onClick={() => setRange(value)} className={`min-h-11 rounded-full border px-3 text-xs font-medium transition ${range === value ? 'border-[#5B6AF0] bg-indigo-50 text-[#5B6AF0]' : 'border-indigo-50 bg-white text-slate-500 hover:bg-indigo-50/50'}`}>{value}</button>
        ))}
      </div>

      <div className="grid grid-cols-3 divide-x divide-slate-100 rounded-3xl border border-white bg-white/90 p-5 text-center shadow-[0_8px_30px_rgba(91,106,240,.06)] backdrop-blur-md">
        <div><p className="text-lg font-bold tabular-nums text-[#5B6AF0]">156</p><p className="mt-1 text-[10px] leading-4 text-slate-500">ยอดการยืมทั้งหมด</p></div>
        <div><p className="text-lg font-bold tabular-nums text-emerald-600">92%</p><p className="mt-1 text-[10px] leading-4 text-slate-500">คืนตรงเวลา %</p></div>
        <div><p className="text-lg font-bold tabular-nums text-amber-600">7</p><p className="mt-1 text-[10px] leading-4 text-slate-500">เคสชำรุด/ล่าช้า</p></div>
      </div>

      <section className="rounded-3xl border border-white bg-white/90 p-5 shadow-[0_8px_30px_rgba(14,165,233,.08)] backdrop-blur-md">
        <h2 className="mb-4 font-bold tracking-tight text-slate-900">สถิติอุปกรณ์ที่ถูกยืมบ่อย</h2>
        <div className="space-y-4">
          {equipmentUsage.map((item) => (
            <div key={item.name}>
              <div className="mb-1.5 flex items-center justify-between gap-3 text-xs">
                <span className="truncate font-medium text-slate-700">{item.name}</span>
                <span className="shrink-0 tabular-nums text-slate-500">{item.count} ครั้ง</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-gradient-to-r from-[#5B6AF0] to-[#818CF8] transition-all duration-300" style={{ width: `${(item.count / 48) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[10px] tabular-nums text-slate-400">ข้อมูลช่วง {range}</p>
      </section>

      <section className="rounded-3xl border border-white bg-white/90 p-5 shadow-[0_8px_30px_rgba(91,106,240,.08)] backdrop-blur-md">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="font-bold tracking-tight text-slate-900">รายการแนะนำจัดซื้อ</h2>
          <span className="flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-[10px] font-semibold text-[#5B6AF0] ring-1 ring-indigo-200/70">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            AI แนะนำซื้อเพิ่ม
          </span>
        </div>
        <div className="space-y-2">
          {['กล้อง DSLR Canon EOS (+1 ชุด)', 'ขาตั้งกล้อง Manfrotto (+2 ชุด)'].map((item) => (
            <div key={item} className="flex items-center gap-3 rounded-2xl bg-indigo-50/60 p-3 text-sm">
              <BarChart3 className="h-4 w-4 shrink-0 text-[#5B6AF0]" aria-hidden="true" />
              <span className="font-medium text-slate-700">{item}</span>
            </div>
          ))}
        </div>
      </section>
    </section>
  )
}
