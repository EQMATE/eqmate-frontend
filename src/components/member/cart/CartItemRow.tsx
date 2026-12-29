import { requiresSpecialApproval } from '../../../features/borrowing/special-approval'
import { Ban, CalendarDays, Check, Clock, Lock, Minus, Plus, Trash2 } from 'lucide-react'
import { useRef } from 'react'
import type { Booking } from '../../../features/borrowing/booking'
import {
  currentBookingCapacity,
  currentBookingLimit,
  readReservations,
} from '../../../features/borrowing/booking-policy'
import type { BorrowingCase } from '../../../features/borrowing/booking-policy'
import { getEquipment } from '../../../features/equipment/catalog'
import { cn } from '../../../utils/cn'
import CartCheckbox from './CartCheckbox'
import CartIssueAction from './CartIssueAction'
import type { CartBlock } from './CartIssueAction'
import { cartIllustrations } from './shared'

const stepperButton =
  'tap grid size-11 place-items-center rounded-full bg-white disabled:bg-transparent disabled:text-[#a9afbf]'

export default function CartItemRow({
  entry,
  club,
  ready,
  editing,
  selected,
  block,
  scenario,
  reservations,
  caseQuery,
  updateSelection,
  changeQuantity,
  cartItems,
  blockFor,
  onResolve,
  swipeOpen,
  onSwipeOpenChange,
  onRemove,
}: {
  entry: Booking
  club: string
  ready: boolean
  editing: boolean
  selected: Set<string>
  block: CartBlock
  scenario?: BorrowingCase
  reservations: ReturnType<typeof readReservations>
  caseQuery: string
  updateSelection: (entries: Booking[], checked: boolean) => void
  changeQuantity: (entry: Booking, quantity: number) => void
  cartItems?: Booking[]
  blockFor?: (booking: Booking) => CartBlock
  onResolve?: (previous: Booking[], replacements: Booking[]) => boolean
  swipeOpen: boolean
  onSwipeOpenChange: (open: boolean) => void
  onRemove: () => void
}) {
  const start = useRef<{ id: number; x: number; y: number } | null>(null)
  const item = getEquipment(entry.equipmentId)
  if (!item) return null
  const limit = currentBookingLimit(entry, scenario, false, reservations)
  const available = currentBookingCapacity(entry, scenario, false, reservations)
  const special = requiresSpecialApproval(item)
  const stock = block?.kind === 'stock'
  const membersOnly = block?.kind === 'permission' && item.permission === 'members-only'
  const status = membersOnly
    ? 'เฉพาะสมาชิกชมรม'
    : stock && !available
      ? 'ไม่พร้อมให้ยืม'
      : (block?.label ?? (special ? 'ต้องรออนุมัติพิเศษ' : 'คุณมีสิทธิ์ยืม'))
  const StatusIcon = membersOnly ? Lock : stock ? Ban : block || special ? Clock : Check
  const date = `${entry.day}${entry.returnDay && entry.returnDay !== entry.day ? `–${entry.returnDay}` : ''} พ.ย.`
  const selectable = ready || editing

  const revealed = swipeOpen && !editing

  return (
    <article
      className={cn(
        'member-cart-item relative overflow-hidden',
        ready ? 'border-t border-[#e3e7f1]' : 'rounded-[26px]',
      )}
      key={item.id}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && revealed) onSwipeOpenChange(false)
      }}
    >
      {revealed && (
        <button
          type="button"
          aria-label={`ลบ ${item.name}`}
          className="absolute inset-y-0 right-0 grid w-[72px] place-items-center bg-[#a8231e] text-white"
          onClick={onRemove}
        >
          <Trash2 aria-hidden size={22} />
        </button>
      )}
      <div
        className={cn(
          'relative grid bg-white motion-safe:transition-transform',
          ready ? 'gap-2 py-3' : 'gap-[14px] px-4 pt-4 pb-3.5',
          !editing && 'touch-pan-y select-none',
          revealed && '-translate-x-[72px]',
        )}
        onPointerDown={(event) => {
          if (editing || !event.isPrimary || event.button !== 0) return
          if ((event.target as Element).closest('button, a, input, label')) return
          start.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
          event.currentTarget.setPointerCapture(event.pointerId)
        }}
        onPointerUp={(event) => {
          const gesture = start.current
          if (gesture?.id !== event.pointerId) return
          start.current = null
          if (editing) return
          const dx = event.clientX - gesture.x
          const dy = event.clientY - gesture.y
          if (Math.abs(dx) < 44 || Math.abs(dx) <= Math.abs(dy) * 1.3) return
          onSwipeOpenChange(dx < 0)
        }}
        onLostPointerCapture={() => {
          start.current = null
        }}
      >
        <div
          className={cn(
            'grid gap-x-3',
            ready ? 'items-start' : 'items-center',
            selectable ? 'grid-cols-[24px_64px_minmax(0,1fr)]' : 'grid-cols-[64px_minmax(0,1fr)]',
          )}
        >
          {selectable && (
            <div className={ready ? 'mt-5' : undefined}>
              <CartCheckbox
                aria-label={`เลือก ${item.name}`}
                checked={selected.has(item.id)}
                onChange={(event) => updateSelection([entry], event.target.checked)}
              />
            </div>
          )}
          <div className="grid size-16 place-items-center rounded-2xl bg-sunken">
            <img
              src={cartIllustrations[item.id] ?? item.image}
              alt=""
              draggable={false}
              className="size-[54px] object-contain mix-blend-multiply"
            />
          </div>
          <div className="min-w-0">
            <h3 className="text-[15px] leading-[21px] font-semibold">{item.name}</h3>
            <p className="mt-1 text-xs leading-[17px] text-ink-muted">
              {ready ? `#${item.id}` : club} · ว่าง {available}/{item.total}
            </p>
            <div className="mt-1 flex flex-wrap gap-1">
              <span
                className={cn(
                  'inline-flex min-h-[22px] items-center gap-1 rounded-full px-2 text-xs font-semibold',
                  membersOnly
                    ? 'bg-tone-neutral-bg text-tone-neutral'
                    : stock
                      ? 'bg-tone-danger-bg text-tone-danger'
                      : block || special
                        ? 'bg-tone-warning-bg text-tone-warning'
                        : 'bg-tone-success-bg text-tone-success',
                )}
              >
                <StatusIcon aria-hidden size={12} className="shrink-0" />
                {status}
              </span>
              {stock && (
                <span className="inline-flex min-h-[22px] items-center gap-1 rounded-full bg-tone-neutral-bg px-2 text-xs font-semibold text-ink">
                  <CalendarDays aria-hidden size={12} className="shrink-0" />
                  {date}
                </span>
              )}
            </div>
          </div>
        </div>
        {ready && (
          <div className="flex flex-wrap items-center justify-end gap-x-2 gap-y-1 pl-9 min-[375px]:pl-28">
            {limit > 1 && entry.quantity >= limit && (
              <span className="mr-auto text-xs font-semibold text-tone-warning">
                ครบ {limit} แล้ว
              </span>
            )}
            <div className="flex shrink-0 items-center rounded-full bg-sunken p-[3px]">
              <button
                type="button"
                className={stepperButton}
                aria-label={`ลดจำนวน ${item.name}`}
                disabled={entry.quantity <= 1}
                onClick={() => changeQuantity(entry, entry.quantity - 1)}
              >
                <Minus aria-hidden size={16} />
              </button>
              <output className="min-w-7 text-center text-[15px] font-semibold">
                {entry.quantity}
              </output>
              <button
                type="button"
                className={stepperButton}
                aria-label={`เพิ่มจำนวน ${item.name}`}
                disabled={entry.quantity >= limit}
                onClick={() => changeQuantity(entry, entry.quantity + 1)}
              >
                <Plus aria-hidden size={16} />
              </button>
            </div>
          </div>
        )}
        {block && cartItems && blockFor && onResolve && (
          <CartIssueAction
            entry={entry}
            block={block}
            caseQuery={caseQuery}
            changeQuantity={changeQuantity}
            cartItems={cartItems}
            blockFor={blockFor}
            onResolve={onResolve}
            scenario={scenario}
            reservations={reservations}
          />
        )}
      </div>
    </article>
  )
}
