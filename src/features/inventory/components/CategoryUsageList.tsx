import { useId, useState } from 'react'
import { cn } from '../../../utils/cn'
import { categoryLabel, topRows, type CategoryTone, type CategoryUsage } from '../statistics'

const toneClass: Record<CategoryTone, { text: string; bar: string }> = {
  brand: { text: 'text-brand-primary', bar: 'bg-brand-primary' },
  warning: { text: 'text-status-warning-deep', bar: 'bg-status-warning-deep' },
  success: { text: 'text-status-success', bar: 'bg-status-success' },
  soft: { text: 'text-brand-primary-light', bar: 'bg-brand-primary-light' },
}

type Props = {
  rows: CategoryUsage[]
  className?: string
}

/**
 * "อัตราการใช้งานตามหมวดหมู่" (R3-10, R3-AC15): highest usage first, the Top 5, and an Expand/Collapse
 * toggle only when the data has more than 5 rows. Any row count works; nothing is fixed to a total.
 */
export default function CategoryUsageList({ rows, className }: Props) {
  const [expanded, setExpanded] = useState(false)
  const listId = useId()
  const { sorted, visible, hiddenCount } = topRows(rows)
  const shown = expanded ? sorted : visible

  return (
    <div className={cn('flex flex-col gap-2.5 p-3.5', className)}>
      <ul id={listId} className="flex flex-col gap-2.5">
        {shown.map((row) => (
          <li key={row.category} className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2 text-meta leading-[normal]">
              <span className="min-w-0 font-medium text-text-card-title">{categoryLabel(row.category)}</span>
              <span className={cn('shrink-0 font-bold', toneClass[row.tone].text)}>{row.value}%</span>
            </div>
            <div
              role="progressbar"
              aria-label={categoryLabel(row.category)}
              aria-valuenow={row.value}
              aria-valuemin={0}
              aria-valuemax={100}
              className="flex items-center overflow-clip rounded-[5px] bg-track-soft"
            >
              <div className={cn('h-2 rounded-[5px]', toneClass[row.tone].bar)} style={{ width: `${row.value}%` }} />
            </div>
          </li>
        ))}
      </ul>
      {hiddenCount > 0 && (
        // PROPOSAL (new UI text, needs user approval): "ดูเพิ่มอีก N หมวดหมู่" / "ย่อ".
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={listId}
          onClick={() => setExpanded((open) => !open)}
          className="-mb-1.5 min-h-11 self-center rounded-pill px-4 text-caption text-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
        >
          {expanded ? 'ย่อ' : `ดูเพิ่มอีก ${hiddenCount} หมวดหมู่`}
        </button>
      )}
    </div>
  )
}
