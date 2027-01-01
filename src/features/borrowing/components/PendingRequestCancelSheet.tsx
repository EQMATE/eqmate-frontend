import { CalendarDays, ShieldCheck, X } from 'lucide-react'
import { useId, useState } from 'react'
import EquipmentThumb from '../../../components/member/EquipmentThumb'
import StatusBadge from '../../../components/member/StatusBadge'
import BottomSheet from '../../../components/ui/BottomSheet'
import { getEquipment } from '../../equipment/catalog'
import { formatRequestPeriod, type TrackedRequest } from '../tracking'

const otherReason = 'อื่น ๆ'
const defaultReasons = ['ไม่ได้ใช้แล้ว', 'อยากเปลี่ยนวัน', 'ยืมที่อื่นแล้ว', otherReason]

export default function PendingRequestCancelSheet({
  request,
  activityTitle,
  onClose,
  onConfirm,
  error,
  reasons = defaultReasons,
  note,
}: {
  request: TrackedRequest
  activityTitle: string
  onClose: () => void
  onConfirm: (reason: string) => void
  error?: string
  reasons?: string[]
  /** Shown in place of the request summary, for a sheet over a page that already shows it. */
  note?: string
}) {
  const titleId = useId()
  const limitId = useId()
  const [reason, setReason] = useState('')
  const [other, setOther] = useState('')
  const cancellationReason = reason === otherReason ? other.trim() : reason
  const periods = request.items.map((item) =>
    formatRequestPeriod({ ...item, returnDay: request.returnDay ?? item.returnDay ?? item.day }),
  )
  const sharedPeriod = periods.every((period) => period === periods[0])

  return (
    <BottomSheet open labelledBy={titleId} onClose={onClose}>
      <form
        className="grid w-full shrink-0 grid-cols-1 gap-3.5 font-thai text-ink"
        onSubmit={(event) => {
          event.preventDefault()
          if (cancellationReason) onConfirm(cancellationReason)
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
        {note ? (
          <p className="text-sm text-ink-muted">{note}</p>
        ) : (
          <div className="grid grid-cols-1 gap-2 rounded-[20px] bg-accent-soft p-3.5 wrap-anywhere">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <StatusBadge label={request.status} />
              <span className="text-xs text-ink-muted">{request.id}</span>
            </div>
            <div>
              <p className="text-base font-semibold">{activityTitle}</p>
              <p className="text-[13px] text-ink-muted">{request.club}</p>
            </div>
            {request.items.map((item, index) => {
              const equipment = getEquipment(item.equipmentId)
              return (
                <div
                  key={`${item.equipmentId}-${index}`}
                  className="flex items-center gap-2.5 text-sm"
                >
                  <EquipmentThumb
                    image={equipment?.image}
                    alt=""
                    className="size-12! rounded-xl! bg-white!"
                  />
                  <span className="min-w-0 flex-1">
                    {equipment?.name ?? item.equipmentId}
                    {!sharedPeriod && (
                      <span className="block text-xs text-accent-strong">{periods[index]}</span>
                    )}
                  </span>
                  <span className="shrink-0 font-semibold">×{item.quantity}</span>
                </div>
              )
            })}
            {sharedPeriod && periods.length > 0 && (
              <p className="flex items-center gap-2 border-t border-accent/15 pt-2.5 text-[13px] font-semibold text-accent-strong">
                <CalendarDays size={16} aria-hidden className="shrink-0" />
                {periods[0]}
              </p>
            )}
          </div>
        )}
        <p className="flex items-center gap-2 text-sm text-tone-success">
          <ShieldCheck size={18} aria-hidden className="shrink-0" />
          การยกเลิกนี้ไม่มีผลต่อคะแนนความน่าเชื่อถือ
        </p>
        <fieldset className="min-w-0">
          <legend className="mb-2.5 text-base font-semibold">
            เหตุผลที่ยกเลิก <span className="text-sm font-medium text-tone-danger">(จำเป็น)</span>
          </legend>
          <div className="grid grid-cols-2 gap-2">
            {reasons.map((entry) => (
              <label
                key={entry}
                className="tap flex min-h-12 cursor-pointer items-center gap-2 rounded-2xl border border-border-chip px-3 py-2 text-sm font-medium has-checked:border-accent has-checked:bg-accent-soft has-checked:text-accent-strong has-checked:ring-1 has-checked:ring-accent has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
              >
                <input
                  type="radio"
                  name="cancellationReason"
                  required
                  value={entry}
                  checked={entry === reason}
                  onChange={() => setReason(entry)}
                  className="size-4 shrink-0 cursor-pointer accent-accent"
                />
                {entry}
              </label>
            ))}
          </div>
          {reason === otherReason && (
            <div className="mt-3 grid grid-cols-1 gap-1.5">
              <textarea
                aria-label="ระบุเหตุผลที่ยกเลิก"
                aria-describedby={limitId}
                required
                rows={2}
                maxLength={100}
                value={other}
                onChange={(event) => setOther(event.target.value)}
                placeholder="กรุณาระบุเหตุผลที่ยกเลิก"
                className="w-full resize-y rounded-2xl border border-border-chip bg-sunken px-3 py-2.5 text-base focus:border-accent focus:outline-accent"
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
            disabled={!cancellationReason}
            className="tap min-h-[50px] rounded-full bg-tone-danger px-3 text-[15px] font-semibold text-white disabled:cursor-not-allowed disabled:bg-[#e3e7f0] disabled:text-ink-muted"
          >
            ยืนยันยกเลิกคำขอ
          </button>
        </div>
      </form>
    </BottomSheet>
  )
}
