import type { ReactNode } from 'react'
import { LockKeyhole } from 'lucide-react'
import { ScoreRuleRow } from './ScoreParts'

const lateRules = [
  ['−0.1', 'เกิน 15 นาที–1 ชม.'],
  ['−0.2', 'เกิน 1–24 ชม.'],
  ['−0.5', 'เกิน 24–72 ชม.'],
  ['−1.0', 'เกิน 72 ชม.'],
] as const

const limits = [
  'คะแนนต่ำกว่า 2.0',
  'ค้างคืนเกิน 24 ชม.',
  'ภาระชำรุดรุนแรงหรือสูญหายที่ยืนยันแล้ว',
  'คำสั่งระงับของ Super Admin',
]

function RuleSection({
  title,
  foot,
  children,
}: {
  title: string
  foot?: string
  children: ReactNode
}) {
  return (
    <section className="mt-2 grid gap-2.5">
      <h2 className="px-1 text-xl font-semibold">{title}</h2>
      <div className="rounded-[26px] bg-white px-4 py-1">{children}</div>
      {foot && <p className="px-1.5 text-xs leading-[18px] text-[#5b6478]">{foot}</p>}
    </section>
  )
}

export default function ScoreRules() {
  return (
    <>
      <RuleSection title="ระดับคะแนน" foot="เริ่ม 5.0 คะแนน · ช่วงคะแนน 0.0–5.0">
        <ScoreRuleRow value="3.0–5.0" tone="up" title="ปกติ" wide />
        <ScoreRuleRow value="2.0–2.9" tone="warning" title="เฝ้าระวัง" wide />
        <ScoreRuleRow value="0.0–1.9" tone="down" title="จำกัดสิทธิ์ยืมใหม่" wide />
      </RuleSection>
      <RuleSection title="คืนล่าช้า" foot="หักครั้งเดียวต่อรายการยืมเมื่อปิดการคืน">
        <ScoreRuleRow value="0" tone="neutral" title="ไม่เกิน 15 นาที" />
        {lateRules.map(([value, title]) => (
          <ScoreRuleRow key={value} value={value} tone="down" title={title} />
        ))}
      </RuleSection>
      <RuleSection title="เหตุการณ์อื่น">
        <ScoreRuleRow value="+0.1" tone="up" title="คืนครบตรงเวลาและปกติ" detail="ต่อกิจกรรม" />
        <ScoreRuleRow value="+0.2" tone="up" title="ครบ 30 วันไม่มีผิดใหม่และภาระค้าง" />
        <ScoreRuleRow value="เตือน" tone="warning" title="ไม่มารับของครั้งแรก" />
        <ScoreRuleRow value="−0.2" tone="down" title="ไม่มารับของซ้ำใน 90 วัน" />
        <ScoreRuleRow value="−0.2" tone="down" title="ชำรุดเล็กน้อย" />
        <ScoreRuleRow value="−0.5" tone="down" title="ชำรุดรุนแรง" />
        <ScoreRuleRow value="−1.0" tone="down" title="สูญหาย" detail="เมื่อยืนยันความรับผิด" />
      </RuleSection>
      <RuleSection title="ข้อจำกัดสิทธิ์" foot="ต้องปลดข้อจำกัดครบทุกข้อก่อนยืมใหม่">
        {limits.map((title) => (
          <ScoreRuleRow
            key={title}
            value={<LockKeyhole size={16} aria-hidden />}
            tone="down"
            title={title}
          />
        ))}
      </RuleSection>
    </>
  )
}
