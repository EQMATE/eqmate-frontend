import Badge from '../../../components/ui/Badge'
import { cardClass } from '../../../components/ui/card'
import Icon from '../../../components/ui/Icon'
import QuantityStepper from '../../../components/ui/QuantityStepper'
import { cn } from '../../../utils/cn'
import { maxApprovable } from '../approval'
import type { ReviewItem } from '../types'

type ReviewItemCardProps = {
  item: ReviewItem
  approved: number
  onApprovedChange: (value: number) => void
  periodLabel: string
  /** "All Available" styling (`1:2895`): tinted ว่าง box, success notice and "ครบ" chip. */
  allAvailable: boolean
  readOnly?: boolean
}

/** One requested equipment line with stock counts and the approved-quantity stepper (`1:2407`). */
export default function ReviewItemCard({
  item,
  approved,
  onApprovedChange,
  periodLabel,
  allAvailable,
  readOnly = false,
}: ReviewItemCardProps) {
  const sufficient = item.availableQuantity >= item.requestedQuantity
  const counts = [
    { label: 'ขอยืม', value: item.requestedQuantity, color: 'text-brand-primary' },
    {
      label: 'ว่าง',
      value: item.availableQuantity,
      color: 'text-status-success-deep',
      tint: allAvailable,
    },
    { label: 'จองแล้ว', value: item.reservedQuantity, color: 'text-status-warning-deep' },
    { label: 'ชำรุด', value: item.damagedQuantity, color: 'text-status-danger-text' },
  ]

  return (
    <article
      aria-label={item.name}
      className={cardClass('frosted', 'flex w-full flex-col gap-2.5 p-3.5')}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h3 className="truncate text-body text-text-card-title">{item.name}</h3>
          <p className="truncate text-meta font-normal text-text-muted">
            {item.trackingType === 'pool' ? 'Pool' : 'Trackable'} · {item.code}
          </p>
        </div>
        <Badge tone={sufficient ? 'success' : 'danger'}>{sufficient ? 'เพียงพอ' : 'ว่างไม่พอ'}</Badge>
      </div>

      <dl className="flex gap-1.5">
        {counts.map((count) => (
          <div
            key={count.label}
            className={cn(
              'flex min-w-0 flex-1 flex-col-reverse items-center gap-px rounded-sm px-1 py-1.5',
              count.tint ? 'bg-status-success-tint' : 'bg-surface-stat-alt',
            )}
          >
            <dt className="text-micro-xs font-medium text-text-muted">{count.label}</dt>
            <dd className={cn('text-stat-sm', count.color)}>{count.value}</dd>
          </div>
        ))}
      </dl>

      {!sufficient ? (
        <p className="flex items-center gap-1.5 rounded-[8px] bg-status-danger-tint px-2.5 py-2 text-meta font-medium text-status-danger-text">
          <Icon name="alert" className="size-3.5" />
          ช่วง {periodLabel} ว่างเพียง {item.availableQuantity} จาก {item.requestedQuantity} ชิ้น
        </p>
      ) : (
        allAvailable && (
          <p className="flex items-center gap-1.5 rounded-[8px] bg-status-success-tint px-2.5 py-2 text-meta font-medium text-status-success-deep">
            <Icon name="check" className="size-3.5" />
            <span className="min-w-0 flex-1">
              ว่าง {item.availableQuantity} ≥ ขอ {item.requestedQuantity} · หลังอนุมัติจะยังว่างเหลือ{' '}
              {item.availableQuantity - approved} ชิ้น
            </span>
          </p>
        )
      )}

      <div className="flex items-center justify-between gap-2">
        <p className="text-caption text-text-card-title">จำนวนที่อนุมัติ</p>
        <div className="flex items-center gap-2">
          {allAvailable && approved === item.requestedQuantity && <Badge tone="success">ครบ</Badge>}
          {readOnly ? (
            <span className="text-stepper text-text-card-title">{approved}</span>
          ) : (
            <QuantityStepper
              value={approved}
              max={maxApprovable(item)}
              onChange={onApprovedChange}
              label={`จำนวนที่อนุมัติ ${item.name}`}
            />
          )}
        </div>
      </div>
    </article>
  )
}
