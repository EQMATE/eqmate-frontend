import Button from '../../../components/ui/Button'
import { cardClass } from '../../../components/ui/card'
import Icon from '../../../components/ui/Icon'
import type { EquipmentItem } from '../types'
import { equipmentDetailPath, isAllDamaged, isOutOfStock } from '../utils'

export default function EquipmentCard({ item }: { item: EquipmentItem }) {
  const ratio = item.totalUnits > 0 ? item.availableUnits / item.totalUnits : 0
  const isOut = isOutOfStock(item)
  const allDamaged = isAllDamaged(item)

  return (
    <article
      className={cardClass('elevated', 'flex h-[119px] w-full max-w-content-w overflow-hidden')}
    >
      <div className="relative w-[99px] shrink-0 rounded-l-lg max-[359px]:w-[80px]">
        {item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt=""
            loading="lazy"
            className="absolute top-[14px] left-1 size-[90px] rounded-sm object-contain max-[359px]:size-[72px]"
          />
        ) : (
          // No photo: decorative box icon in the same 90 px box, above the grey overlay
          // (the item name is already in the h3).
          <span
            data-testid="equipment-photo-placeholder"
            className="absolute top-[14px] left-1 z-[1] flex size-[90px] max-[359px]:size-[72px] items-center justify-center rounded-sm"
          >
            <Icon name="box" className="size-10 text-text-on-brand" />
          </span>
        )}
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-l-lg bg-(image:--gradient-overlay-image)"
        />
      </div>

      <div className="mt-[9px] ml-[11px] max-[359px]:ml-2 flex min-w-0 flex-1 flex-col gap-[5px]">
        <h3 className="line-clamp-2 text-card-title text-text-card-title">{item.name}</h3>
        <div className="flex flex-col gap-[3px] text-meta font-medium text-text-muted">
          <p>{item.trackingType === 'pool' ? 'Pool' : 'ID รายชิ้น'}</p>
          <p className="whitespace-nowrap">รหัส : {item.code}</p>
          <p>
            {item.quantity} {item.trackingType === 'pool' ? 'ลอต' : 'ชิ้น'}
          </p>
        </div>
        {isOut && (
          <p className="flex items-center gap-[5px] text-micro whitespace-nowrap text-status-danger-text">
            <span
              aria-hidden="true"
              className="size-[7px] shrink-0 rounded-full bg-status-danger-text"
            />
            หมด{item.nextAvailableLabel ? ` ว่าง ${item.nextAvailableLabel}` : ''}
          </p>
        )}
        {allDamaged && (
          <p className="flex items-center gap-[5px] text-micro whitespace-nowrap text-text-muted">
            <span
              aria-hidden="true"
              className="size-[7px] shrink-0 rounded-full bg-status-neutral"
            />
            ชำรุดทั้งหมด
          </p>
        )}
      </div>

      <div className="mr-3 ml-4 max-[359px]:mr-2 max-[359px]:ml-2 flex w-20 max-[359px]:w-[72px] shrink-0 flex-col justify-between pt-4 pb-[11px]">
        <div className="flex flex-col gap-1">
          <span
            aria-hidden="true"
            className="h-[5px] w-full overflow-hidden rounded-full bg-progress-track"
          >
            <span
              className="block h-full rounded-full bg-brand-indigo"
              style={{ width: `${ratio * 100}%` }}
            />
          </span>
          <p className="text-micro-xs text-text-muted">
            ว่างให้ยืม {item.availableUnits}/{item.totalUnits}
          </p>
        </div>
        <Button
          to={equipmentDetailPath(item)}
          size="xs"
          aria-label={`ตรวจสอบ ${item.name}`}
          className="w-full"
        >
          ตรวจสอบ →
        </Button>
      </div>
    </article>
  )
}
