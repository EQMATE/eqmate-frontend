import { specialApprovalEnabled } from '../../../features/borrowing/special-approval'
import { Info } from 'lucide-react'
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
      subtitle="ขั้นตอนที่ 2: กำหนดกติกาการยืมเบื้องต้น"
      step={2}
      footer={
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => next('submit')}
            className="min-h-12 flex-1 rounded-2xl border border-indigo-200 bg-white px-4 font-semibold text-[#5B6AF0] transition hover:bg-indigo-50"
          >
            ย้อนกลับ
          </button>
          <button
            type="button"
            onClick={() => next('review')}
            className="min-h-12 flex-1 rounded-2xl bg-gradient-to-r from-[#5B6AF0] to-[#7C6EF7] py-3.5 font-semibold text-white shadow-[0_8px_24px_rgba(91,106,240,.2)] transition hover:-translate-y-0.5 active:scale-[0.99]"
          >
            ถัดไป
          </button>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="flex gap-3 rounded-2xl border border-sky-100 bg-sky-50/80 p-4">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" aria-hidden="true" />
          <p className="text-sm leading-6 text-indigo-900">
            นโยบายเริ่มต้นนี้ใช้ตรวจสอบควบคู่กับหน้า 'นโยบายชมรม' และสามารถแก้ไขเพิ่มเติมได้ภายหลังเมื่อได้รับอนุมัติ
          </p>
        </div>

        <section className="rounded-2xl border border-indigo-50 bg-white p-4 shadow-[0_6px_24px_rgba(91,106,240,.08)]">
          <h2 className="mb-1 font-bold text-slate-900">สิทธิ์ผู้ยืมเริ่มต้น</h2>
          <PolicyToggleRow
            label="สมาชิกในชมรม (บังคับเปิด)"
            description="สมาชิกในชมรมสามารถยืมอุปกรณ์ได้"
            checked={form.policy.membersAllowed}
            onChange={(checked) => setPolicy('membersAllowed', checked)}
            disabled
          />
          <PolicyToggleRow
            label="ผู้ใช้ CMU นอกชมรม"
            description="อนุญาตให้ผู้ใช้ CMU ที่ไม่ได้เป็นสมาชิกยืมได้"
            checked={form.policy.externalAllowed}
            onChange={(checked) => setPolicy('externalAllowed', checked)}
          />
          <PolicyToggleRow
            label="การยืมข้ามชมรม"
            description="สมาชิกชมรมอื่นสามารถยืมอุปกรณ์ได้"
            checked={form.policy.staffAllowed}
            onChange={(checked) => setPolicy('staffAllowed', checked)}
          />
        </section>

        <section className="rounded-2xl border border-indigo-50 bg-white p-4 shadow-[0_6px_24px_rgba(91,106,240,.08)]">
          <h2 className="mb-1 font-bold text-slate-900">จำนวนและระยะเวลายืมสูงสุด</h2>
          <NumberStepper
            label="จำนวนอุปกรณ์สูงสุดต่อคน"
            value={form.policy.maxItems}
            unit="ชิ้น"
            min={1}
            max={20}
            onChange={(value) => setPolicy('maxItems', value)}
          />
          <NumberStepper
            label="ระยะเวลายืมสูงสุด (สมาชิก)"
            value={form.policy.maxDurationHours}
            unit="ชม."
            min={1}
            max={720}
            onChange={(value) => setPolicy('maxDurationHours', value)}
          />
          <NumberStepper
            label="ระยะเวลาผ่อนผันคืนช้า"
            value={form.policy.returnBufferHours}
            unit="ชม."
            min={0}
            max={24}
            onChange={(value) => setPolicy('returnBufferHours', value)}
          />
        </section>

        {specialApprovalEnabled && (
          <section className="rounded-2xl border border-indigo-50 bg-white p-4 shadow-[0_6px_24px_rgba(245,158,11,.08)]">
            <h2 className="font-bold text-slate-900">ข้อกำหนดผู้รับรอง</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {(['ไม่บังคับ', 'บังคับเมื่อยืมเกิน 24 ชม.', 'บังคับทุกกรณี'] as const).map((rule) => (
                <button
                  key={rule}
                  type="button"
                  aria-pressed={form.policy.penaltyRule === rule}
                  onClick={() => setPolicy('penaltyRule', rule)}
                  className={`min-h-11 rounded-full border px-3 text-xs transition ${
                    form.policy.penaltyRule === rule
                      ? 'border-[#5B6AF0] bg-indigo-50 font-semibold text-[#5B6AF0]'
                      : 'border-slate-200 bg-white text-slate-600'
                  }`}
                >
                  {rule}
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </ClubRequestPageFrame>
  )
}
