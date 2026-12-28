import { Link } from 'react-router-dom'
import { CalendarDays, Check, Info } from 'lucide-react'
import camera from '../../../assets/member/account/club-camera.svg'
import microphone from '../../../assets/member/account/club-microphone.svg'
import { cn } from '../../../utils/cn'
import { getEquipment } from '../../../features/equipment/catalog'
import type { Booking } from '../../../features/borrowing/booking'
import { dateLabel, muted, panel, sameWindow, soft } from './shared'

export default function CartItemsSummary({
  groups,
  total,
  returnPath,
  returnState,
  isGroupReady,
}: {
  groups: Map<string, Booking[]>
  total: number
  returnPath: string
  returnState: unknown
  isGroupReady: (name: string, entries: Booking[]) => boolean
}) {
  return (
    <section className={cn(panel, 'pt-5')}>
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xl font-semibold">
          {total} ชิ้น <span className="font-normal text-[#7b8499]">· {groups.size} ชมรม</span>
        </h2>
        <Link
          to={returnPath}
          state={returnState}
          className="tap py-2 text-sm font-semibold underline"
        >
          แก้ไข
        </Link>
      </div>
      {groups.size > 1 && (
        <p className={cn('text-[13px]', muted)}>แต่ละชมรมให้ยืมนานไม่เท่ากัน ตั้งวันแยกได้ด้านล่าง</p>
      )}
      {Array.from(groups, ([name, entries]) => {
        const first = entries[0]
        const last = first.returnDay ?? first.day
        const groupMixed = entries.some((item) => !sameWindow(item, first))
        const valid = isGroupReady(name, entries)
        const illustration =
          name === 'ชมรมถ่ายภาพ'
            ? camera
            : name === 'ชมรมดนตรี'
              ? microphone
              : getEquipment(first.equipmentId)?.image
        return (
          <div
            key={name}
            className={cn('flex min-h-[79px] items-center gap-3 rounded-[20px] px-2.5 py-2', soft)}
          >
            {illustration && (
              <img src={illustration} alt="" className="size-12 shrink-0 object-contain" />
            )}
            <div className="min-w-0 flex-1">
              <h3 className="text-[15px] leading-5 font-semibold">{name}</h3>
              <p className={cn('text-[13px] leading-[19px]', muted)}>
                {entries
                  .map(
                    (item) =>
                      `${item.equipmentId === 'EQ-CAM-442' ? 'แบตสำรอง' : (getEquipment(item.equipmentId)?.name ?? item.equipmentId)} ×${item.quantity}`,
                  )
                  .join(' · ')}
              </p>
              <p className="flex items-start gap-1 text-[13px] leading-[19px] font-semibold">
                <CalendarDays size={13} className="mt-0.5 shrink-0" aria-hidden />
                {groupMixed
                  ? 'ช่วงเวลาต่างกันตามอุปกรณ์'
                  : last === first.day
                    ? `${dateLabel(first.day)} พ.ย. · ${first.start}–${first.end}`
                    : `${dateLabel(first.day)} – ${dateLabel(last)} พ.ย.`}
              </p>
            </div>
            <span
              className={cn(
                'grid size-7 shrink-0 place-items-center rounded-full',
                valid ? 'bg-[#e2f3e6] text-[#1c6b36]' : 'bg-accent-soft text-accent-strong',
              )}
            >
              {valid ? (
                <Check size={15} aria-label="ช่วงเวลาพร้อมส่ง" />
              ) : (
                <Info size={15} aria-label="ตรวจสอบช่วงเวลา" />
              )}
            </span>
          </div>
        )
      })}
    </section>
  )
}
