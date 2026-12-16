import { useSearchParams } from 'react-router-dom'
import { EmptyState, ErrorState, LoadingState } from '../../../components/common/States'
import Icon from '../../../components/ui/Icon'
import SearchBar from '../../../components/ui/SearchBar'
import SegmentedTabs from '../../../components/ui/SegmentedTabs'
import { useDebouncedSync } from '../../../hooks/useDebouncedSync'
import { filterHandovers, handoverListPath, parseHandoverTab, type HandoverTab } from '../handover'
import { useHandovers } from '../handoverApi'
import { MOCK_TODAY_LABEL } from '../handoverMocks'
import { HandoverCard, HandoverHistoryList } from './HandoverCards'

const TABS: Array<{ value: HandoverTab; label: string; empty: string }> = [
  { value: 'waiting', label: 'รอส่งมอบ', empty: 'ไม่มีรายการรอส่งมอบ' },
  { value: 'no-show', label: 'ไม่มารับ', empty: 'ไม่มีรายการที่ไม่มารับ' },
  { value: 'history', label: 'ประวัติ', empty: 'ยังไม่มีประวัติการส่งมอบ' },
]

/** Handover list: รอส่งมอบ `1:949`, ไม่มารับ `1:1206`, ประวัติ `1:1087`. Tab and search live in the URL. */
export default function HandoverListView() {
  const [params, setParams] = useSearchParams()
  const tab = parseHandoverTab(params.get('tab'))
  const [search, setSearch] = useDebouncedSync(params.get('q') ?? '', (value) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        if (value) next.set('q', value)
        else next.delete('q')
        return next
      },
      { replace: true },
    ),
  )
  const query = useHandovers()
  const visible = query.data ? filterHandovers(query.data, tab, search) : []
  const noShowCount = query.data ? filterHandovers(query.data, 'no-show', '').length : 0

  return (
    <div className="mx-auto w-full max-w-[390px]">
      <header className="px-[34px] pt-[calc(env(safe-area-inset-top)+40px)]">
        <h1 className="text-page-title leading-[37px] text-text-primary">รอส่งมอบ</h1>
        <p className="mt-1.5 text-[15px] font-semibold text-text-muted">อนุมัติแล้ว รอให้ผู้ยืมมารับของ</p>
      </header>
      <main className="flex w-full flex-col gap-[17px] px-[27px] pt-[17px] pb-6">
        {tab === 'no-show' && noShowCount > 0 && (
          <p className="flex min-h-[25px] w-full items-center gap-[7px] rounded-[7px] bg-noshow-banner px-2 text-micro font-medium text-noshow-banner-text">
            <Icon name="circleAlert" className="size-2.5" />
            <span className="min-w-0 flex-1">ผู้ยืมยังไม่มารับอุปกรณ์ตามกำหนด</span>
            <span className="shrink-0">{noShowCount} รายการ</span>
          </p>
        )}
        <SegmentedTabs
          label="สถานะการส่งมอบ"
          value={tab}
          tabs={TABS.map(({ value, label }) => ({ value, label, to: handoverListPath(value) }))}
        />
        <SearchBar value={search} onChange={setSearch} label="ค้นหารายการส่งมอบ" />

        {tab !== 'no-show' && query.data && (
          <div className="flex items-center gap-[11px] pl-[7px]">
            <span className="flex size-[43px] shrink-0 items-center justify-center rounded-full bg-date-badge">
              <Icon name="calendarTime" className="h-[24px] w-[23px] text-brand-indigo" />
            </span>
            <div className="flex flex-col gap-1">
              <p className="text-caption text-brand-indigo">{MOCK_TODAY_LABEL}</p>
              <p className="text-caption font-medium text-date-count">
                แสดงทั้งหมด <strong className="font-bold">{visible.length}</strong> รายการ
              </p>
            </div>
          </div>
        )}

        <div className={tab === 'no-show' ? 'mt-5 flex flex-col gap-[17px]' : 'mt-1.5 flex flex-col gap-4'}>
          {query.isPending ? (
            <LoadingState count={3} itemClassName="h-[115px] w-full" className="gap-4" />
          ) : query.isError ? (
            <ErrorState onRetry={() => query.refetch()} />
          ) : visible.length === 0 ? (
            search.trim() ? (
              <EmptyState message="ไม่พบรายการที่ค้นหา" action={{ label: 'ล้างการค้นหา', onClick: () => setSearch('') }} />
            ) : (
              <EmptyState message={TABS.find((entry) => entry.value === tab)!.empty} />
            )
          ) : tab === 'history' ? (
            <HandoverHistoryList handovers={visible} />
          ) : (
            visible.map((handover) => <HandoverCard key={handover.id} handover={handover} />)
          )}
        </div>
      </main>
    </div>
  )
}
