import type { ReactNode } from 'react'
import Badge from '../../../components/ui/Badge'
import type { PoolLot } from '../types'
import { formatLotPrice } from '../utils'

type StubShellProps = {
  /** Content of the tinted 84 px stub. */
  stub: ReactNode
  title: string
  meta: string
  badge: ReactNode
}

/** Ticket stub (`1:5319`, `1:5603`): 68 px tall, 84 px tinted stub with notches, dashed divider. */
export function StubShell({ stub, title, meta, badge }: StubShellProps) {
  return (
    <div className="relative flex h-[68px] overflow-hidden rounded-[16px] bg-surface-stub-body stub-notches">
      <div className="flex w-[84px] shrink-0 flex-col items-center bg-surface-stub pt-2">
        {stub}
      </div>
      <span aria-hidden="true" className="absolute top-3 left-[83.25px] h-11 w-[1.5px] dashes-y" />
      <div className="flex min-w-0 flex-1 flex-col gap-2 pt-[15px] pl-4 max-[359px]:pl-3">
        <p className="truncate text-card-title text-text-card-title">{title}</p>
        <p className="truncate text-micro font-normal text-text-muted">{meta}</p>
      </div>
      <div className="mt-3.5 mr-[23px] self-start max-[359px]:mr-3">{badge}</div>
    </div>
  )
}

/**
 * Pool lot stub (`1:5319`). The number is what the lot has on hand (received − สูญหาย − หมด; equal to the
 * received quantity until a request return changes it, round E3). Returned ชำรุด / สูญหาย / หมด counts lead
 * the meta line so they are not cut off (PROPOSAL, not in Figma).
 */
export default function LotStub({ lot, unitLabel }: { lot: PoolLot; unitLabel: string }) {
  const onHand = lot.quantity - (lot.lost ?? 0) - (lot.usedUp ?? 0)
  const changes = [
    ['ชำรุด', lot.damaged ?? 0],
    ['สูญหาย', lot.lost ?? 0],
    ['หมด', lot.usedUp ?? 0],
  ]
    .filter(([, count]) => Number(count) > 0)
    .map(([label, count]) => `${label} ${count}`)
  return (
    <li className="w-full rounded-[16px] shadow-neu-card">
      <StubShell
        stub={
          <>
            <span className="text-ticket-qty leading-[34px] text-brand-primary">{onHand}</span>
            <span className="text-micro text-text-muted">{unitLabel}</span>
          </>
        }
        title={lot.name}
        meta={[...changes, lot.receivedLabel].join(' · ')}
        badge={
          <Badge tone={lot.unitPrice === null ? 'neutral' : 'brand'}>
            {formatLotPrice(lot.unitPrice)}
          </Badge>
        }
      />
    </li>
  )
}
