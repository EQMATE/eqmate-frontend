import Badge from '../../../components/ui/Badge'
import { cardClass } from '../../../components/ui/card'
import Icon from '../../../components/ui/Icon'
import QuantityStepper from '../../../components/ui/QuantityStepper'
import { cn } from '../../../utils/cn'
import { lotTotal } from '../handover'
import type { HandoverItem } from '../handoverTypes'

const card = cardClass('frosted', 'flex w-full flex-col gap-2 p-3.5')
const row = 'flex w-full items-center justify-between gap-2 rounded-sm bg-surface-field px-2.5 py-2'

type TrackableCheckCardProps = {
  item: Extract<HandoverItem, { trackingType: 'trackable' }>
  verifiedIds: string[]
  onToggle: (unitId: string) => void
}

/** Per-ID verification of a trackable item (`1:3482`). */
export function TrackableCheckCard({ item, verifiedIds, onToggle }: TrackableCheckCardProps) {
  return (
    <section aria-label={item.name} className={card}>
      <div className="flex flex-col gap-0.5">
        <h3 className="text-[13px] font-semibold text-text-card-title">{item.name}</h3>
        <p className="text-meta font-normal text-text-muted">อนุมัติ {item.approvedQuantity} ชิ้น</p>
      </div>
      {item.units.map((unit) => {
        const verified = verifiedIds.includes(unit.id)
        return (
          <label key={unit.id} className={cn(row, 'min-h-11 cursor-pointer')}>
            <span className="flex min-w-0 items-center gap-2.5">
              <span className="relative flex size-5 shrink-0">
                <input
                  type="checkbox"
                  checked={verified}
                  onChange={() => onToggle(unit.id)}
                  aria-label={unit.id}
                  className="peer size-5 cursor-pointer appearance-none rounded-[5px] border-[1.5px] border-border-chip bg-white checked:border-status-success checked:bg-status-success focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
                />
                <span className="pointer-events-none absolute inset-0 hidden items-center justify-center peer-checked:flex">
                  <Icon name="check" className="size-3.5 text-text-on-brand" />
                </span>
              </span>
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="text-caption text-text-card-title">{unit.id}</span>
                <span className="truncate text-micro font-normal text-text-muted">
                  {unit.condition}
                </span>
              </span>
            </span>
            <Badge tone={verified ? 'success' : 'neutral'}>{verified ? 'ยืนยันแล้ว' : 'รอตรวจ'}</Badge>
          </label>
        )
      })}
    </section>
  )
}

type PoolLotCardProps = {
  item: Extract<HandoverItem, { trackingType: 'pool' }>
  quantities: Record<string, number>
  onChange: (lotId: string, value: number) => void
}

/** Quantity per lot of a pool item (`1:3508`). The lots must add up to the approved quantity. */
export function PoolLotCard({ item, quantities, onChange }: PoolLotCardProps) {
  const total = lotTotal(quantities)
  const matched = total === item.approvedQuantity

  return (
    <section aria-label={item.name} className={card}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h3 className="truncate text-[13px] font-semibold text-text-card-title">{item.name}</h3>
          <p className="text-meta font-normal text-text-muted">
            อนุมัติ {item.approvedQuantity} ชิ้น · Pool {item.code}
          </p>
        </div>
        <Badge tone={matched ? 'success' : 'warning'}>
          {total}/{item.approvedQuantity}
        </Badge>
      </div>
      {item.lots.map((lot) => {
        // Live stock this handover may take from the lot (read from inventory); stored records have none.
        const remaining = lot.remaining ?? lot.quantity
        return (
          <div key={lot.id} className={row}>
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="text-caption text-text-card-title">{lot.name}</p>
              <p className="truncate text-micro font-normal text-text-muted">
                รับเข้า {lot.receivedLabel} · คงเหลือ {remaining}
              </p>
            </div>
            <QuantityStepper
              value={quantities[lot.id] ?? 0}
              // "+" stops once the lots already add up to the approved quantity.
              max={Math.min(
                remaining,
                (quantities[lot.id] ?? 0) + Math.max(0, item.approvedQuantity - total),
              )}
              onChange={(value) => onChange(lot.id, value)}
              label={`จำนวนจาก ${lot.name}`}
            />
          </div>
        )
      })}
      <p
        aria-live="polite"
        className={cn(
          'flex w-full items-center gap-1.5 rounded-[8px] px-2.5 py-2 text-meta font-medium',
          matched
            ? 'bg-status-success-tint text-status-success-deep'
            : 'bg-status-warning-tint text-status-warning-deep',
        )}
      >
        <Icon name={matched ? 'check' : 'alertThin'} className="size-3.5" />
        <span className="min-w-0 flex-1">
          จำนวนจาก lot รวม {total} {matched ? '=' : '≠'} จำนวนที่อนุมัติ
          {matched ? '' : ` (${item.approvedQuantity})`}
        </span>
      </p>
    </section>
  )
}
