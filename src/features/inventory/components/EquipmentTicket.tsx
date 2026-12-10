import Badge from '../../../components/ui/Badge'
import Icon from '../../../components/ui/Icon'
import type { EquipmentDetail } from '../types'

/**
 * "Equipment pass" ticket of the detail pages: trackable `1:5433`, pool `1:5253`.
 * Photo header → perforation → 2-column facts → perforation → footer (pool adds the stock counts).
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
    : `${item.code}  ·  TRACKABLE`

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
        <p className="relative text-micro font-bold tracking-[2px] text-text-on-brand">EQUIPMENT PASS</p>
        <div className="relative flex flex-col items-start gap-1">
          <h2 className="line-clamp-2 text-page-title leading-[37px] break-words text-text-on-brand">{item.name}</h2>
          <p className="text-caption leading-[15px] font-medium text-text-on-brand-soft">
            {item.code} · {isPool ? 'POOL · นับจำนวน' : 'TRACKABLE · ID รายชิ้น'}
          </p>
          {isPool &&
            (item.availableUnits > 0 ? (
              <Badge tone="success">● พร้อมให้ยืม</Badge>
            ) : (
              <Badge tone="danger">● หมด</Badge>
            ))}
        </div>
      </div>

      <Perforation />

      <dl className="grid grid-cols-2 gap-x-3 gap-y-3.5 bg-white px-[18px] pt-1 pb-[18px]">
        {facts.map(([label, value]) => (
          <div key={label} className="flex min-w-0 flex-col gap-[3px]">
            <dt className="text-micro-xs leading-[11px] font-bold tracking-[0.72px] text-text-muted">{label}</dt>
            <dd className="truncate text-card-title leading-4 text-text-card-title">{value}</dd>
          </div>
        ))}
      </dl>

      <Perforation />

      <div className="flex flex-col gap-2 rounded-b-ticket bg-white px-4 pt-0.5 pb-4">
        {isPool && (
          <div className="flex h-16 items-center rounded-stat bg-surface-stat px-1 py-2.5">
            <PoolCount value={item.totalUnits} label="ทั้งหมด" className="text-brand-primary" />
            <PoolCount value={item.availableUnits} label="ว่าง" className="text-status-success-deep" divider />
            <PoolCount value={item.reservedUnits} label="จองไว้" className="text-status-warning-deep" divider />
            <PoolCount value={item.damagedUnits} label="ชำรุด" className="text-status-danger-text" divider />
          </div>
        )}
        <p className="text-center text-micro tracking-[3px] whitespace-pre text-text-muted">{footer}</p>
      </div>
    </section>
  )
}

function Perforation() {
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
        <span className={`text-stat-lg ${className}`}>{value}</span>
        <span className="text-micro-xs text-text-muted">{label}</span>
      </p>
    </>
  )
}
