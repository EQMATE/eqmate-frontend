import { ArrowDown, ArrowUp, ArrowUpDown, ChevronRight, Search } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link, useLocation, useNavigationType, useSearchParams } from 'react-router-dom'
import { cn } from '../../../utils/cn'
import { cardClass, chipClass, outlineButtonClass, pageButtonClass } from './styles'

const PAGE_SIZE = 10

type SortValue = string | number | null

export type Column<T> = {
  key: string
  header: string
  /** Share of the width, in percent. */
  width: number
  align?: 'right'
  /** Makes the header a sort button. `null` values always come last. */
  sortBy?: (row: T) => SortValue
  /** The first column is the row header and is wrapped in the link that opens the row. */
  render: (row: T) => ReactNode
}

type DataTableProps<T> = {
  label: string
  rows: T[]
  columns: Column<T>[]
  searchLabel: string
  searchText: (row: T) => string
  /** Chips next to the search box, after "ทั้งหมด". */
  filters?: { value: string; label: string; test: (row: T) => boolean }[]
  showCounts?: boolean
  /** Choices of the club filter. Leave it out for pages without one. */
  clubs?: string[]
  defaultSort?: { key: string; descending: boolean }
  /** `false`: a plain list whose rows have no details to open. */
  openable?: boolean
}

function compare(a: SortValue, b: SortValue, direction: 1 | -1): number {
  if (a === null || b === null) return Number(a === null) - Number(b === null)
  const order =
    typeof a === 'string' && typeof b === 'string'
      ? a.localeCompare(b, 'th')
      : Number(a) - Number(b)
  return order * direction
}

/**
 * Table of every data page: search, filter, sort and pages of 10. All of it lives in the URL
 * (`?q=&filter=&club=&sort=&dir=&page=`), and a row opens with `?open=<id>`.
 */
export default function DataTable<T extends { id: string; club?: string }>({
  label,
  rows,
  columns,
  searchLabel,
  searchText,
  filters = [],
  showCounts = false,
  clubs,
  defaultSort,
  openable = true,
}: DataTableProps<T>) {
  const [params, setParams] = useSearchParams()
  const location = useLocation()
  const navigationType = useNavigationType()

  // The box keeps its own text, because the URL follows a moment later and would drop fast typing.
  // Back, forward and links bring their own search text.
  const [text, setText] = useState(params.get('q') ?? '')
  const [seenKey, setSeenKey] = useState(location.key)
  if (location.key !== seenKey) {
    setSeenKey(location.key)
    if (navigationType !== 'REPLACE') setText(params.get('q') ?? '')
  }

  const filter = filters.find((entry) => entry.value === params.get('filter'))
  const club = clubs ? (params.get('club') ?? '') : ''
  const sortColumn =
    columns.find((column) => column.sortBy && column.key === params.get('sort')) ??
    columns.find((column) => column.key === defaultSort?.key)
  const descending =
    sortColumn && params.get('sort') === sortColumn.key
      ? params.get('dir') === 'desc'
      : (defaultSort?.descending ?? false)

  function withParams(patch: Record<string, string>) {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries({ q: text, ...patch })) {
      if (value) next.set(key, value)
      else next.delete(key)
    }
    return next
  }
  /** A different list starts at its first page. */
  const update = (patch: Record<string, string>, replace = false) =>
    setParams(withParams({ page: '', ...patch }), { replace })

  const query = text.trim().toLowerCase()
  const found = rows.filter(
    (row) =>
      (!query || searchText(row).toLowerCase().includes(query)) && (!club || row.club === club),
  )
  const filtered = filter ? found.filter(filter.test) : found
  const sortBy = sortColumn?.sortBy
  const sorted = sortBy
    ? filtered.toSorted((a, b) => compare(sortBy(a), sortBy(b), descending ? -1 : 1))
    : filtered
  const pageCount = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE))
  const page = Math.min(pageCount, Math.max(1, Math.floor(Number(params.get('page'))) || 1))
  const start = (page - 1) * PAGE_SIZE
  const visible = sorted.slice(start, start + PAGE_SIZE)

  const chips = [
    { value: '', label: 'ทั้งหมด', count: found.length },
    ...filters.map((entry) => ({ ...entry, count: found.filter(entry.test).length })),
  ]

  return (
    <div className="flex flex-col gap-3.5">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative w-[280px]">
          <Search
            aria-hidden="true"
            size={17}
            className="pointer-events-none absolute top-2.5 left-3 text-sa-muted"
          />
          <input
            type="search"
            value={text}
            onChange={(event) => {
              setText(event.target.value)
              update({ q: event.target.value }, true)
            }}
            aria-label={searchLabel}
            placeholder={searchLabel}
            className="h-9 w-full rounded-[8px] border border-sa-control bg-white pr-2.5 pl-9 text-[14px]"
          />
        </div>
        {filters.length > 0 &&
          chips.map((chip) => {
            const selected = chip.value === (filter?.value ?? '')
            return (
              <button
                key={chip.value}
                type="button"
                aria-pressed={selected}
                onClick={() => update({ filter: chip.value })}
                className={cn(chipClass(selected), showCounts ? 'gap-1.5 pr-2 pl-3' : 'px-3.5')}
              >
                {chip.label}
                {showCounts && (
                  <span
                    className={cn(
                      'inline-flex h-[22px] min-w-[22px] items-center justify-center rounded-full px-1.5 text-[13px] leading-none font-bold text-sa-link',
                      selected ? 'bg-white' : 'bg-sa-violet-bg',
                    )}
                  >
                    {chip.count}
                  </span>
                )}
              </button>
            )
          })}
        {clubs && (
          <select
            value={club}
            onChange={(event) => update({ club: event.target.value })}
            aria-label="กรองตามชมรม"
            className="ml-auto h-9 rounded-[8px] border border-sa-control bg-white px-2.5 text-[14px] font-semibold"
          >
            <option value="">ทุกชมรม</option>
            {clubs.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        )}
      </div>

      <section className={cn(cardClass, 'overflow-hidden')}>
        {visible.length === 0 ? (
          <div className="flex flex-col items-center gap-3 px-5 py-14">
            <p className="text-[16px] font-semibold">
              {rows.length ? 'ไม่พบรายการ' : 'ยังไม่มีรายการ'}
            </p>
            {rows.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setText('')
                  setParams({})
                }}
                className={outlineButtonClass}
              >
                ล้างตัวกรอง
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table aria-label={label} className="w-full min-w-[700px] text-[14px]">
                <thead className="border-b border-sa-line bg-sa-table-head text-[13px] text-sa-muted">
                  <tr className="h-11 *:px-3.5 *:font-medium *:whitespace-nowrap">
                    {columns.map((column) => {
                      const active = column === sortColumn
                      const SortIcon = active ? (descending ? ArrowDown : ArrowUp) : ArrowUpDown
                      return (
                        <th
                          key={column.key}
                          scope="col"
                          style={{ width: `${column.width}%` }}
                          aria-sort={active ? (descending ? 'descending' : 'ascending') : undefined}
                          className={column.align === 'right' ? 'text-right' : 'text-left'}
                        >
                          {column.sortBy ? (
                            <button
                              type="button"
                              onClick={() =>
                                update({
                                  sort: column.key,
                                  dir: active && !descending ? 'desc' : 'asc',
                                })
                              }
                              className="inline-flex items-center gap-1 py-1.5 font-semibold text-sa-menu hover:underline"
                            >
                              {column.header}
                              <SortIcon
                                aria-hidden="true"
                                size={13}
                                className={active ? undefined : 'opacity-45'}
                              />
                            </button>
                          ) : (
                            column.header
                          )}
                        </th>
                      )
                    })}
                    {openable && (
                      <th scope="col" className="w-10">
                        <span className="sr-only">เปิดดู</span>
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {visible.map((row) => (
                    <tr
                      key={row.id}
                      className={cn(
                        'group relative h-14 border-b border-sa-row *:px-3.5 last:border-b-0',
                        openable && 'hover:bg-sa-selected',
                      )}
                    >
                      {columns.map((column, index) =>
                        openable && index === 0 ? (
                          <th key={column.key} scope="row" className="text-left font-semibold">
                            {/* The link covers the whole row. */}
                            <Link
                              to={`?${withParams({ open: row.id })}`}
                              className="block after:absolute after:inset-0"
                            >
                              {column.render(row)}
                            </Link>
                          </th>
                        ) : (
                          <td
                            key={column.key}
                            className={column.align === 'right' ? 'text-right' : undefined}
                          >
                            {column.render(row)}
                          </td>
                        ),
                      )}
                      {openable && (
                        <td className="pl-0!">
                          <ChevronRight
                            aria-hidden="true"
                            size={16}
                            className="text-sa-chevron group-hover:text-sa-primary"
                          />
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div
              className={cn(
                'flex items-center gap-2.5 px-3.5 py-2.5',
                pageCount > 1 ? 'min-h-14' : 'min-h-[42px]',
              )}
            >
              <p role="status" className="flex-1 text-[13px] text-sa-muted">
                {start + 1}–{start + visible.length} จาก {sorted.length}
              </p>
              {pageCount > 1 && (
                <>
                  <button
                    type="button"
                    disabled={page === 1}
                    onClick={() => update({ page: String(page - 1) })}
                    className={pageButtonClass}
                  >
                    ก่อนหน้า
                  </button>
                  <button
                    type="button"
                    disabled={page === pageCount}
                    onClick={() => update({ page: String(page + 1) })}
                    className={pageButtonClass}
                  >
                    ถัดไป
                  </button>
                </>
              )}
            </div>
          </>
        )}
      </section>
    </div>
  )
}

/** Two lines of the first column: the name and its code. */
export function NameCell({ name, code }: { name: string; code: string }) {
  return (
    <span className="block leading-5">
      {name}
      <span className="block text-[12px] leading-4 text-sa-muted">{code}</span>
    </span>
  )
}
