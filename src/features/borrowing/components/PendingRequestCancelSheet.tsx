import { CalendarDays, Check, ShieldCheck, X } from 'lucide-react'
import { useId, useState } from 'react'
import EquipmentThumb from '../../../components/member/EquipmentThumb'
import StatusBadge from '../../../components/member/StatusBadge'
import BottomSheet from '../../../components/ui/BottomSheet'
import { getEquipment } from '../../equipment/catalog'
import type { TrackedRequest } from '../tracking'

const reasons = ['ไม่ได้ใช้แล้ว', 'อยากเปลี่ยนวัน', 'ยืมที่อื่นแล้ว', 'อื่น ๆ']
const otherReason = 'อื่น ๆ'

export default function PendingRequestCancelSheet({
  request,
  activityTitle,
  onClose,
  onConfirm,
  error,
}: {
  request: TrackedRequest
  activityTitle: string
  onClose: () => void
  onConfirm: (reason: string) => void
  error?: string
}) {
  const titleId = useId()
  const limitId = useId()
  const [reason, setReason] = useState('')
  const [other, setOther] = useState('')
  const first = request.items[0]
  const returnDay = request.returnDay ?? first?.returnDay ?? first?.day

  return (
    <BottomSheet open labelledBy={titleId} onClose={onClose}>
      <form
        className="grid w-full shrink-0 gap-4 font-thai text-ink"
        onSubmit={(event) => {
          event.preventDefault()
          onConfirm((reason === otherReason ? other.trim() : reason) || 'ไม่ได้ระบุเหตุผล')
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <h2 id={titleId} className="text-[22px] leading-8 font-bold">
            ยกเลิกคำขอนี้?
          </h2>
          <button
            type="button"
            aria-label="ปิด"
            onClick={onClose}
            className="tap grid size-11 shrink-0 place-items-center rounded-full bg-sunken text-ink-muted"
          >
            <X aria-hidden size={20} />
          </button>
        </div>
        <div className="grid gap-2.5 rounded-[20px] bg-accent-soft p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <StatusBadge label={request.status} />
            <span className="text-xs text-ink-muted">{request.id}</span>
          </div>
          <div>
            <p className="text-base font-semibold">{activityTitle}</p>
            <p className="text-[13px] text-ink-muted">{request.club}</p>
          </div>
          {request.items.map((item) => {
            const equipment = getEquipment(item.equipmentId)
            return (
              <div key={item.equipmentId} className="flex items-center gap-2.5 text-sm">
                <EquipmentThumb
                  image={equipment?.image}
                  alt=""
                  className="size-11 rounded-xl bg-white"
                />
                <span className="min-w-0 flex-1">{equipment?.name ?? item.equipmentId}</span>
                <span className="shrink-0 font-semibold">×{item.quantity}</span>
              </div>
            )
          })}
          {first && (
            <p className="flex items-center gap-2 border-t border-accent/15 pt-2.5 text-[13px] font-semibold text-accent-strong">
              <CalendarDays size={16} aria-hidden className="shrink-0" />
              {first.day} พ.ย. {first.start} – {returnDay !== first.day && `${returnDay} พ.ย. `}
              {first.end} น.
            </p>
          )}
        </div>
        <p className="flex items-center gap-2 text-sm text-tone-success">
          <ShieldCheck size={18} aria-hidden className="shrink-0" />
          การยกเลิกนี้ไม่มีผลต่อคะแนนความน่าเชื่อถือ
        </p>
        <fieldset className="min-w-0">
          <legend className="mb-2 text-[13px] font-semibold">
            เหตุผลที่ยกเลิก <span className="font-normal text-ink-muted">(ไม่บังคับ)</span>
          </legend>
          <div className="grid grid-cols-2 gap-2">
            {reasons.map((entry) => (
              <button
                key={entry}
                type="button"
                aria-pressed={entry === reason}
                onClick={() => setReason(entry === reason ? '' : entry)}
                className="tap flex min-h-11 items-center justify-center gap-1 rounded-2xl bg-sunken px-2 text-sm font-semibold aria-pressed:bg-accent-soft aria-pressed:text-accent-strong aria-pressed:ring-2 aria-pressed:ring-inset aria-pressed:ring-accent"
              >
                {entry === reason && <Check aria-hidden size={15} />}
                {entry}
              </button>
            ))}
          </div>
          {reason === otherReason && (
            <div className="mt-2.5 grid gap-2">
              <textarea
                aria-label="ระบุเหตุผลเพิ่มเติม"
                aria-describedby={limitId}
                rows={3}
                maxLength={100}
                value={other}
                onChange={(event) => setOther(event.target.value)}
                placeholder="เล่าสั้น ๆ ได้ (ไม่บังคับ)"
                className="min-h-[90px] w-full resize-y rounded-2xl border border-[#cdd4ed] bg-[#f2f4fa] px-3 py-2.5 text-sm"
              />
              <p id={limitId} className="text-right text-xs text-ink-muted">
                {other.length}/100 ตัวอักษร
              </p>
            </div>
          )}
        </fieldset>
        {error && (
          <p role="alert" className="text-sm text-tone-danger">
            {error}
          </p>
        )}
        <div className="grid grid-cols-[2fr_3fr] gap-2">
          <button
            type="button"
            onClick={onClose}
            className="tap min-h-[50px] rounded-full bg-sunken px-2 text-sm font-semibold"
          >
            ไม่ยกเลิก
          </button>
          <button
            type="submit"
            className="tap min-h-[50px] rounded-full bg-tone-danger px-3 text-[15px] font-semibold text-white"
          >
            ยืนยันยกเลิกคำขอ
          </button>
        </div>
      </form>
    </BottomSheet>
  )
}
