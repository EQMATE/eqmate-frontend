import { Plus } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { Booking } from '../../../features/borrowing/booking'
import {
  currentBookingCapacity,
  readReservations,
} from '../../../features/borrowing/booking-policy'
import type { BorrowingCase } from '../../../features/borrowing/booking-policy'
import { photographyClub, type searchableEquipment } from '../../../features/equipment/catalog'
import { cartIllustrations } from './shared'

export default function CartSuggestions({
  suggestions,
  scenario,
  reservations,
  onAdd,
}: {
  suggestions: { equipment: (typeof searchableEquipment)[number]; booking: Booking }[]
  scenario?: BorrowingCase
  reservations: ReturnType<typeof readReservations>
  onAdd: (booking: Booking) => void
}) {
  const row = useRef<HTMLDivElement>(null)
  const [edges, setEdges] = useState({ left: false, right: false })
  const { left: fadeLeft, right: fadeRight } = edges
  const maskStops = [
    ...(fadeLeft
      ? ['transparent', 'rgb(0 0 0 / 30%) 14px', 'rgb(0 0 0 / 85%) 40px', 'black 64px']
      : ['black 0']),
    ...(fadeRight
      ? [
          'black calc(100% - 64px)',
          'rgb(0 0 0 / 85%) calc(100% - 40px)',
          'rgb(0 0 0 / 30%) calc(100% - 14px)',
          'transparent',
        ]
      : ['black 100%']),
  ]

  useEffect(() => {
    const scroller = row.current
    if (!scroller) return

    const updateShadow = () => {
      const viewport = scroller.getBoundingClientRect()
      const first = scroller.firstElementChild?.getBoundingClientRect()
      const last = scroller.lastElementChild?.getBoundingClientRect()
      const leftHidden = first && first.left < viewport.left - 1
      const rightHidden = last && last.right > viewport.right + 1
      const left = Boolean(leftHidden)
      const right = Boolean(rightHidden)
      setEdges((current) =>
        current.left === left && current.right === right ? current : { left, right },
      )
    }

    updateShadow()
    const observer = new ResizeObserver(updateShadow)
    observer.observe(scroller)
    scroller.addEventListener('scroll', updateShadow, { passive: true })
    return () => {
      observer.disconnect()
      scroller.removeEventListener('scroll', updateShadow)
    }
  }, [suggestions.length])

  return (
    <section aria-labelledby="cart-pair-title" className="mt-1 grid min-w-0 gap-2">
      <h2 id="cart-pair-title" className="px-1 text-[17px] leading-6 font-semibold">
        มักยืมคู่กัน
      </h2>
      <div
        ref={row}
        className="-mx-4 flex min-w-0 gap-2.5 overflow-x-auto overscroll-x-contain px-4 pb-1"
        style={
          fadeLeft || fadeRight
            ? { maskImage: `linear-gradient(to right, ${maskStops.join(', ')})` }
            : undefined
        }
      >
        {suggestions.map(({ equipment, booking }) => (
          <article key={equipment.id} className="flex w-[142px] shrink-0 flex-col">
            <div className="relative grid h-28 place-items-center rounded-[22px] bg-white">
              <img
                className="size-[62px] object-contain mix-blend-multiply"
                src={cartIllustrations[equipment.id] ?? equipment.image}
                alt=""
              />
              <button
                type="button"
                className="tap absolute right-2 bottom-2 grid size-9 place-items-center rounded-full bg-accent text-white shadow-[0_4px_10px_#1e286426]"
                aria-label={`เพิ่ม ${equipment.name} ลงตะกร้า`}
                onClick={() => onAdd(booking)}
              >
                <Plus aria-hidden size={18} strokeWidth={2.4} />
              </button>
            </div>
            <div className="px-1 pt-1.5">
              <h3 className="truncate text-sm leading-5 font-semibold">{equipment.name}</h3>
              <p className="mt-1 text-xs text-ink-muted">
                ว่าง {currentBookingCapacity(booking, scenario, false, reservations)}/
                {equipment.total}
              </p>
              <span className="mt-2.5 inline-flex min-h-[22px] items-center rounded-full bg-sunken px-2 text-xs font-semibold text-ink-muted">
                {equipment.club ?? photographyClub}
              </span>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
