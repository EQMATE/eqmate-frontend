import { Box, Check, Clock, Lock, Send, X } from 'lucide-react'
import clubIllustration from '../../../assets/member/account/club-microphone.svg'
import type { Booking } from '../../../features/borrowing/booking'
import type { clubs } from '../../../features/clubs/club-directory'
import { getEquipment } from '../../../features/equipment/catalog'
import { cn } from '../../../utils/cn'
import { cartIllustrations } from './shared'

const steps = [
  { label: 'ส่งคำขอ', Icon: Send },
  { label: 'รอตอบรับ', Icon: Clock },
  { label: 'ยืมได้', Icon: Check },
]

export default function CartJoinSheet({
  entry,
  club,
  pending,
  onApply,
  onClose,
}: {
  entry: Booking
  club: (typeof clubs)[number]
  pending: boolean
  onApply: (pending: boolean) => void
  onClose: () => void
}) {
  const equipment = getEquipment(entry.equipmentId)
  const image = cartIllustrations[entry.equipmentId] ?? equipment?.image

  return (
    <div className="flex flex-col gap-[18px]">
      <header className="flex items-center gap-3.5">
        <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-sunken">
          <img src={clubIllustration} alt="" className="size-11 object-contain" />
        </span>
        <div className="grid min-w-0 flex-1 gap-1.5">
          <h2 className="text-xl leading-[26px] font-semibold">{club.name}</h2>
          <div className="flex flex-wrap gap-1.5">
            <span className="inline-flex min-h-7 items-center gap-[5px] rounded-full bg-[#eef0f6] px-2.5 text-xs font-semibold text-[#3f4759]">
              <Box aria-hidden size={14} />
              {club.equipment} ชิ้น
            </span>
          </div>
        </div>
        <button
          type="button"
          aria-label="ปิด"
          className="tap grid size-11 shrink-0 place-items-center self-start rounded-full bg-sunken"
          onClick={onClose}
        >
          <X aria-hidden size={18} />
        </button>
      </header>

      <ol aria-label="สถานะการเข้าร่วมชมรม" className="flex items-start py-1">
        {steps.map(({ label, Icon }, index) => (
          <li key={label} className={cn('flex items-start', index < 2 && 'flex-1')}>
            <div
              aria-current={index === Number(pending) ? 'step' : undefined}
              className="flex w-[72px] flex-col items-center gap-1.5 text-xs font-semibold text-ink-muted"
            >
              <span
                className={cn(
                  'grid size-9 place-items-center rounded-full',
                  index === 0 && !pending && 'bg-accent text-white',
                  index === 0 && pending && 'bg-tone-success-bg text-tone-success',
                  index === 1 && pending && 'bg-tone-warning-bg text-tone-warning',
                  index > Number(pending) && 'bg-sunken text-[#a3aabd]',
                )}
              >
                <Icon aria-hidden size={16} strokeWidth={2.3} />
              </span>
              {label}
            </div>
            {index < 2 && (
              <span aria-hidden className="mt-[17px] h-0.5 flex-1 rounded bg-[#e3e7f1]" />
            )}
          </li>
        ))}
      </ol>

      <div className="flex items-center gap-3 rounded-[20px] bg-sunken p-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-[14px] bg-white">
          {image && <img src={image} alt="" className="size-9 object-contain" />}
        </span>
        <strong className="min-w-0 flex-1 truncate text-sm font-semibold">
          {equipment?.name ?? entry.equipmentId}
        </strong>
        <span className="inline-flex min-h-7 shrink-0 items-center gap-[5px] rounded-full bg-white px-2.5 text-xs font-semibold text-[#3f4759]">
          <Lock aria-hidden size={13} />
          รอในตะกร้า
        </span>
      </div>

      {pending ? (
        <div className="flex gap-2">
          <button
            type="button"
            className="tap h-14 rounded-full bg-sunken px-5 text-[15px] font-semibold"
            onClick={() => onApply(false)}
          >
            ยกเลิกคำขอ
          </button>
          <button
            type="button"
            className="tap h-14 flex-1 rounded-full bg-[#1e293b] font-semibold text-white"
            onClick={onClose}
          >
            เรียบร้อย
          </button>
        </div>
      ) : (
        <button
          type="button"
          className="tap h-14 w-full rounded-full bg-accent font-semibold text-white"
          onClick={() => onApply(true)}
        >
          ขอเข้าร่วม
        </button>
      )}
    </div>
  )
}
