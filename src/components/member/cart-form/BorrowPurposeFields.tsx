import { cn } from '../../../utils/cn'
import { getEquipment } from '../../../features/equipment/catalog'
import { useId } from 'react'
import { minimumBorrowReasonLength, type Booking, type ReviewFields } from '../../../features/borrowing/booking'
import GuarantorField from '../../../features/borrowing/components/GuarantorField'
import { panel, soft } from './shared'
import type { BookingBlock } from './shared'

export default function BorrowPurposeFields({
  reviewFields,
  onChange,
  needsGuarantor,
  clubCount,
  onOpenTerms,
  blocked,
}: {
  reviewFields: ReviewFields
  onChange: (fields: ReviewFields) => void
  needsGuarantor: boolean
  clubCount: number
  onOpenTerms: () => void
  blocked: { booking: Booking; block: BookingBlock }[]
}) {
  const reasonHintId = useId()
  const reasonLength = reviewFields.reason.trim().length

  return (
    <section className={panel}>
      <h2 className="text-xl font-semibold">
        ยืมไป <span className="font-normal text-[#7b8499]">ใช้ทำอะไร</span>
      </h2>
      {needsGuarantor && (
        <GuarantorField
          value={reviewFields.guarantor ?? ''}
          onChange={(guarantor) => onChange({ ...reviewFields, guarantor })}
        />
      )}
      <label className="grid gap-1.5 text-sm font-semibold">
        <span>
          ชื่อกิจกรรม <span className="text-[#a8231e]">*</span>
        </span>
        <input
          required
          className={cn('h-12 rounded-[14px] px-3.5 text-[15px] font-normal', soft)}
          value={reviewFields.title}
          onChange={(event) => onChange({ ...reviewFields, title: event.target.value })}
        />
      </label>
      <div className="grid gap-1.5 text-sm">
        <label htmlFor={reasonHintId + '-input'} className="font-semibold">
          เหตุผลที่ยืม <span className="text-[#a8231e]">*</span>
        </label>
        <textarea
          required
          id={reasonHintId + '-input'}
          aria-describedby={reasonHintId}
          minLength={minimumBorrowReasonLength}
          rows={2}
          className={cn(
            'min-h-[68px] resize-y rounded-[14px] px-3.5 py-2.5 text-[15px] font-normal',
            soft,
          )}
          value={reviewFields.reason}
          onChange={(event) => onChange({ ...reviewFields, reason: event.target.value })}
        />
        <div id={reasonHintId} className="flex flex-wrap justify-between gap-x-2 text-xs text-ink-muted">
          <span>อย่างน้อย {minimumBorrowReasonLength} ตัวอักษร</span>
          <span className={cn('tabular-nums', reasonLength >= minimumBorrowReasonLength && 'text-tone-success')}>
            พิมพ์แล้ว {reasonLength} ตัวอักษร
          </span>
        </div>
      </div>
      <div className="flex items-start gap-1 text-sm">
        <label className="flex items-start gap-3">
          <input
            type="checkbox"
            required
            className="size-[26px] shrink-0 accent-accent"
            checked={reviewFields.accepted}
            onChange={(event) => onChange({ ...reviewFields, accepted: event.target.checked })}
          />
          <span>รับเงื่อนไขการยืม–คืนของ{clubCount > 1 ? `ทั้ง ${clubCount} ชมรม` : 'ชมรม'}</span>
        </label>
        <button type="button" className="tap font-semibold underline" onClick={onOpenTerms}>
          อ่าน
        </button>
      </div>
      {!!blocked.length && (
        <ul className="grid gap-1 text-sm text-[#a8231e]" role="status">
          {blocked.map(({ booking, block }) => (
            <li key={booking.equipmentId}>
              {getEquipment(booking.equipmentId)?.name} · {block.label}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
