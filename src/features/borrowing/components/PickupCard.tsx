import Avatar from '../../../components/ui/Avatar'
import { cardClass } from '../../../components/ui/card'
import type { PickupToday } from '../types'

export default function PickupCard({ pickup }: { pickup: PickupToday }) {
  return (
    <article
      aria-label={`${pickup.borrowerName} ${pickup.time} น.`}
      className={cardClass('solid', 'flex h-[96px] w-full max-w-content-w items-start pt-[15px] pl-3')}
    >
      <Avatar name={pickup.borrowerName} />
      <div className="mt-[2px] ml-[10px] flex min-w-0 flex-1 flex-col">
        <p className="truncate text-body-strong text-text-primary">{pickup.borrowerName}</p>
        <p className="mt-2 flex text-meta text-text-secondary">
          <span className="min-w-0 flex-[0_1_155px] truncate">{pickup.itemName}</span>
          <span className="shrink-0">x{pickup.quantity}</span>
        </p>
        {pickup.extraItemCount > 0 && (
          <p className="mt-3 text-meta text-text-link-soft">+ {pickup.extraItemCount} รายการเพิ่มเติม</p>
        )}
      </div>
      <div className="-mr-[3px] mt-[2px] flex w-[75px] shrink-0 flex-col items-center">
        <p className="text-body-strong text-brand-blue">{pickup.time} น.</p>
        {pickup.confirmed ? (
          <span className="mt-[6px] flex h-[18px] w-[52px] items-center justify-center rounded-pill bg-chip-danger-bg text-meta text-chip-danger-fg">
            นัดแล้ว
          </span>
        ) : (
          pickup.dueInLabel && <span className="mt-2 text-meta text-text-link-soft">{pickup.dueInLabel}</span>
        )}
      </div>
    </article>
  )
}
