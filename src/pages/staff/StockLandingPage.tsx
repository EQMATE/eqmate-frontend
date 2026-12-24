import { useState, type ReactNode } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import AlertBanner from '../../components/common/AlertBanner'
import ModeToggle from '../../components/common/ModeToggle'
import StaffHeader from '../../components/common/StaffHeader'
import { StatCard } from '../../components/common/StatCard'
import { EmptyState, ErrorState, LoadingState } from '../../components/common/States'
import Button from '../../components/ui/Button'
import Chip from '../../components/ui/Chip'
import SearchBar from '../../components/ui/SearchBar'
import { icons } from '../../assets/staff-icons'
import { useDebouncedSync } from '../../hooks/useDebouncedSync'
import { useCurrentStaff } from '../../features/auth/api'
import { useEquipmentList, useInventorySummary } from '../../features/inventory/api'
import EquipmentCard from '../../features/inventory/components/EquipmentCard'
import StockFilterSheet from '../../features/inventory/components/StockFilterSheet'
import {
  applyStockFilters,
  CATEGORY_OPTIONS,
  ALL_STATUS_OPTIONS,
  hasSheetFilters,
  parseStockFilters,
  RESERVED_OR_BORROWED,
  SORT_OPTIONS,
  toStockSearchParams,
  TYPE_OPTIONS,
  type StockFilters,
} from '../../features/inventory/filters'
import { statusTone } from '../../features/inventory/utils'

/**
 * Stock home (`1:2115` + `1:2175`). When filter-sheet options or a stat-card quick filter are
 * applied the page switches to the filtered-list view (`1:5149`). All filter state lives in the
 * URL search params.
 *
 * History: entering the filtered view from the stock home pushes one entry marked
 * `{ fromStockHome: true }`; every later change replaces it (keeping the mark). Leaving the
 * filtered view (ล้างตัวกรอง) goes back to that home entry, so browser Back then leaves the stock
 * page. Without the mark (deep link / reload into a filtered URL) the params are cleared in place.
 */
export default function StockLandingPage() {
  const [params, setParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()
  const filters = parseStockFilters(params)
  const filtered = hasSheetFilters(filters)
  const fromStockHome = (location.state as StockLocationState | null)?.fromStockHome === true
  const [sheetOpen, setSheetOpen] = useState(false)

  // The input keeps its own draft; the URL `q` follows after a short debounce (QA M2).
  const [query, setQuery] = useDebouncedSync(filters.q, (q) =>
    setParams((current) => toStockSearchParams({ ...parseStockFilters(current), q }), {
      replace: true,
      state: location.state,
    }),
  )

  const updateFilters = (next: StockFilters) => {
    if (!filtered && hasSheetFilters(next)) {
      setParams(toStockSearchParams(next), {
        state: { fromStockHome: true } satisfies StockLocationState,
      })
    } else if (filtered && !hasSheetFilters(next) && fromStockHome) {
      clearFilters()
    } else {
      setParams(toStockSearchParams(next), { replace: true, state: location.state })
    }
  }

  const clearFilters = () => {
    if (fromStockHome) navigate(-1)
    else setParams(new URLSearchParams(), { replace: true })
  }

  const search = (
    <SearchBar
      value={query}
      onChange={setQuery}
      onFilterClick={() => setSheetOpen(true)}
      className="max-w-[319px]"
    />
  )

  return (
    <>
      {filtered ? (
        <FilteredHeader filters={filters} search={search} onClear={clearFilters} />
      ) : (
        <StockOverview
          search={search}
          status={filters.status}
          onStatusChange={(status) => updateFilters({ ...filters, q: query, status })}
        />
      )}

      <section
        aria-label="รายการอุปกรณ์"
        className="page-box flex flex-col items-center pt-[17px] pb-6"
      >
        <EquipmentList filters={filters} onClear={clearFilters} />
      </section>

      <StockFilterSheet
        open={sheetOpen}
        value={{ ...filters, q: query }}
        onClose={() => setSheetOpen(false)}
        onApply={(next) => {
          updateFilters(next)
          setSheetOpen(false)
        }}
      />
    </>
  )
}

/** `location.state` of a filtered-view entry pushed from the stock home. */
type StockLocationState = { fromStockHome?: boolean }

type StockOverviewProps = {
  search: ReactNode
  status: StockFilters['status']
  onStatusChange: (status: StockFilters['status']) => void
}

function StockOverview({ search, status, onStatusChange }: StockOverviewProps) {
  const { data: staff } = useCurrentStaff()
  const summary = useInventorySummary()

  return (
    <>
      <StaffHeader
        subtitle="ยินดีต้องรับเข้าสู่หน้าคลังอุปกรณ์"
        user={staff && { name: staff.name, role: staff.roleLabel, club: staff.clubName }}
        hasUnreadNotifications={staff?.hasUnreadNotifications}
      />
      <div className="page-box flex flex-col items-center gap-[17px]">
        <h1 className="sr-only">คลังอุปกรณ์</h1>
        <ModeToggle mode="stock" />

        {summary.isPending ? (
          <LoadingState count={1} itemClassName="h-[115px] w-full" className="w-full" />
        ) : summary.isError ? (
          <ErrorState onRetry={() => summary.refetch()} />
        ) : (
          <>
            <section
              aria-label="สรุปคลัง"
              className="-mx-page -my-5 flex w-[calc(100%+2*var(--spacing-page))] snap-x snap-mandatory scroll-px-page gap-2.5 overflow-x-auto px-page py-5 scrollbar-none"
            >
              <StatCard
                value={summary.data.total}
                label="ทั้งหมด"
                icon="andrsrxnBox"
                iconClass="h-[27.7px] w-[25.5px]"
                tone="brand"
                selected={status === null}
                onClick={() => onStatusChange(null)}
              />
              <StatCard
                value={summary.data.available}
                label="พร้อมใช้"
                icon="shareExport"
                tone="success"
                selected={status === 'available'}
                onClick={() => onStatusChange('available')}
              />
              <StatCard
                value={summary.data.reservedOrBorrowed}
                label={RESERVED_OR_BORROWED.label}
                icon="unavailable"
                tone="warning"
                selected={status === RESERVED_OR_BORROWED.value}
                onClick={() => onStatusChange(RESERVED_OR_BORROWED.value)}
              />
              <StatCard
                value={summary.data.damaged}
                label="ชำรุด"
                icon="warning"
                tone="danger"
                selected={status === 'damaged'}
                onClick={() => onStatusChange('damaged')}
              />
            </section>
            {summary.data.outOfStockCount > 0 && (
              <AlertBanner
                tone="danger"
                icon="warningCircle"
                title={`หมด ${summary.data.outOfStockCount} รายการ`}
                subtitle={`มีอุปกรณ์ ${summary.data.outOfStockCount} รายการหมด Stock`}
              />
            )}
          </>
        )}

        <div className="flex w-full max-w-content-w gap-2.5">
          <Button
            to="/staff/stock/new"
            size="sm"
            className="flex-1"
            icon={<img src={icons.plus} alt="" width={11} height={11} />}
          >
            เพิ่มอุปกรณ์
          </Button>
          <Button to="/staff/stock/receive" size="sm" variant="outline" className="flex-1">
            รับของเพิ่ม
          </Button>
        </div>
        {search}
      </div>
    </>
  )
}

type FilteredHeaderProps = {
  filters: StockFilters
  search: ReactNode
  onClear: () => void
}

function FilteredHeader({ filters, search, onClear }: FilteredHeaderProps) {
  const label = <T extends string>(options: Array<{ value: T; label: string }>, value: T | null) =>
    options.find((option) => option.value === value)?.label

  return (
    <header className="page-box flex flex-col items-center pt-[calc(env(safe-area-inset-top)+42px)] pb-[14px]">
      <h1 className="w-full text-page-title leading-[37px] text-text-primary">รายการอุปกรณ์</h1>
      <div className="mt-[17px] flex w-full justify-center">{search}</div>
      <div className="mt-[17px] flex w-full max-w-[321px] items-center gap-1.5">
        <ul aria-label="ตัวกรองที่ใช้อยู่" className="flex min-w-0 flex-1 flex-wrap gap-1.5">
          {filters.status && (
            <li>
              <Chip
                selected
                tone={statusTone(filters.status)}
                label={label(ALL_STATUS_OPTIONS, filters.status) ?? ''}
              />
            </li>
          )}
          {filters.type !== 'all' && (
            <li>
              <Chip selected label={label(TYPE_OPTIONS, filters.type) ?? ''} />
            </li>
          )}
          {filters.category && (
            <li>
              <Chip selected label={label(CATEGORY_OPTIONS, filters.category) ?? ''} />
            </li>
          )}
          {filters.sort && (
            <li>
              <Chip selected label={label(SORT_OPTIONS, filters.sort) ?? ''} />
            </li>
          )}
        </ul>
        <button
          type="button"
          onClick={onClear}
          aria-label="ล้างตัวกรอง"
          className="hit-area shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-brand-primary"
        >
          <img src={icons.clear} alt="" width={25} height={25} />
        </button>
      </div>
    </header>
  )
}

function EquipmentList({ filters, onClear }: { filters: StockFilters; onClear: () => void }) {
  const equipment = useEquipmentList()

  if (equipment.isPending) {
    return <LoadingState count={3} className="w-full max-w-content-w" />
  }
  if (equipment.isError) {
    return <ErrorState onRetry={() => equipment.refetch()} className="max-w-content-w" />
  }

  const items = applyStockFilters(equipment.data, filters)
  if (items.length === 0) {
    return (
      <EmptyState
        message="ไม่พบอุปกรณ์ที่ตรงกับการค้นหา"
        action={{ label: 'ล้างตัวกรอง', onClick: onClear }}
        className="max-w-content-w"
      />
    )
  }

  return (
    <ul className="flex w-full flex-col items-center gap-[17px]">
      {items.map((item) => (
        <li key={item.id} className="flex w-full justify-center">
          <EquipmentCard item={item} />
        </li>
      ))}
    </ul>
  )
}
