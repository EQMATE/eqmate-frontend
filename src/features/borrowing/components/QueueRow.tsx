import { Link } from 'react-router-dom'
import Icon from '../../../components/ui/Icon'
import { cn } from '../../../utils/cn'

type QueueRowProps = {
  to: string
  /** Thai notation "08.00"; the row adds "น.". */
  time: string
  /** Under the time: นัดแล้ว / รอยืนยัน (pickup) or กำหนดคืน (return), HB-Q5. */
  meta: string
  borrowerName: string
  items: Array<{ name: string; quantity: number }>
  /** `pickup` ends with a chevron (`122:845`), `return` with the "รับคืน" label (`122:850`). */
  variant: 'pickup' | 'return'
}

/**
 * Dashboard queue row (Queue Row A, `122:845` / `122:850`). The whole row is one link; "รับคืน" is a
 * label inside it, so nothing is recorded here (HB-6). Both variants share one shadow (Figma: 7.5 vs 5 blur).
 */
export default function QueueRow({ to, time, meta, borrowerName, items, variant }: QueueRowProps) {
  const [first, ...rest] = items
  return (
    <Link
      to={to}
      className={cn(
        'flex min-h-[72px] w-full items-center gap-2.5 rounded-lg bg-white py-3.5 pr-3 pl-3.5 shadow-queue-row',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary',
      )}
    >
      <span className="flex w-[60px] shrink-0 flex-col gap-0.5 whitespace-nowrap">
        <span className="text-body-strong leading-[17px] text-text-primary">{time} น.</span>
        <span className="text-meta leading-[14px] font-medium text-text-queue-meta">{meta}</span>
      </span>
      <span aria-hidden="true" className="h-10 w-px shrink-0 bg-queue-divider" />
      <span className="flex min-w-0 flex-1 flex-col gap-[3px]">
        <span className="truncate text-body leading-[17px] text-text-primary">{borrowerName}</span>
        {first && (
          <span className="flex gap-2 text-caption leading-[15px] font-medium text-text-queue-meta">
            <span className="min-w-0 flex-1 truncate">{first.name}</span>
            <span className="shrink-0">×{first.quantity}</span>
          </span>
        )}
        {rest.length > 0 && (
          <span className="text-meta leading-[14px] font-medium text-text-queue-meta">+{rest.length} รายการเพิ่มเติม</span>
        )}
      </span>
      {variant === 'pickup' ? (
        <Icon name="chevronRight" className="size-4 text-status-neutral" />
      ) : (
        <span className="flex h-[26px] w-[50px] shrink-0 items-center justify-center rounded-[5px] border border-queue-action-border bg-white text-caption whitespace-nowrap text-queue-action">
          รับคืน
        </span>
      )}
    </Link>
  )
}
