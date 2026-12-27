import { Check } from 'lucide-react'
import { useState } from 'react'
import type { Booking } from '../../../features/borrowing/booking'
import { getEquipment, photographyClub, type Equipment } from '../../../features/equipment/catalog'
import { cn } from '../../../utils/cn'
import { cartIllustrations } from './shared'

export default function CartOtherClubSheet({
  entry,
  options,
  onChoose,
}: {
  entry: Booking
  options: { equipment: Equipment; capacity: number; sameRequest: boolean }[]
  onChoose: (equipmentId: string) => void
}) {
  const [selectedId, setSelectedId] = useState(options[0]?.equipment.id)
  const selected = options.find(({ equipment }) => equipment.id === selectedId) ?? options[0]
  const end = entry.returnDay ?? entry.day
  const originalDate = end === entry.day ? entry.day : `${entry.day}–${end}`

  return (
    <div className="grid gap-4">
      <p className="-mt-2 text-[13px] leading-[18px] text-ink-muted">
        {getEquipment(entry.equipmentId)?.name} · วันเดิม {originalDate} พ.ย.
      </p>
      {selected ? (
        <>
          <fieldset aria-label="เลือกชมรม" className="grid gap-2">
            {options.map(({ equipment, capacity, sameRequest }) => {
              const checked = equipment.id === selected.equipment.id
              return (
                <label
                  key={equipment.id}
                  className={cn(
                    'relative flex min-h-[94px] cursor-pointer items-center gap-3 rounded-[20px] px-3 py-2.5',
                    checked ? 'bg-accent-soft ring-2 ring-inset ring-accent' : 'bg-sunken',
                  )}
                >
                  <input
                    type="radio"
                    name="cart-other-club"
                    className="peer sr-only"
                    checked={checked}
                    onChange={() => setSelectedId(equipment.id)}
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-[20px] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent"
                  />
                  <span className="grid size-[52px] shrink-0 place-items-center rounded-[16px] bg-sunken">
                    <img
                      src={
                        cartIllustrations[equipment.id] ??
                        cartIllustrations[entry.equipmentId] ??
                        equipment.image
                      }
                      className="size-10 object-contain mix-blend-multiply"
                      alt=""
                    />
                  </span>
                  <span className="grid min-w-0 flex-1 gap-1">
                    <strong className="text-[15px] leading-5 font-semibold">
                      {equipment.club ?? photographyClub}
                    </strong>
                    <span className="text-xs leading-[17px] text-ink-muted">
                      {equipment.name} · ว่าง {capacity}/{equipment.total}
                    </span>
                    <span className="flex flex-wrap gap-1">
                      <span
                        className={cn(
                          'inline-flex min-h-[22px] items-center rounded-full px-2 text-xs font-semibold',
                          sameRequest
                            ? 'bg-tone-success-bg text-tone-success'
                            : 'bg-tone-warning-bg text-tone-warning',
                        )}
                      >
                        {sameRequest ? 'รวมกับคำขอเดิม' : '+1 คำขอ'}
                      </span>
                      {equipment.maxDuration && !sameRequest && (
                        <span className="inline-flex min-h-[22px] items-center rounded-full bg-tone-neutral-bg px-2 text-xs font-semibold text-tone-neutral">
                          ยืมได้สูงสุด {equipment.maxDuration}
                        </span>
                      )}
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      'grid size-6 shrink-0 place-items-center rounded-full border-2',
                      checked ? 'border-accent bg-accent text-white' : 'border-[#c8cede] bg-white',
                    )}
                  >
                    {checked && <Check size={13} strokeWidth={3} />}
                  </span>
                </label>
              )
            })}
          </fieldset>
          <p className="text-center text-xs text-ink-muted">แสดงเฉพาะชมรมที่คุณยืมได้</p>
          <button
            type="button"
            className="tap min-h-14 rounded-full bg-accent px-4 font-semibold text-white"
            onClick={() => onChoose(selected.equipment.id)}
          >
            ย้ายไป{selected.equipment.club ?? photographyClub}
          </button>
        </>
      ) : (
        <p className="rounded-[20px] bg-sunken p-4 text-center text-sm text-ink-muted">
          ไม่มีชมรมอื่นที่มีอุปกรณ์ว่างในช่วงนี้
        </p>
      )}
    </div>
  )
}
