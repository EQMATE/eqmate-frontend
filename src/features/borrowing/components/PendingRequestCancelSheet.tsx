import { Tent } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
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
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const descriptionId = useId()
  const limitId = useId()
  const [reason, setReason] = useState('')
  const [other, setOther] = useState('')
  const quantity = request.items.reduce((total, item) => total + item.quantity, 0)
  const names = request.items.map(
    (item) => getEquipment(item.equipmentId)?.name ?? item.equipmentId,
  )
  const first = request.items[0]
  const equipment = first && getEquipment(first.equipmentId)
  const returnDay = request.returnDay ?? first?.returnDay ?? first?.day

  useEffect(() => {
    const dialog = dialogRef.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      className="fixed inset-x-0 top-auto bottom-0 mx-auto max-h-[calc(100dvh-16px)] w-full max-w-[560px] overscroll-contain rounded-t-[28px] bg-white px-5 pt-2.5 pb-[max(28px,env(safe-area-inset-bottom))] font-thai text-ink shadow-[0_-10px_40px_#0b0b0f2e] backdrop:bg-[#1e293b]/45"
    >
      <div aria-hidden className="mx-auto mb-4 h-[5px] w-10 rounded-full bg-[#d1d6e9]" />
      <form
        className="grid gap-3.5"
        onSubmit={(event) => {
          event.preventDefault()
          onConfirm((reason === otherReason ? other.trim() : reason) || 'ไม่ได้ระบุเหตุผล')
        }}
      >
        <h2 id={titleId} className="text-[22px] leading-8 font-bold">
          ยกเลิกคำขอนี้?
        </h2>
        <div className="flex items-center gap-3 rounded-[18px] bg-[#f2f4fa] px-3 py-2.5">
          <span className="grid size-11 shrink-0 place-items-center rounded-[14px] bg-white text-[#be7232]">
            {equipment?.image ? (
              <img src={equipment.image} className="size-9 object-contain" alt="" />
            ) : (
              <Tent size={24} aria-hidden />
            )}
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold">{activityTitle}</p>
            <p className="text-xs leading-[18px] text-ink-muted">
              {names.join(' + ')} · {quantity} ชิ้น
              {first &&
                ` · ${first.day} พ.ย.${returnDay !== first.day ? ` – ${returnDay} พ.ย.` : ''}`}
            </p>
          </div>
        </div>
        <p id={descriptionId} className="text-sm text-ink-muted">
          ไม่มีผลกับคะแนน · ของจะว่างให้คนอื่นจองได้ทันที
        </p>
        <fieldset className="min-w-0">
          <legend className="mb-2 text-[13px] font-semibold">
            เหตุผล <span className="font-normal text-ink-muted">(ไม่บังคับ)</span>
          </legend>
          <div className="flex flex-wrap gap-1.5">
            {reasons.map((entry) => (
              <button
                key={entry}
                type="button"
                aria-pressed={entry === reason}
                onClick={() => setReason(entry === reason ? '' : entry)}
                className="tap min-h-[38px] rounded-full bg-[#eef0f7] px-3.5 text-sm font-semibold aria-pressed:bg-[#1e293b] aria-pressed:text-white"
              >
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
                ไม่เกิน 100 ตัวอักษร
              </p>
            </div>
          )}
        </fieldset>
        {error && (
          <p role="alert" className="text-sm text-tone-danger">
            {error}
          </p>
        )}
        <div className="grid gap-1">
          <button
            type="submit"
            className="tap min-h-14 rounded-full bg-[#bc3427] px-4 font-semibold text-white shadow-[0_8px_18px_#bc34273d]"
          >
            ยกเลิกคำขอ
          </button>
          <button
            type="button"
            onClick={onClose}
            className="tap min-h-12 rounded-full px-4 text-sm font-semibold"
          >
            ไม่ยกเลิก
          </button>
        </div>
      </form>
    </dialog>
  )
}
