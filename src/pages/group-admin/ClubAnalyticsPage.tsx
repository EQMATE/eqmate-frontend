import { CheckCircle2, PackageCheck, UserRoundPlus, type LucideIcon } from 'lucide-react'

const usage = [
  { label: 'พ.ย.', value: 68 },
  { label: 'ธ.ค.', value: 82 },
  { label: 'ม.ค.', value: 54 },
  { label: 'ก.พ.', value: 74 },
]

const activities: { title: string; time: string; icon: LucideIcon }[] = [
  { title: 'อนุมัติคำขอยืมอุปกรณ์', time: '10 นาทีที่แล้ว', icon: CheckCircle2 },
  { title: 'สมาชิกใหม่เข้าร่วมชมรม', time: '1 ชั่วโมงที่แล้ว', icon: UserRoundPlus },
  { title: 'มีอุปกรณ์ครบกำหนดคืน', time: '3 ชั่วโมงที่แล้ว', icon: PackageCheck },
]

export default function ClubAnalyticsPage() {
  return (
    <section className="space-y-5">
      <h1 className="text-xl font-bold">ภาพรวมและสถิติ</h1>
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-2xl border border-white/80 bg-white/85 p-4 shadow-[0_6px_20px_rgba(91,106,240,0.10)] transition hover:-translate-y-0.5">
          <p className="text-xs text-slate-500">สมาชิก</p>
          <p className="mt-1 text-xl font-bold text-[#4F46E5]">48</p>
        </div>
        <div className="rounded-2xl border border-white/80 bg-white/85 p-4 shadow-[0_6px_20px_rgba(91,106,240,0.10)] transition hover:-translate-y-0.5">
          <p className="text-xs text-slate-500">อัตรายืม</p>
          <p className="mt-1 text-xl font-bold text-[#4F46E5]">72%</p>
        </div>
        <div className="rounded-2xl border border-white/80 bg-white/85 p-4 shadow-[0_6px_20px_rgba(91,106,240,0.10)] transition hover:-translate-y-0.5">
          <p className="text-xs text-slate-500">อุปกรณ์</p>
          <p className="mt-1 text-xl font-bold text-[#4F46E5]">36</p>
        </div>
      </div>
      <div className="rounded-3xl border border-white/80 bg-white/85 p-5 shadow-[0_6px_24px_rgba(91,106,240,0.10)]">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-bold">การใช้งานอุปกรณ์</h2>
          <span className="text-xs text-slate-500">4 เดือนล่าสุด</span>
        </div>
        <div className="flex h-44 items-end justify-around gap-3 border-b border-slate-100">
          {usage.map((item) => (
            <div key={item.label} className="flex h-full flex-1 flex-col items-center justify-end">
              <span className="mb-1 text-xs font-semibold text-slate-600">{item.value}%</span>
              <div
                className="w-full max-w-12 rounded-t-lg bg-[#4F46E5]"
                style={{ height: `${item.value}%` }}
              />
              <span className="mt-2 pb-2 text-xs text-slate-500">{item.label}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-3xl border border-white/80 bg-white/85 p-5 shadow-[0_6px_24px_rgba(91,106,240,0.10)]">
        <h2 className="mb-3 font-bold">กิจกรรมล่าสุด</h2>
        <div className="divide-y divide-slate-100">
          {activities.map((activity) => (
            <div key={activity.title} className="flex items-center gap-3 py-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-50 text-[#4F46E5]">
                <activity.icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <div className="flex-1">
                <p className="text-sm font-semibold">{activity.title}</p>
                <p className="text-xs text-slate-500">{activity.time}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
