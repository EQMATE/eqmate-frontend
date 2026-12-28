import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { EmptyState, ErrorState, LoadingState } from '../../../components/common/States'
import PageTitle from '../../../components/common/PageTitle'
import DateStrip from '../../../components/ui/DateStrip'
import QuickChips from '../../../components/ui/QuickChips'
import SearchBar from '../../../components/ui/SearchBar'
import SegmentedTabs from '../../../components/ui/SegmentedTabs'
import { useDebouncedSync } from '../../../hooks/useDebouncedSync'
import { MOCK_TODAY } from '../../../services/mockToday'
import { formatThaiDate } from '../../../utils/date'
import { filterHandovers, handoverListPath, parseHandoverTab, type HandoverTab } from '../handover'
import { useHandovers } from '../handoverApi'
import {
  groupHandoverHistory,
  handoverHistoryStatus,
  HISTORY_CHIPS,
  parseHistoryStatus,
  parseStripDate,
  pickupStripDays,
} from '../handoverHistory'
import { HandoverCard, HandoverHistoryList } from './HandoverCards'

const TABS: Array<{ value: HandoverTab; label: string; empty: string }> = [
  { value: 'waiting', label: 'รอส่งมอบ', empty: 'ไม่มีรายการรอส่งมอบ' },
  { value: 'no-show', label: 'ไม่มารับ', empty: 'ไม่มีรายการที่ไม่มารับ' },
  { value: 'history', label: 'ประวัติ', empty: 'ยังไม่มีประวัติการส่งมอบ' },
]

/**
 * Handover list: รอส่งมอบ `1:949` (date strip, R3-1), ไม่มารับ `1:1206` (no banner, R3-2), ประวัติ `1:1087`
 * (status chips + date groups, R3-3). Tab, search (`q`), day (`date`, รอส่งมอบ) and status (`status`,
 * ประวัติ) live in the URL; an unknown day or status reads as ทั้งหมด.
 */
export default function HandoverListView() {
  const [params, setParams] = useSearchParams()
  const tab = parseHandoverTab(params.get('tab'))
  // Functional updates, so a pending debounced search is never overwritten.
  const setParam = (key: string, value: string | null) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        if (value) next.set(key, value)
        else next.delete(key)
        return next
      },
      { replace: true },
    )
  const [search, setSearch] = useDebouncedSync(params.get('q') ?? '', (value) =>
    setParam('q', value),
  )
  const day = tab === 'waiting' ? parseStripDate(params.get('date'), MOCK_TODAY) : null
  const status = tab === 'history' ? parseHistoryStatus(params.get('status')) : null
  const stripDays = useMemo(() => pickupStripDays(MOCK_TODAY), [])

  const query = useHandovers()
  const inTab = query.data ? filterHandovers(query.data, tab, search) : []
  const visible = inTab.filter(
    (handover) =>
      (!day || handover.borrowDate === day) &&
      (!status || handoverHistoryStatus(handover) === status),
  )
  const markers = new Set(tab === 'waiting' ? inTab.map((handover) => handover.borrowDate) : [])
  const statusLabel = HISTORY_CHIPS.find((chip) => chip.value === status)?.label

  return (
    <div>
      <PageTitle title="รอส่งมอบ" subtitle="อนุมัติแล้ว รอให้ผู้ยืมมารับของ" />
      <main className="page-box flex flex-col gap-4 pt-4 pb-6">
        <SegmentedTabs
          label="สถานะการส่งมอบ"
          value={tab}
          tabs={TABS.map(({ value, label }) => ({ value, label, to: handoverListPath(value) }))}
        />
        <SearchBar value={search} onChange={setSearch} label="ค้นหารายการส่งมอบ" />

        {tab === 'waiting' && (
          <DateStrip
            days={stripDays}
            selected={day}
            onSelect={(next) => setParam('date', next)}
            markers={markers}
            markerLabel="มีรายการรับของ"
            allLabel="ทั้งหมด"
            label="เลือกวันรับของ"
          />
        )}
        {tab === 'history' && (
          <QuickChips
            chips={HISTORY_CHIPS}
            value={status ?? 'all'}
            onSelect={(next) => setParam('status', next === 'all' ? null : next)}
            label="สถานะ"
            scroll
          />
        )}

        {query.data && (
          <div className="flex flex-col gap-1">
            {day && (
              <p className="text-caption text-brand-indigo">
                {formatThaiDate(day)}
                {day === MOCK_TODAY && ' (วันนี้)'}
              </p>
            )}
            <p role="status" className="text-caption font-medium text-date-count">
              แสดงทั้งหมด <strong className="font-bold">{visible.length}</strong> รายการ
            </p>
          </div>
        )}

        <div className="flex flex-col gap-4">
          {query.isPending ? (
            <LoadingState count={3} itemClassName="h-[115px] w-full" className="gap-4" />
          ) : query.isError ? (
            <ErrorState onRetry={() => query.refetch()} />
          ) : visible.length === 0 ? (
            search.trim() ? (
              <EmptyState
                message="ไม่พบรายการที่ค้นหา"
                action={{ label: 'ล้างการค้นหา', onClick: () => setSearch('') }}
              />
            ) : day ? (
              // PROPOSAL (new UI text).
              <EmptyState message={`ไม่มีรายการรับของในวันที่ ${formatThaiDate(day)}`} />
            ) : statusLabel ? (
              // PROPOSAL (new UI text).
              <EmptyState message={`ไม่มีประวัติที่มีสถานะ${statusLabel}`} />
            ) : (
              <EmptyState message={TABS.find((entry) => entry.value === tab)!.empty} />
            )
          ) : tab === 'history' ? (
            <HandoverHistoryList groups={groupHandoverHistory(visible, MOCK_TODAY)} />
          ) : (
            visible.map((handover) => <HandoverCard key={handover.id} handover={handover} />)
          )}
        </div>
      </main>
    </div>
  )
}
