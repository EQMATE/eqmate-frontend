import Badge from '../../../components/ui/Badge'
import type { PoolLot } from '../types'
import { formatLotPrice } from '../utils'

/** Pool lot ticket stub (`1:5319`): 68 px tall, 84 px tinted stub with notches, dashed divider. */
export default function LotStub({ lot, unitLabel }: { lot: PoolLot; unitLabel: string }) {
  return (
    <li className="w-full rounded-[16px] shadow-neu-card">
      <div className="relative flex h-[68px] overflow-hidden rounded-[16px] bg-surface-stub-body stub-notches">
        <div className="flex w-[84px] shrink-0 flex-col items-center bg-surface-stub pt-2">
          <span className="text-ticket-qty leading-[34px] text-brand-primary">{lot.quantity}</span>
          <span className="text-micro text-text-muted">{unitLabel}</span>
        </div>
        <span aria-hidden="true" className="absolute top-3 left-[83.25px] h-11 w-[1.5px] dashes-y" />
        <div className="flex min-w-0 flex-1 flex-col gap-2 pt-[15px] pl-4">
          <p className="truncate text-card-title text-text-card-title">{lot.name}</p>
          <p className="truncate text-micro font-normal text-text-muted">{lot.receivedLabel}</p>
        </div>
        <Badge tone={lot.unitPrice === null ? 'neutral' : 'brand'} className="mt-3.5 mr-[23px] self-start">
          {formatLotPrice(lot.unitPrice)}
        </Badge>
      </div>
    </li>
  )
}
