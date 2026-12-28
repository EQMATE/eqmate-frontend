import Badge from '../../../components/ui/Badge'
import Icon from '../../../components/ui/Icon'
import type { EquipmentDetail } from '../types'
import { isAllDamaged, isOutOfStock } from '../utils'

/**
 * "Equipment pass" ticket of the detail pages: trackable `1:5533`, pool `1:5253`.
 * Photo header → perforation → 2-column facts → perforation → footer then stock counts and the code line.
 */
export default function EquipmentTicket({ item }: { item: EquipmentDetail }) {
  const isPool = item.trackingType === 'pool'
  const facts: Array<[string, string]> = [
    ['CLUB', item.clubName],
    isPool ? ['CONDITION', item.conditionLabel ?? '-'] : ['ASSET PREFIX', item.assetPrefix ?? '-'],
    ['MAX / REQUEST', `${item.maxPerRequest} ${item.unitLabel}`],
    ['MAX DAYS', `${item.maxDays} วัน`],
    ['SOURCE', item.sourceLabel],
    ['ADDED', item.addedLabel],
  ]
  const footer = isPool
    ? `${item.code}  ·  ${item.lots?.length ?? item.quantity} LOTS  ·  POOL`
    : `${item.code}  ·  ${item.totalUnits} UNITS  ·  TRACKABLE`
  const countSize = isPool ? 'text-stat-lg' : 'text-stat-number font-semibold'
  const counts: Array<[number, string, string]> = [
    [item.totalUnits, 'ทั้งหมด', 'text-brand-primary'],
    [item.availableUnits, 'ว่าง', 'text-status-success-deep'],
    [item.reservedUnits, 'จองไว้', 'text-status-warning-deep'],
  ]
  // The trackable ticket (`1:5591`) also counts borrowed pieces.
  if (!isPool) counts.push([item.borrowedUnits, 'ถูกยืม', 'text-status-borrowed'])
  counts.push([item.damagedUnits, 'ชำรุด', 'text-status-danger-text'])
  if (item.repairUnits > 0) counts.push([item.repairUnits, 'ส่งซ่อม', 'text-status-warning'])

  return (
    <section aria-label="ข้อมูลอุปกรณ์" className="flex w-full flex-col drop-shadow-ticket">
      <div className="relative flex flex-col gap-2.5 overflow-hidden rounded-t-ticket bg-(image:--gradient-ticket) p-5">
        {item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt=""
            className="pointer-events-none absolute inset-0 size-full object-cover opacity-20"
          />
        ) : (
          // No photo: decorative box icon centred in the hero at the photo's 20 % opacity.
          <span
            data-testid="equipment-photo-placeholder"
            className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-20"
          >
            <Icon name="box" className="size-24 text-text-on-brand" />
          </span>
        )}
        <p className="relative text-micro font-bold tracking-[2px] text-text-on-brand">
          EQUIPMENT PASS
        </p>
        <div className="relative flex flex-col items-start gap-1">
          <h2 className="line-clamp-2 text-page-title leading-[37px] break-words text-text-on-brand max-[359px]:text-headline max-[359px]:leading-7">
            {item.name}
          </h2>
          <p className="text-caption leading-[15px] font-medium text-text-on-brand-soft">
            {item.code} · {isPool ? 'POOL · นับจำนวน' : 'TRACKABLE · ID รายชิ้น'}
          </p>
          {item.lendingEnabled === false ? (
            <Badge tone="neutral">● ปิดให้ยืม</Badge>
          ) : isAllDamaged(item) ? (
            <Badge tone="neutral">● ชำรุดทั้งหมด</Badge>
          ) : isOutOfStock(item) ? (
            <Badge tone="danger">● หมด</Badge>
          ) : (
            <Badge tone="success">
              {isPool ? '● พร้อมให้ยืม' : `● ว่าง ${item.availableUnits} จาก ${item.totalUnits}`}
            </Badge>
          )}
        </div>
      </div>

      <Perforation />

      <dl className="grid grid-cols-2 gap-x-3 gap-y-3.5 bg-white px-[18px] pt-1 pb-[18px]">
        {facts.map(([label, value]) => (
          <div key={label} className="flex min-w-0 flex-col gap-[3px]">
            <dt className="text-micro-xs leading-[11px] font-bold tracking-[0.72px] text-text-muted">
              {label}
            </dt>
            <dd className="truncate text-card-title leading-4 text-text-card-title">{value}</dd>
          </div>
        ))}
      </dl>

      <Perforation />

      <div className="flex flex-col gap-2 rounded-b-ticket bg-white px-4 pt-0.5 pb-4">
        <div className="flex h-16 items-center rounded-stat bg-surface-stat px-1 py-2.5">
          {counts.map(([value, label, color], index) => (
            <PoolCount
              key={label}
              value={value}
              label={label}
              className={`${countSize} ${color}`}
              divider={index > 0}
            />
          ))}
        </div>
        <p className="text-center text-micro tracking-[3px] whitespace-pre text-text-muted max-[359px]:tracking-[1px]">
          {footer}
        </p>
      </div>
    </section>
  )
}

export function Perforation() {
  return (
    <div aria-hidden="true" className="relative h-[26px] shrink-0 bg-white ticket-perforation">
      <span className="absolute inset-x-[22px] top-[11px] h-0.5 rounded-full dashes-x" />
    </div>
  )
}

type PoolCountProps = { value: number; label: string; className: string; divider?: boolean }

function PoolCount({ value, label, className, divider = false }: PoolCountProps) {
  return (
    <>
      {divider && <span aria-hidden="true" className="h-[30px] w-px shrink-0 bg-border-chip" />}
      <p className="flex min-w-0 flex-1 flex-col items-center">
        <span className={className}>{value}</span>
        <span className="text-micro-xs text-text-muted">{label}</span>
      </p>
    </>
  )
}
