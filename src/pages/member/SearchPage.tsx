import MemberOriginLink from '../../components/member/MemberOriginLink'
import {
  Check,
  ChevronDown,
  ChevronRight,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import CatalogEquipmentCard from '../../components/member/CatalogEquipmentCard'
import SearchSuggestions from '../../components/common/SearchSuggestions'
import { useEffect, useId, useRef, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import emptyIcon from '../../assets/member/filters/equipment-empty.svg'
import CatalogFilterSheet from '../../features/equipment/components/CatalogFilterSheet'
import {
  cameraCategory,
  catalogAvailableStock,
  catalogCategory,
  emptyFilters,
  equipmentCategories,
  equipmentOwnerClubs,
  matchesCatalogFilters,
  readCatalogFilters,
  writeCatalogFilters,
} from '../../features/equipment/catalog-filters'
import type { CatalogFilters } from '../../features/equipment/catalog-filters'
import {
  cameraSubcategories,
  getEquipment,
  photographyClub,
  popular,
  searchableEquipment,
} from '../../features/equipment/catalog'
import {
  getBookingBlock,
  readReservations,
  readBorrowingCase,
  scoreBlocked,
} from '../../features/borrowing/booking-policy'
import {
  endTimes,
  isBooking,
  readCart,
  startTimes,
  writeCart,
  type Booking,
} from '../../features/borrowing/booking'

import { getPendingRequests } from '../../features/borrowing/tracking'

function sameBooking(first: Booking, second: Booking) {
  return (
    first.equipmentId === second.equipmentId &&
    first.day === second.day &&
    (first.returnDay ?? first.day) === (second.returnDay ?? second.day) &&
    first.start === second.start &&
    first.end === second.end &&
    first.quantity === second.quantity &&
    first.reapplicationOf === second.reapplicationOf
  )
}

const cartFeedbackDuration = 5000

function createCartFeedback(booking: Booking) {
  return { booking, expiresAt: Date.now() + cartFeedbackDuration }
}

const pageSize = 6
const dropdowns = [
  { key: 'club', label: 'ชมรม', heading: 'เลือกชมรม', all: 'ทุกชมรม', options: equipmentOwnerClubs },
  {
    key: 'category',
    label: 'หมวด',
    heading: 'เลือกหมวดหมู่',
    all: 'ทุกหมวด',
    options: equipmentCategories,
  },
] as const
type Dropdown = (typeof dropdowns)[number]['key']

export default function SearchPage() {
  const [params, setParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()
  const [undoError, setUndoError] = useState(false)
  const [addError, setAddError] = useState('')
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [showSheet, setShowSheet] = useState(false)
  const [openFilter, setOpenFilter] = useState<Dropdown | null>(null)
  const dropdownId = useId()
  const filterBar = useRef<HTMLDivElement>(null)
  const filters = readCatalogFilters(params)
  const sortParam = params.get('sort')
  const sort = sortParam === 'latest' || sortParam === 'name' ? sortParam : 'available'
  const [popularExpanded, setPopularExpanded] = useState(false)
  const previewCase = params.get('case')
  const caseQuery = previewCase ? `?case=${encodeURIComponent(previewCase)}` : ''
  const scenario = readBorrowingCase(previewCase)
  const restricted = scoreBlocked(scenario)
  const search = params.get('q') ?? ''
  const query = search.trim().toLowerCase()
  const hasFilters =
    filters.scope !== 'all' ||
    filters.stock !== 'all' ||
    filters.club ||
    filters.category ||
    filters.date ||
    filters.normalOnly ||
    filters.includeBlocked
  const count = Number(params.get('count'))
  const limit = Number.isSafeInteger(count) && count > pageSize ? count : pageSize
  const eligible = filters.scope === 'eligible'
  const reservations = readReservations()
  const pending = getPendingRequests()
  const cart = readCart()
  const addition = location.state?.cartAddition
  const addedBooking: unknown = addition?.booking
  const added =
    isBooking(addedBooking) && cart.some((item) => sameBooking(item, addedBooking))
      ? getEquipment(addedBooking.equipmentId)
      : undefined
  const cartTotal = cart.reduce((total, item) => total + item.quantity, 0)

  useEffect(() => {
    const expiresAt: unknown = location.state?.cartAddition?.expiresAt
    if (typeof expiresAt !== 'number') return

    const timer = window.setTimeout(
      () => {
        navigate(location.pathname + location.search + location.hash, {
          replace: true,
          preventScrollReset: true,
          state: { ...location.state, cartAddition: null },
        })
      },
      Math.max(0, expiresAt - Date.now()),
    )

    return () => window.clearTimeout(timer)
  }, [location, navigate])

  function defaultBooking(equipmentId: string): Booking {
    return {
      equipmentId,
      quantity: 1,
      day: filters.date ? Number(filters.date.slice(-2)) : 26,
      start: startTimes[0],
      end: endTimes[0],
    }
  }

  function addToCart(booking: Booking) {
    const current = readCart()
    if (current.some((item) => item.equipmentId === booking.equipmentId)) return
    const reservations = readReservations()
    const error = getBookingBlock(
      booking,
      getPendingRequests(),
      scenario,
      false,
      reservations,
    )?.label
    if (error) {
      setAddError(error)
      return
    }
    try {
      writeCart([...current, booking])
    } catch {
      setAddError('เพิ่มลงตะกร้าไม่ได้ กรุณาลองอีกครั้ง')
      return
    }
    setAddError('')
    setUndoError(false)
    navigate(location.pathname + location.search, {
      replace: true,
      preventScrollReset: true,
      state: { ...location.state, cartAddition: createCartFeedback(booking) },
    })
  }

  function dismissCartAddition() {
    setUndoError(false)
    navigate(location.pathname + location.search, {
      replace: true,
      preventScrollReset: true,
      state: { ...location.state, cartAddition: null },
    })
  }

  function undoCartAddition() {
    if (!isBooking(addedBooking)) return
    const latest = readCart()
    if (latest.some((item) => sameBooking(item, addedBooking))) {
      try {
        writeCart(latest.filter((item) => !sameBooking(item, addedBooking)))
      } catch {
        setUndoError(true)
        return
      }
    }
    dismissCartAddition()
  }
  const preferred = [...popular, ...searchableEquipment.filter((item) => !popular.includes(item))]
  const matches = searchableEquipment.filter(
    (item) =>
      matchesCatalogFilters(item, filters, restricted, reservations) &&
      [item.name, item.id, item.club ?? photographyClub, ...(item.searchTerms ?? [])].some(
        (value) => value.toLowerCase().includes(query),
      ),
  )
  const results =
    sort === 'name'
      ? matches.toSorted((left, right) => left.name.localeCompare(right.name, 'th'))
      : sort === 'latest'
        ? matches
        : preferred
            .filter((item) => matches.includes(item))
            .sort(
              (a, b) =>
                Number(catalogAvailableStock(b, filters.date, reservations) > 0) -
                Number(catalogAvailableStock(a, filters.date, reservations) > 0),
            )

  function changeParam(name: string, value: string) {
    const next = new URLSearchParams(params)
    if (name === 'q' || name === 'sort') next.delete('count')
    if (value) next.set(name, value)
    else next.delete(name)
    setParams(next, { replace: true })
  }

  function searchFor(value: string) {
    changeParam('q', value)
  }

  function applyFilters(filters: CatalogFilters) {
    const next = new URLSearchParams(params)
    writeCatalogFilters(next, filters)
    next.delete('filters')
    next.delete('count')
    setShowSheet(false)
    setOpenFilter(null)
    setParams(next, { replace: true })
  }

  function closeFilters() {
    setShowSheet(false)
    if (params.has('filters')) changeParam('filters', '')
  }

  function clearSearch() {
    const next = new URLSearchParams(params)
    next.delete('q')
    next.delete('count')
    writeCatalogFilters(next, emptyFilters)
    setParams(next, { replace: true })
  }

  function closeDropdown() {
    filterBar.current?.querySelector<HTMLButtonElement>('button[aria-expanded="true"]')?.focus()
    setOpenFilter(null)
  }

  const activeDropdown = dropdowns.find((option) => option.key === openFilter)
  const card = (item: (typeof searchableEquipment)[number]) => {
    const booking = defaultBooking(item.id)
    const block = getBookingBlock(booking, pending, scenario, false, reservations)
    return (
      <CatalogEquipmentCard
        key={item.id}
        item={item}
        booking={booking}
        pendingRequestId={block?.kind === 'pending' ? block.requestId : undefined}
        inCart={cart.some((entry) => entry.equipmentId === item.id)}
        onAddToCart={() => addToCart(booking)}
        available={catalogAvailableStock(item, filters.date, reservations)}
        query={caseQuery}
        catalogSearch={location.search}
        restricted={restricted}
      />
    )
  }

  return (
    <div className="grid grid-cols-1 gap-3 px-4 pt-3">
      <div className="flex h-14 min-w-0 items-center gap-2.5 rounded-full bg-white pr-1.5 pl-[18px] text-ink-muted">
        <button
          type="button"
          className="tap grid h-full shrink-0 place-items-center"
          aria-label="เลือกคำค้นหาอุปกรณ์"
          onClick={() => setShowSuggestions(true)}
        >
          <Search aria-hidden size={20} />
        </button>
        <input
          className="h-[52px] min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-[#707070] [&::-webkit-search-cancel-button]:hidden"
          type="search"
          aria-label="ค้นหาอุปกรณ์"
          placeholder="ชื่ออุปกรณ์ หรือรหัส เช่น EQ-CAM"
          value={search}
          onChange={(event) => searchFor(event.target.value)}
        />
        {search && (
          <button
            type="button"
            className="tap grid size-9 shrink-0 place-items-center"
            aria-label="ล้างคำค้น"
            onClick={() => searchFor('')}
          >
            <X aria-hidden size={16} />
          </button>
        )}
        <button
          type="button"
          className="tap grid size-11 shrink-0 place-items-center rounded-full bg-accent text-white"
          aria-label="ตัวกรองอุปกรณ์"
          onClick={() => setShowSheet(true)}
        >
          <SlidersHorizontal aria-hidden size={18} />
        </button>
      </div>
      <div
        ref={filterBar}
        className="relative z-20 min-w-0"
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setOpenFilter(null)
        }}
        onKeyDown={(event) => {
          if (event.key !== 'Escape' || !openFilter) return
          event.preventDefault()
          closeDropdown()
        }}
      >
        <div
          className={`min-w-0 items-center gap-1.5 min-[370px]:gap-2 ${filters.club ? 'grid grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)_minmax(0,1fr)]' : 'flex'}`}
        >
          {dropdowns.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              aria-haspopup="menu"
              aria-expanded={openFilter === key}
              aria-controls={openFilter === key ? dropdownId : undefined}
              className={`tap flex h-11 min-w-0 flex-1 items-center justify-between gap-1 rounded-full px-2.5 text-[13px] min-[370px]:px-3 min-[370px]:text-sm ${filters.club ? '' : 'max-w-[120px]'} ${filters[key] ? 'bg-accent font-semibold text-white' : 'bg-frost text-ink-muted'}`}
              onClick={() => setOpenFilter(openFilter === key ? null : key)}
            >
              <span className="truncate" title={filters[key] || undefined}>
                {filters[key] || label}
              </span>
              <ChevronDown
                aria-hidden
                size={16}
                className={`shrink-0 ${openFilter === key ? 'rotate-180' : ''}`}
              />
            </button>
          ))}
          <button
            type="button"
            role="switch"
            aria-label="เฉพาะที่ฉันยืมได้"
            aria-checked={eligible}
            onClick={() => applyFilters({ ...filters, scope: eligible ? 'all' : 'eligible' })}
            className={`tap flex h-11 min-w-0 items-center justify-between gap-1.5 rounded-full bg-frost px-2 text-xs font-semibold min-[370px]:gap-2 min-[370px]:text-[13px] ${filters.club ? '' : 'shrink-0 min-[370px]:pl-4'}`}
            title="เฉพาะที่ฉันยืมได้"
          >
            <span className="min-w-0 truncate">เฉพาะที่ฉันยืมได้</span>
            <span
              aria-hidden
              className={`relative h-[26px] w-9 shrink-0 rounded-full min-[370px]:w-11 ${eligible ? 'bg-accent' : 'bg-[#e3e7f1]'}`}
            >
              <span
                className={`absolute top-[3px] size-5 rounded-full bg-white shadow-[0_1px_3px_#0003] ${eligible ? 'right-[3px]' : 'left-[3px]'}`}
              />
            </span>
          </button>
        </div>
        {activeDropdown && (
          <div
            role="menu"
            id={dropdownId}
            key={activeDropdown.key}
            aria-label={activeDropdown.heading}
            className="absolute top-full left-0 mt-2 flex max-h-[min(440px,55dvh)] w-[320px] max-w-full flex-col gap-0.5 overflow-y-auto overscroll-y-contain rounded-[26px] bg-white p-2.5 shadow-[0_18px_44px_#1e286433]"
            onKeyDown={(event) => {
              if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
              event.preventDefault()
              const options = Array.from(
                event.currentTarget.querySelectorAll<HTMLButtonElement>('button'),
              )
              const index = options.indexOf(document.activeElement as HTMLButtonElement)
              const step = event.key === 'ArrowDown' ? 1 : -1
              options[(index + step + options.length) % options.length]?.focus()
            }}
          >
            <span aria-hidden="true" className="px-3.5 pt-2 pb-1.5 text-[13px] text-ink-muted">
              {activeDropdown.heading}
            </span>
            {['', ...activeDropdown.options].map((option) => {
              const selected = filters[activeDropdown.key] === option
              const total = option
                ? searchableEquipment.filter(
                    (item) =>
                      (activeDropdown.key === 'club'
                        ? (item.club ?? photographyClub)
                        : catalogCategory(item)) === option,
                  ).length
                : searchableEquipment.length
              return (
                <button
                  key={option}
                  type="button"
                  role="menuitemradio"
                  aria-checked={selected}
                  autoFocus={selected}
                  tabIndex={selected ? 0 : -1}
                  className={`tap flex min-h-16 shrink-0 items-center gap-2.5 rounded-[20px] px-4 py-2 text-left focus-visible:-outline-offset-2 ${selected ? 'bg-sunken' : ''}`}
                  onClick={() => {
                    closeDropdown()
                    applyFilters({
                      ...filters,
                      [activeDropdown.key]: option,
                      ...(activeDropdown.key === 'category' && { subcategory: '' }),
                    })
                  }}
                >
                  <span className="grid min-w-0 flex-1 gap-px">
                    <span className="text-[17px] leading-6 font-semibold">
                      {option || activeDropdown.all}
                    </span>
                    <span className="text-[13px] leading-[18px] text-ink-muted">
                      {total} รายการ{!option && ' · ไม่กรอง'}
                    </span>
                  </span>
                  {selected && (
                    <Check
                      aria-hidden
                      size={20}
                      strokeWidth={2.4}
                      className="shrink-0 text-accent"
                    />
                  )}
                </button>
              )
            })}
          </div>
        )}
      </div>
      {filters.category === cameraCategory && (
        <div
          role="group"
          aria-label="หมวดย่อยของกล้องและถ่ายภาพ"
          className="-mx-4 flex min-w-0 gap-1.5 overflow-x-auto px-4 [scrollbar-width:none]"
        >
          {(['', ...cameraSubcategories] as const).map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={filters.subcategory === name}
              onClick={() => applyFilters({ ...filters, subcategory: name })}
              className="tap inline-flex h-11 shrink-0 items-center rounded-full bg-frost px-3.5 text-sm font-semibold aria-pressed:bg-accent aria-pressed:text-white"
            >
              {name || 'ทั้งหมด'}
            </button>
          ))}
        </div>
      )}
      {restricted && (
        <MemberOriginLink
          to={`/member/reliability-score${caseQuery}`}
          className="rounded-tile bg-white p-3 text-accent"
        >
          ไม่สามารถส่งคำขอยืมใหม่ได้ · ดูคะแนนและข้อจำกัด
        </MemberOriginLink>
      )}
      {!search && !hasFilters && (
        <section aria-labelledby="popular" className="mt-1 grid gap-2.5">
          <div className="mx-1 flex items-center justify-between">
            <h2 id="popular" className="text-[17px] leading-6 font-semibold">
              รายการยอดนิยม
            </h2>
            <button
              className="tap flex min-h-11 items-center gap-1 text-sm font-semibold"
              aria-expanded={popularExpanded}
              onClick={() => setPopularExpanded(!popularExpanded)}
            >
              {popularExpanded ? 'ย่อ' : 'ดูเพิ่ม'}{' '}
              <ChevronDown aria-hidden size={16} className={popularExpanded ? 'rotate-180' : ''} />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {popular.slice(0, popularExpanded ? popular.length : 2).map(card)}
          </div>
        </section>
      )}
      <section aria-labelledby="equipment-results" className="mt-1 grid gap-3.5">
        <div className="mx-1 flex items-center justify-between gap-2">
          <h2 id="equipment-results" className="text-sm text-ink-muted" aria-live="polite">
            <strong className="text-ink">{results.length}</strong> รายการ
          </h2>
          <div className="relative">
            <select
              className="h-11 appearance-none rounded-full bg-transparent pr-6 pl-3 text-sm font-semibold"
              aria-label="เรียงลำดับ"
              value={sort}
              onChange={(event) => changeParam('sort', event.target.value)}
            >
              <option value="available">ว่างก่อน</option>
              <option value="latest">ล่าสุด</option>
              <option value="name">ชื่ออุปกรณ์</option>
            </select>
            <ChevronDown
              aria-hidden
              size={16}
              className="pointer-events-none absolute top-3.5 right-1"
            />
          </div>
        </div>
        {results.length ? (
          <>
            <div className="grid grid-cols-2 gap-3">{results.slice(0, limit).map(card)}</div>
            {results.length > limit && (
              <button
                type="button"
                className="tap mx-auto mt-1 min-h-11 rounded-full bg-frost px-4 text-sm font-semibold"
                onClick={() => changeParam('count', String(limit + pageSize))}
              >
                ดูอุปกรณ์เพิ่มเติม
              </button>
            )}
          </>
        ) : (
          <div className="grid justify-items-center gap-2 rounded-card bg-white p-5 text-center">
            <img width="48" src={emptyIcon} alt="" />
            <h3>ยังไม่เจออุปกรณ์ที่ตรงกัน</h3>
            <p>ลองเปลี่ยนคำค้นหา หรือล้างตัวกรอง</p>
            <button
              type="button"
              className="min-h-11 rounded-full bg-sunken px-4 text-sm font-semibold"
              onClick={clearSearch}
            >
              ล้างคำค้นหาและตัวกรอง
            </button>
          </div>
        )}
      </section>
      {addError && (
        <div className="fixed inset-x-4 bottom-[calc(96px+env(safe-area-inset-bottom))] z-50 mx-auto flex max-w-[400px] items-center gap-2 rounded-2xl bg-white p-3 text-sm text-tone-danger shadow-md">
          <p role="alert" className="flex-1">
            {addError}
          </p>
          <button
            type="button"
            className="tap grid size-8 place-items-center"
            aria-label="ปิดข้อความผิดพลาด"
            onClick={() => setAddError('')}
          >
            <X size={16} aria-hidden />
          </button>
        </div>
      )}
      {added && (
        <aside
          aria-label="เพิ่มอุปกรณ์ลงตะกร้า"
          className="member-catalog-cart-feedback fixed inset-x-4 bottom-[calc(22px+env(safe-area-inset-bottom))] z-40 mx-auto flex min-h-16 max-w-[400px] items-center gap-2.5 rounded-full bg-white p-1.5 shadow-[0_12px_32px_#1e286443]"
        >
          <span
            aria-hidden
            className="relative grid size-12 shrink-0 place-items-center rounded-full bg-accent-soft text-accent"
          >
            <ShoppingBag size={17} />
            <Check
              size={15}
              className="absolute right-0 bottom-0 rounded-full border-2 border-white bg-[#1c9c55] p-px text-white"
            />
          </span>
          <div className="min-w-0 flex-1">
            <p role="status" className="truncate text-sm font-semibold">
              เพิ่ม {added.name}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="tap inline-flex min-h-6 items-center text-[13px] font-semibold text-accent underline underline-offset-2"
                onClick={undoCartAddition}
              >
                เลิกทำ
              </button>
              <button
                type="button"
                aria-label="ปิดข้อความยืนยัน"
                className="tap grid size-6 place-items-center text-ink-muted"
                onClick={dismissCartAddition}
              >
                <X size={13} aria-hidden />
              </button>
            </div>
            {undoError && (
              <p role="alert" className="text-xs text-tone-danger">
                เลิกทำไม่ได้ กรุณาลองอีกครั้ง
              </p>
            )}
          </div>
          <MemberOriginLink
            to={`/member/cart${caseQuery}`}
            className="tap flex min-h-12 shrink-0 items-center gap-1 rounded-full bg-accent px-3.5 text-sm font-bold text-white"
          >
            ตะกร้า · {cartTotal}
            <ChevronRight size={16} aria-hidden />
          </MemberOriginLink>
        </aside>
      )}
      {showSuggestions && (
        <SearchSuggestions
          title="ค้นหาอุปกรณ์"
          terms={['แบตเตอรี่สำรองกล้อง', 'กล้อง', 'โดรน']}
          onSelect={(term) => {
            searchFor(term)
            setShowSuggestions(false)
          }}
          onClose={() => setShowSuggestions(false)}
        />
      )}
      {(showSheet || params.get('filters') === '1') && (
        <CatalogFilterSheet initial={filters} onClose={closeFilters} onApply={applyFilters} />
      )}
    </div>
  )
}
