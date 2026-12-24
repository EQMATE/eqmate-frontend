import { useNavigate, useSearchParams } from 'react-router-dom'
import type { IconName } from '../../../assets/staff-icons'
import BackHeader from '../../../components/common/BackHeader'
import { EmptyState, ErrorState, LoadingState } from '../../../components/common/States'
import Badge, { type BadgeTone } from '../../../components/ui/Badge'
import Chip from '../../../components/ui/Chip'
import { cardClass } from '../../../components/ui/card'
import Icon from '../../../components/ui/Icon'
import { cn } from '../../../utils/cn'
import { useMovementHistory } from '../api'
import {
  filterMovements,
  formatDelta,
  formatThaiDate,
  groupByDate,
  MOVEMENT_FILTERS,
  parseMovementFilter,
  type MovementFilter,
} from '../movements'
import type { EquipmentDetail, Movement } from '../types'
import { equipmentDetailPath } from '../utils'

const STOCK_HOME = '/staff/stock'

type RowStyle = { icon: IconName; iconClass?: string; tone: BadgeTone; tile: string; text: string }

const brand = { tone: 'brand', tile: 'bg-brand-tint', text: 'text-brand-primary' } as const
const success = {
  tone: 'success',
  tile: 'bg-status-success-tint',
  text: 'text-status-success-deep',
} as const
const warning = {
  tone: 'warning',
  tile: 'bg-status-warning-tint',
  text: 'text-status-warning-deep',
} as const
const danger = {
  tone: 'danger',
  tile: 'bg-status-danger-tint',
  text: 'text-status-danger-text',
} as const
const neutral = { tone: 'neutral', tile: 'bg-neutral-tint', text: 'text-text-muted' } as const

function rowStyle({ type, delta }: Movement): RowStyle {
  switch (type) {
    case 'purchase':
      return { ...brand, icon: 'plus' }
    case 'borrow':
      return { ...warning, icon: 'arrowRight', iconClass: '-rotate-90' }
    case 'return':
      return { ...success, icon: 'arrowRight', iconClass: 'rotate-90' }
    case 'damage':
      return { ...danger, icon: 'alert' }
    case 'repair':
      // Back from repair adds stock; sending out does not.
      return delta > 0 ? { ...success, icon: 'circleCheck' } : { ...warning, icon: 'clock' }
    case 'disposal':
      return { ...neutral, icon: 'trash' }
    case 'lost':
      return { ...neutral, icon: 'unavailable' }
    // Round E1 workflow rows (not in Figma `1:6057`): existing icons and tones.
    case 'reserve':
      return { ...warning, icon: 'clock' }
    case 'release':
      return { ...brand, icon: 'arrowRight', iconClass: 'rotate-90' }
    case 'used-up':
      return { ...neutral, icon: 'unavailable' }
  }
}

/** "ประวัติจำนวนและสภาพ" (`1:6057`); `?item=` limits it to one item, `?type=` is the chip. */
export default function MovementHistoryView() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const itemId = params.get('item')
  const filter = parseMovementFilter(params.get('type'))
  const history = useMovementHistory()
  const item = history.data?.items.find((entry) => entry.id === itemId)

  const selectFilter = (value: MovementFilter) => {
    const next = new URLSearchParams(params)
    if (value === 'all') next.delete('type')
    else next.set('type', value)
    setParams(next, { replace: true })
  }

  let subtitle: string | undefined
  if (history.data && !itemId) subtitle = `ทุกอุปกรณ์ · ${history.data.items.length} รายการ`
  else if (item) subtitle = `${item.name} · ${item.code} · ทั้งหมด ${item.totalUnits}`

  return (
    <>
      <BackHeader
        title="ประวัติจำนวนและสภาพ"
        fallback={item ? equipmentDetailPath(item) : STOCK_HOME}
        subtitle={subtitle}
      />
      <main className="page-box flex flex-col gap-3.5 pt-4 pb-6">
        <div
          role="group"
          aria-label="ประเภทรายการ"
          className="-mx-page -my-2 flex snap-x scroll-px-page gap-1.5 overflow-x-auto px-page py-2 scrollbar-none *:shrink-0 *:snap-start"
        >
          {MOVEMENT_FILTERS.map((option) => (
            <Chip
              key={option.value}
              label={option.label}
              selected={option.value === filter}
              onClick={() => selectFilter(option.value)}
            />
          ))}
        </div>

        {history.isPending ? (
          <LoadingState count={3} itemClassName="h-[66px] w-full" />
        ) : history.isError ? (
          <ErrorState onRetry={() => history.refetch()} />
        ) : itemId && !item ? (
          <EmptyState
            message="ไม่พบอุปกรณ์นี้ อาจถูกลบไปแล้ว"
            action={{ label: 'กลับไปหน้าคลัง', onClick: () => navigate(STOCK_HOME) }}
          />
        ) : (
          <MovementList
            rows={filterMovements(history.data.rows, filter, itemId)}
            // Item names are shown on the all-items view only.
            items={itemId ? undefined : history.data.items}
            onShowAll={filter === 'all' ? undefined : () => selectFilter('all')}
          />
        )}
      </main>
    </>
  )
}

type MovementListProps = { rows: Movement[]; items?: EquipmentDetail[]; onShowAll?: () => void }

function MovementList({ rows, items, onShowAll }: MovementListProps) {
  if (rows.length === 0) {
    return (
      <EmptyState
        message="ยังไม่มีประวัติรายการ"
        action={onShowAll && { label: 'ดูทั้งหมด', onClick: onShowAll }}
      />
    )
  }

  return groupByDate(rows).map((group) => (
    <section
      key={group.date}
      aria-label={formatThaiDate(group.date)}
      className="flex flex-col gap-3.5"
    >
      <h2 className="text-caption font-bold text-text-label">{formatThaiDate(group.date)}</h2>
      <ul className={cardClass('frosted', 'flex flex-col p-3')}>
        {group.rows.map((row) => {
          const style = rowStyle(row)
          return (
            <li
              key={row.id}
              className="flex items-center gap-2.5 not-first:mt-2.5 not-first:border-t not-first:border-border-chip not-first:pt-2.5"
            >
              <span
                className={cn(
                  'flex size-[34px] shrink-0 items-center justify-center rounded-sm',
                  style.tile,
                )}
              >
                <Icon name={style.icon} className={cn('size-4', style.text, style.iconClass)} />
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-px break-words">
                {items && <ItemLabel item={items.find((entry) => entry.id === row.itemId)} />}
                <p className="text-caption text-text-card-title">{row.title}</p>
                <p className="text-micro font-normal text-text-muted">{row.detail}</p>
                <p className="text-micro font-normal text-text-muted">
                  {row.actor} · {row.time}
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-[3px]">
                <span className={cn('text-stepper', style.text)}>
                  {formatDelta(row.delta, row.quantity)}
                </span>
                <Badge tone={style.tone}>{row.type}</Badge>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  ))
}

/** Item line of the all-items view: a long name truncates, the code stays visible. */
function ItemLabel({ item }: { item?: EquipmentDetail }) {
  return (
    <p className="flex text-micro text-brand-primary">
      <span className="truncate">{item ? item.name : 'อุปกรณ์ที่ถูกลบ'}</span>
      {item && <span className="shrink-0 whitespace-pre"> · {item.code}</span>}
    </p>
  )
}
