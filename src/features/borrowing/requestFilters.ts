import { daysPastDue, type RequestListItem, type RequestTab } from './requestList'

export const REQUEST_LIST = '/staff/requests'

export const REQUEST_TABS: Array<{ value: RequestTab; label: string; empty: string }> = [
  { value: 'pending', label: 'รออนุมัติ', empty: 'ไม่มีคำขอรออนุมัติ' },
  { value: 'loans', label: 'กำลังยืม', empty: 'ไม่มีรายการที่กำลังยืม' },
  { value: 'history', label: 'ประวัติ', empty: 'ยังไม่มีประวัติคำขอ' },
]

export function parseRequestTab(value: string | null): RequestTab {
  return value === 'loans' || value === 'history' ? value : 'pending'
}

export type RequestScope = 'all' | 'in-club' | 'cross-club'

/**
 * Request list filters, all in the URL (implementation-plan §3.3). `urgent` has no control in the
 * sheet (Figma `1:2618`): it is set only by the ด่วน chip and cleared by ล้างค่า / another chip.
 */
export type RequestFilters = {
  q: string
  scope: RequestScope
  urgent: boolean
  /** ISO dates, inclusive range on the borrow date. */
  from: string | null
  to: string | null
  club: string | null
  /** Tab-specific status; `null` = ทั้งหมด (loans: overdue / due-today; history: see STATUS_OPTIONS). */
  status: string | null
  /** Tab-specific sort; `null` = the tab default. */
  sort: string | null
}

export const DEFAULT_REQUEST_FILTERS: RequestFilters = {
  q: '',
  scope: 'all',
  urgent: false,
  from: null,
  to: null,
  club: null,
  status: null,
  sort: null,
}

/** `group` labels a row of the sheet's สถานะ group (ประวัติ only, RL-R3). */
export type StatusOption = { value: string; label: string; group?: string }
type Option = StatusOption

export const SCOPE_OPTIONS: Array<{ value: RequestScope; label: string }> = [
  { value: 'all', label: 'ทั้งหมด' },
  { value: 'in-club', label: 'ในชมรม' },
  { value: 'cross-club', label: 'Cross-club' },
  // "Guest" (Figma) is hidden until a guest model exists (D-Q4).
]

/**
 * Status group per tab; pending has one status only, so the group is hidden there. The sheet puts a
 * ทั้งหมด chip (status `null`) first (RL-R2). Each history chip matches its card badge (RL-R4).
 */
export const STATUS_OPTIONS: Record<RequestTab, Option[]> = {
  pending: [],
  loans: [
    { value: 'overdue', label: 'เลยกำหนด' },
    { value: 'due-today', label: 'ครบกำหนดวันนี้' },
  ],
  history: [
    { value: 'rejected', label: 'ปฏิเสธ', group: 'ไม่ได้ยืม' },
    { value: 'cancelled', label: 'ยกเลิก', group: 'ไม่ได้ยืม' },
    { value: 'no-show', label: 'ไม่มารับ', group: 'ไม่ได้ยืม' },
    { value: 'returned', label: 'คืนแล้ว', group: 'ยืมแล้ว' },
    { value: 'returned-late', label: 'เกินกำหนด', group: 'ยืมแล้ว' },
    { value: 'completed', label: 'เสร็จสิ้น', group: 'ยืมแล้ว' },
  ],
}

/** Sort chips per tab; the first is the default (D non-blocking decision). */
export const SORT_OPTIONS: Record<RequestTab, Option[]> = {
  pending: [
    { value: 'borrow-date', label: 'ใกล้วันยืมก่อน' },
    { value: 'submitted', label: 'ยื่นล่าสุด' },
    { value: 'urgent', label: 'ด่วนก่อน' },
    { value: 'quantity', label: 'จำนวนมากสุด' },
  ],
  loans: [
    { value: 'due-date', label: 'ใกล้ครบกำหนดก่อน' },
    { value: 'quantity', label: 'จำนวนมากสุด' },
  ],
  history: [
    { value: 'newest', label: 'ล่าสุดก่อน' },
    { value: 'oldest', label: 'เก่าสุดก่อน' },
  ],
}

export function defaultSort(tab: RequestTab): string {
  return SORT_OPTIONS[tab][0].value
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

function pick(value: string | null, options: Option[]): string | null {
  return options.some((option) => option.value === value) ? value : null
}

export function parseRequestFilters(params: URLSearchParams, tab: RequestTab): RequestFilters {
  const date = (key: string) => {
    const value = params.get(key)
    return value && ISO_DATE.test(value) ? value : null
  }
  const sort = pick(params.get('sort'), SORT_OPTIONS[tab])
  return {
    q: params.get('q') ?? '',
    scope: (pick(params.get('scope'), SCOPE_OPTIONS) as RequestScope | null) ?? 'all',
    urgent: tab === 'pending' && params.get('urgent') === '1',
    from: date('from'),
    to: date('to'),
    club: params.get('club') || null,
    status: pick(params.get('status'), STATUS_OPTIONS[tab]),
    sort: sort === defaultSort(tab) ? null : sort,
  }
}

/** Serialises the tab and its filters, omitting defaults so the URL stays clean. */
export function toRequestSearchParams(tab: RequestTab, filters: RequestFilters): URLSearchParams {
  const params = new URLSearchParams()
  if (tab !== 'pending') params.set('tab', tab)
  if (filters.q.trim()) params.set('q', filters.q.trim())
  if (filters.scope !== 'all') params.set('scope', filters.scope)
  if (filters.urgent) params.set('urgent', '1')
  if (filters.from) params.set('from', filters.from)
  if (filters.to) params.set('to', filters.to)
  if (filters.club) params.set('club', filters.club)
  if (filters.status) params.set('status', filters.status)
  if (filters.sort && filters.sort !== defaultSort(tab)) params.set('sort', filters.sort)
  return params
}

export function requestListPath(
  tab: RequestTab,
  filters: RequestFilters = DEFAULT_REQUEST_FILTERS,
): string {
  const search = toRequestSearchParams(tab, filters).toString()
  return search ? `${REQUEST_LIST}?${search}` : REQUEST_LIST
}

/** Date-range validation for the sheet: "from" must not be after "to". */
export function dateRangeError(filters: Pick<RequestFilters, 'from' | 'to'>): string | null {
  return filters.from && filters.to && filters.from > filters.to ? 'วันที่เริ่มต้องไม่หลังวันที่สิ้นสุด' : null
}

// ---- Quick chips (single-select, derived from the filters so chips and sheet never disagree) ----

export type QuickChip = { value: string; label: string }

export const QUICK_CHIPS: Record<RequestTab, QuickChip[]> = {
  pending: [
    { value: 'all', label: 'ทั้งหมด' },
    { value: 'cross-club', label: 'cross-club' },
    { value: 'urgent', label: 'ด่วน' },
    { value: 'today', label: 'วันนี้' },
  ],
  loans: [
    { value: 'all', label: 'ทั้งหมด' },
    { value: 'overdue', label: 'เลยกำหนด' },
    { value: 'due-today', label: 'ครบกำหนดวันนี้' },
  ],
  history: [],
}

/** The highlighted chip, or `null` when the filters are a combination no single chip expresses. */
export function activeQuickChip(
  tab: RequestTab,
  filters: RequestFilters,
  today: string,
): string | null {
  if (tab === 'loans') return filters.status ?? 'all'
  if (tab !== 'pending') return null
  const scope = filters.scope !== 'all'
  const date = filters.from !== null || filters.to !== null
  if (!scope && !filters.urgent && !date) return 'all'
  if (filters.scope === 'cross-club' && !filters.urgent && !date) return 'cross-club'
  if (filters.urgent && !scope && !date) return 'urgent'
  if (!scope && !filters.urgent && filters.from === today && filters.to === today) return 'today'
  return null
}

/** Applies a chip: clears what the other chips of the tab set, then sets its own filter. */
export function applyQuickChip(
  tab: RequestTab,
  filters: RequestFilters,
  chip: string,
  today: string,
): RequestFilters {
  if (tab === 'loans') return { ...filters, status: chip === 'all' ? null : chip }
  const cleared: RequestFilters = { ...filters, scope: 'all', urgent: false, from: null, to: null }
  switch (chip) {
    case 'cross-club':
      return { ...cleared, scope: 'cross-club' }
    case 'urgent':
      return { ...cleared, urgent: true }
    case 'today':
      return { ...cleared, from: today, to: today }
    default:
      return cleared
  }
}

// ---- Filtering and sorting ----

/** Clubs of the tab's records, for the "ชมรมผู้ยืม" dropdown. */
export function clubOptions(items: RequestListItem[]): string[] {
  return [...new Set(items.map((item) => item.borrower.clubName))].sort((a, b) =>
    a.localeCompare(b, 'th'),
  )
}

function matchesStatus(item: RequestListItem, status: string, today: string): boolean {
  switch (status) {
    case 'overdue':
      return daysPastDue(item, today) > 0
    case 'due-today':
      return daysPastDue(item, today) === 0
    default:
      return item.historyStatus === status
  }
}

/** Borrower name and student ID (R3-AC8), request codes and item names; shared by the request and return lists. */
function matchesQuery(item: RequestListItem, query: string): boolean {
  const needle = query.trim().toLowerCase()
  if (!needle) return true
  return [
    item.borrower.name,
    item.borrower.studentId,
    ...item.codes,
    ...item.items.map((entry) => entry.name),
  ].some((text) => text.toLowerCase().includes(needle))
}

const byText = (a = '', b = '') => a.localeCompare(b)

const comparators: Record<string, (a: RequestListItem, b: RequestListItem) => number> = {
  'borrow-date': (a, b) =>
    byText(a.borrowDate, b.borrowDate) || byText(a.submittedAt, b.submittedAt),
  submitted: (a, b) => byText(b.submittedAt, a.submittedAt),
  urgent: (a, b) => Number(b.urgent) - Number(a.urgent) || byText(a.borrowDate, b.borrowDate),
  quantity: (a, b) => b.totalQuantity - a.totalQuantity,
  'due-date': (a, b) => byText(a.returnDate, b.returnDate),
  newest: (a, b) => byText(b.historyDate, a.historyDate),
  oldest: (a, b) => byText(a.historyDate, b.historyDate),
}

/** One tab's records after search, filters and sort. Ties keep a stable order by code. */
export function applyRequestFilters(
  items: RequestListItem[],
  tab: RequestTab,
  filters: RequestFilters,
  today: string,
): RequestListItem[] {
  const result = items.filter(
    (item) =>
      item.bucket === tab &&
      matchesQuery(item, filters.q) &&
      (filters.scope === 'all' || item.crossClub === (filters.scope === 'cross-club')) &&
      (!filters.urgent || item.urgent) &&
      (!filters.from || item.borrowDate >= filters.from) &&
      (!filters.to || item.borrowDate <= filters.to) &&
      (!filters.club || item.borrower.clubName === filters.club) &&
      (!filters.status || matchesStatus(item, filters.status, today)),
  )
  const compare = comparators[filters.sort ?? defaultSort(tab)]
  return result.sort((a, b) => compare(a, b) || a.code.localeCompare(b.code))
}

/** True when anything narrows the tab (drives the "no results" vs "empty" state). */
export function hasActiveFilters(filters: RequestFilters): boolean {
  return (
    filters.q.trim() !== '' ||
    filters.scope !== 'all' ||
    filters.urgent ||
    filters.from !== null ||
    filters.to !== null ||
    filters.club !== null ||
    filters.status !== null
  )
}
