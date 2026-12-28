import { useId, useRef, useState, type ReactNode } from 'react'
import BottomSheet from '../../../components/ui/BottomSheet'
import Button from '../../../components/ui/Button'
import Chip from '../../../components/ui/Chip'
import Icon from '../../../components/ui/Icon'
import { cn } from '../../../utils/cn'
import { formatNumericDate } from '../../../utils/date'
import {
  dateRangeError,
  DEFAULT_REQUEST_FILTERS,
  defaultSort,
  SCOPE_OPTIONS,
  SORT_OPTIONS,
  STATUS_OPTIONS,
  type RequestFilters,
  type StatusOption,
} from '../requestFilters'
import type { RequestTab } from '../requestList'

type RequestFilterSheetProps = {
  open: boolean
  tab: RequestTab
  value: RequestFilters
  clubs: string[]
  onClose: () => void
  onApply: (filters: RequestFilters) => void
}

/** "ค้นหาและตัวกรอง" sheet (`1:2752`). Changes apply on แสดง; ยกเลิก / backdrop discard them. */
export default function RequestFilterSheet({
  open,
  onClose,
  ...formProps
}: RequestFilterSheetProps) {
  const titleId = useId()
  return (
    <BottomSheet open={open} onClose={onClose} labelledBy={titleId}>
      <FilterForm titleId={titleId} onCancel={onClose} {...formProps} />
    </BottomSheet>
  )
}

type FilterFormProps = Omit<RequestFilterSheetProps, 'open' | 'onClose'> & {
  titleId: string
  onCancel: () => void
}

/** Mounted only while the sheet is open, so the draft restarts from the applied filters each time. */
function FilterForm({ titleId, tab, value, clubs, onCancel, onApply }: FilterFormProps) {
  const [draft, setDraft] = useState(value)
  const [showError, setShowError] = useState(false)
  const searchId = useId()
  const clubId = useId()
  const statusOptions = STATUS_OPTIONS[tab]
  const sort = draft.sort ?? defaultSort(tab)
  const rangeError = dateRangeError(draft)
  const set = (patch: Partial<RequestFilters>) => setDraft((current) => ({ ...current, ...patch }))

  return (
    <form
      noValidate
      className="flex w-full flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        if (rangeError) {
          setShowError(true)
          return
        }
        onApply(draft)
      }}
    >
      <div className="flex w-full items-center justify-between">
        <h2 id={titleId} className="text-sheet-title text-text-primary">
          ค้นหาและตัวกรอง
        </h2>
        <button
          type="button"
          onClick={() => {
            setDraft(DEFAULT_REQUEST_FILTERS)
            setShowError(false)
          }}
          className="hit-area text-caption text-brand-primary focus-visible:outline-2 focus-visible:outline-brand-primary"
        >
          ล้างค่า
        </button>
      </div>

      <label
        htmlFor={searchId}
        className="relative flex h-[38px] w-full items-center gap-2 overflow-hidden rounded-[20px] border border-border-chip bg-surface-field pl-3.5 focus-within:outline-2 focus-within:outline-brand-primary"
      >
        <Icon name="search" className="size-4 shrink-0 text-brand-primary" />
        <span className="sr-only">ค้นหา</span>
        <span className="relative h-full min-w-0 flex-1">
          <input
            id={searchId}
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            value={draft.q}
            onChange={(event) => set({ q: event.target.value })}
            placeholder="ชื่อผู้ยืม, รหัสคำขอ, อุปกรณ์..."
            className="absolute top-0 left-0 bg-transparent font-normal text-text-card-title outline-none input-scale-75 placeholder:text-text-placeholder [&::-webkit-search-cancel-button]:hidden"
          />
        </span>
      </label>

      {statusOptions.length > 0 && (
        <StatusGroup options={statusOptions} value={draft.status} onChange={(status) => set({ status })} />
      )}

      <FilterGroup label="ประเภทคำขอ">
        {SCOPE_OPTIONS.map((option) => (
          <Chip
            key={option.value}
            label={option.label}
            selected={draft.scope === option.value}
            onClick={() => set({ scope: option.value })}
          />
        ))}
      </FilterGroup>

      <FilterGroup label="ช่วงวันที่ยืม" role="none">
        <div className="flex w-full gap-2.5">
          <DateBox
            label="ตั้งแต่วันที่"
            value={draft.from}
            example="10/3/2569"
            onChange={(from) => set({ from })}
            invalid={showError && Boolean(rangeError)}
          />
          <DateBox
            label="ถึงวันที่"
            value={draft.to}
            example="17/3/2569"
            onChange={(to) => set({ to })}
            invalid={showError && Boolean(rangeError)}
          />
        </div>
      </FilterGroup>
      {showError && rangeError && (
        <p role="alert" className="-mt-1 text-meta text-status-danger-text">
          {rangeError}
        </p>
      )}

      <label htmlFor={clubId} className="text-meta text-text-card-title">
        ชมรมผู้ยืม
      </label>
      <div className="relative h-[38px] w-full overflow-hidden rounded-sm border border-border-chip bg-white focus-within:outline-2 focus-within:outline-brand-primary">
        <select
          id={clubId}
          value={draft.club ?? ''}
          onChange={(event) => set({ club: event.target.value || null })}
          className="absolute top-0 left-0 appearance-none truncate bg-transparent pr-10 pl-4 font-medium text-text-card-title outline-none input-scale-75"
        >
          <option value="">ทุกชมรม</option>
          {clubs.map((club) => (
            <option key={club} value={club}>
              {club}
            </option>
          ))}
        </select>
        <Icon
          name="chevronDown"
          className="pointer-events-none absolute top-[11px] right-3 size-4 text-text-muted"
        />
      </div>

      <FilterGroup label="เรียงตาม">
        {SORT_OPTIONS[tab].map((option) => (
          <Chip
            key={option.value}
            label={option.label}
            selected={sort === option.value}
            onClick={() => set({ sort: option.value === defaultSort(tab) ? null : option.value })}
          />
        ))}
      </FilterGroup>

      <div className="flex w-full gap-2.5 pt-1">
        <Button variant="outline" className="flex-1" onClick={onCancel}>
          ยกเลิก
        </Button>
        <Button type="submit" className="flex-1">
          แสดง
        </Button>
      </div>
    </form>
  )
}

function FilterGroup({
  label,
  children,
  role = 'group',
}: {
  label: string
  children: ReactNode
  role?: 'group' | 'none'
}) {
  const id = useId()
  return (
    <>
      <p id={id} className="w-full text-caption font-bold text-text-label">
        {label}
      </p>
      <div
        role={role}
        aria-labelledby={role === 'group' ? id : undefined}
        className="flex w-full flex-wrap gap-2"
      >
        {children}
      </div>
    </>
  )
}

type StatusGroupProps = {
  options: StatusOption[]
  value: string | null
  onChange: (status: string | null) => void
}

/**
 * สถานะ: single choice with ทั้งหมด (no status) first (RL-R2). Options that carry a `group` are shown
 * as labelled rows under ทั้งหมด (ประวัติ: ไม่ได้ยืม / ยืมแล้ว, RL-R3); otherwise one row.
 */
function StatusGroup({ options, value, onChange }: StatusGroupProps) {
  const id = useId()
  const all = <Chip label="ทั้งหมด" selected={value === null} onClick={() => onChange(null)} />
  const chip = (option: StatusOption) => (
    <Chip key={option.value} label={option.label} selected={value === option.value} onClick={() => onChange(option.value)} />
  )
  const rows = [...new Set(options.map((option) => option.group))]
  const grouped = rows.some(Boolean)

  return (
    <>
      <p id={id} className="w-full text-caption font-bold text-text-label">
        สถานะ
      </p>
      <div role="group" aria-labelledby={id} className={cn('flex w-full', grouped ? 'flex-col gap-3' : 'flex-wrap gap-2')}>
        {grouped ? (
          <>
            <div className="flex flex-wrap gap-2">{all}</div>
            {rows.map((row) => (
              <StatusRow key={row} label={row ?? ''}>
                {options.filter((option) => option.group === row).map(chip)}
              </StatusRow>
            ))}
          </>
        ) : (
          <>
            {all}
            {options.map(chip)}
          </>
        )}
      </div>
    </>
  )
}

function StatusRow({ label, children }: { label: string; children: ReactNode }) {
  const id = useId()
  return (
    <div role="group" aria-labelledby={id} className="flex flex-col gap-2">
      <p id={id} className="text-meta text-text-label">
        {label}
      </p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  )
}

type DateBoxProps = {
  label: string
  value: string | null
  /** Example text shown while empty (no default filter, D non-blocking decision). */
  example: string
  invalid: boolean
  onChange: (value: string | null) => void
}

/** Date box showing the Buddhist-year date, with the native picker laid over it (`1:2783`). */
function DateBox({ label, value, example, invalid, onChange }: DateBoxProps) {
  const input = useRef<HTMLInputElement>(null)
  return (
    <div
      className={cn(
        'relative h-[38px] min-w-0 flex-1 rounded-sm border focus-within:outline-2 focus-within:outline-brand-primary',
        invalid ? 'border-status-danger-text' : 'border-border-chip',
      )}
    >
      <span
        aria-hidden="true"
        className="flex h-full items-center justify-between gap-2 px-3 text-caption font-medium"
      >
        <span className={cn('truncate', value ? 'text-text-card-title' : 'text-text-placeholder')}>
          {value ? formatNumericDate(value) : `เช่น ${example}`}
        </span>
        <Icon name="calendarField" className="size-3.5 shrink-0 text-text-muted" />
      </span>
      <input
        ref={input}
        type="date"
        aria-label={label}
        aria-invalid={invalid || undefined}
        value={value ?? ''}
        onChange={(event) => onChange(event.target.value || null)}
        onClick={() => {
          // Desktop browsers open the picker only from their own icon, which is invisible here.
          try {
            input.current?.showPicker?.()
          } catch {
            // Not allowed in this context: the field stays typeable.
          }
        }}
        className="absolute inset-0 size-full appearance-none text-[16px] opacity-0"
      />
    </div>
  )
}
