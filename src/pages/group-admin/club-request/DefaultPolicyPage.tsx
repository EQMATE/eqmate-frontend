import type { DefaultPolicy } from '../../../types/clubRequest'
import NumberStepper from '../../../features/group-admin/components/NumberStepper'
import PolicyToggleRow from '../../../features/group-admin/components/PolicyToggleRow'
import { ClubRequestPageFrame } from '../../../features/group-admin/components/ClubRequestFlowContext'
import { useClubRequestFlow } from '../../../features/group-admin/components/clubRequestFlow'

export default function DefaultPolicyPage() {
  const { form, setForm, next } = useClubRequestFlow()
  const setPolicy = <K extends keyof DefaultPolicy>(key: K, value: DefaultPolicy[K]) => {
    setForm((current) => ({ ...current, policy: { ...current.policy, [key]: value } }))
  }

  return (
    <ClubRequestPageFrame
      title="นโยบายเริ่มต้นของชมรม"
      step={2}
      footer={
        <div className="flex gap-3">
          <button type="button" onClick={() => next('submit')} className="min-h-12 flex-1 rounded-xl border border-indigo-200 bg-white px-4 font-semibold text-[#4F46E5]">ย้อนกลับ</button>
          <button type="button" onClick={() => next('review')} className="min-h-12 flex-1 rounded-xl bg-[#4F46E5] px-4 font-bold text-white">ถัดไป</button>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="rounded-2xl border border-indigo-100 bg-indigo-50 p-4">
          <p className="text-sm leading-6 text-indigo-900"><b>ตั้งค่าพื้นฐานให้ชมรม</b><br />คุณสามารถปรับเปลี่ยนนโยบายการยืมและคืนได้ภายหลังจากสร้างชมรมแล้ว</p>
        </div>

        <section className="rounded-2xl bg-white p-4 shadow-sm">
          <h2 className="mb-1 font-bold">สิทธิ์ผู้ยืม</h2>
          <p className="mb-2 text-xs text-slate-500">เลือกกลุ่มที่สามารถยืมอุปกรณ์ของชมรมได้</p>
          <PolicyToggleRow label="สมาชิกชมรม" description="สมาชิกที่ได้รับอนุมัติแล้ว" checked={form.policy.membersAllowed} onChange={(checked) => setPolicy('membersAllowed', checked)} />
          <PolicyToggleRow label="เจ้าหน้าที่ (Staff)" description="เจ้าหน้าที่ที่ดูแลกิจกรรมและอุปกรณ์" checked={form.policy.staffAllowed} onChange={(checked) => setPolicy('staffAllowed', checked)} />
          <PolicyToggleRow label="บุคคลภายนอก / อื่นๆ" description="ผู้ที่ไม่ได้เป็นสมาชิกชมรม" checked={form.policy.externalAllowed} onChange={(checked) => setPolicy('externalAllowed', checked)} />
        </section>

        <section>
          <h2 className="mb-2 px-1 font-bold">ข้อจำกัดการยืม</h2>
          <div className="grid grid-cols-1 gap-3">
            <NumberStepper label="จำนวนอุปกรณ์สูงสุดต่อครั้ง" value={form.policy.maxItems} unit="ชิ้น" min={1} max={20} onChange={(value) => setPolicy('maxItems', value)} />
            <NumberStepper label="ระยะเวลายืมสูงสุด" value={form.policy.maxDurationHours} unit="ชม." min={1} max={720} onChange={(value) => setPolicy('maxDurationHours', value)} />
            <NumberStepper label="ระยะเวลาผ่อนผันการคืน" value={form.policy.returnBufferHours} unit="ชม." min={0} max={24} onChange={(value) => setPolicy('returnBufferHours', value)} />
          </div>
        </section>

        <section className="rounded-2xl bg-white p-4 shadow-sm">
          <h2 className="font-bold">ระดับความเข้มงวดในการคืน</h2>
          <p className="mt-1 text-xs text-slate-500">เลือกแนวทางจัดการกรณีคืนอุปกรณ์ล่าช้า</p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {(['ปกติ', 'ปานกลาง', 'เข้มงวด'] as const).map((rule) => (
              <button key={rule} type="button" aria-pressed={form.policy.penaltyRule === rule} onClick={() => setPolicy('penaltyRule', rule)} className={`min-h-11 rounded-xl border px-2 text-sm ${form.policy.penaltyRule === rule ? 'border-[#4F46E5] bg-indigo-50 font-semibold text-[#4F46E5]' : 'border-slate-200 text-slate-600'}`}>{rule}</button>
            ))}
          </div>
        </section>
      </div>
    </ClubRequestPageFrame>
  )
}
