import { useId, useState, type ReactNode } from 'react'
import BottomSheet from '../../../components/ui/BottomSheet'
import Button from '../../../components/ui/Button'
import Chip from '../../../components/ui/Chip'
import {
  CATEGORY_OPTIONS,
  DEFAULT_STOCK_FILTERS,
  isStatusChipSelected,
  SORT_OPTIONS,
  STATUS_OPTIONS,
  TYPE_OPTIONS,
  type StockFilters,
} from '../filters'
import { statusTone } from '../utils'

type StockFilterSheetProps = {
  open: boolean
  value: StockFilters
  onClose: () => void
  onApply: (filters: StockFilters) => void
}

export default function StockFilterSheet({ open, value, onClose, onApply }: StockFilterSheetProps) {
  const titleId = useId()
  return (
    <BottomSheet open={open} onClose={onClose} labelledBy={titleId}>
      <FilterForm titleId={titleId} initial={value} onCancel={onClose} onApply={onApply} />
    </BottomSheet>
  )
}

type FilterFormProps = {
  titleId: string
  initial: StockFilters
  onCancel: () => void
  onApply: (filters: StockFilters) => void
}

/** Mounted only while the sheet is open, so the draft restarts from the applied filters each time. */
function FilterForm({ titleId, initial, onCancel, onApply }: FilterFormProps) {
  const [draft, setDraft] = useState(initial)
  const toggle = <K extends 'status' | 'category' | 'sort'>(key: K, next: StockFilters[K]) =>
    setDraft((current) => ({ ...current, [key]: current[key] === next ? null : next }))

  return (
    <>
      <div className="flex w-full items-center justify-between">
        <h2 id={titleId} className="text-sheet-title leading-[29px] text-text-primary">
          ตัวกรองคลัง
        </h2>
        <button
          type="button"
          onClick={() => setDraft({ ...DEFAULT_STOCK_FILTERS, q: draft.q })}
          className="hit-area text-caption text-brand-primary focus-visible:outline-2 focus-visible:outline-brand-primary"
        >
          ล้างค่า
        </button>
      </div>

      <FilterGroup label="สถานะความพร้อม">
        {STATUS_OPTIONS.map((option) => (
          <Chip
            key={option.value}
            label={option.label}
            tone={statusTone(option.value)}
            selected={isStatusChipSelected(draft.status, option.value)}
            onClick={() => toggle('status', option.value)}
          />
        ))}
      </FilterGroup>

      <FilterGroup label="ประเภทการติดตาม">
        {TYPE_OPTIONS.map((option) => (
          <Chip
            key={option.value}
            label={option.label}
            selected={draft.type === option.value}
            onClick={() => setDraft((current) => ({ ...current, type: option.value }))}
          />
        ))}
      </FilterGroup>

      <FilterGroup label="หมวดหมู่">
        {CATEGORY_OPTIONS.map((option) => (
          <Chip
            key={option.value}
            label={option.label}
            selected={draft.category === option.value}
            onClick={() => toggle('category', option.value)}
          />
        ))}
      </FilterGroup>

      <FilterGroup label="เรียงตาม">
        {SORT_OPTIONS.map((option) => (
          <Chip
            key={option.value}
            label={option.label}
            selected={draft.sort === option.value}
            onClick={() => toggle('sort', option.value)}
          />
        ))}
      </FilterGroup>

      <div className="flex w-full gap-2.5">
        <Button variant="outline" className="flex-1" onClick={onCancel}>
          ยกเลิก
        </Button>
        <Button className="flex-1" onClick={() => onApply(draft)}>
          แสดง
        </Button>
      </div>
    </>
  )
}

function FilterGroup({ label, children }: { label: string; children: ReactNode }) {
  const id = useId()
  return (
    <>
      <p id={id} className="w-full text-caption leading-[15px] font-bold text-text-label">
        {label}
      </p>
      <div role="group" aria-labelledby={id} className="flex w-full flex-wrap gap-1.5">
        {children}
      </div>
    </>
  )
}
