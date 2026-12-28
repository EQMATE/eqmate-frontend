import { useMemberBack } from '../../utils/useMemberBack'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { readCart, writeCart } from '../../features/borrowing/booking'
import type { Booking } from '../../features/borrowing/booking'
import { groupItems, isBookingList, itemClub } from '../../features/borrowing/submission'
import {
  readReservations,
  guestQuotaError,
  borrowingCaseQuery,
  getBookingBlock,
  readBorrowingCase,
} from '../../features/borrowing/booking-policy'
import {
  clubs,
  getClubApplicationDate,
  setClubApplication,
} from '../../features/clubs/club-directory'
import { getPendingRequests } from '../../features/borrowing/tracking'
import {
  creativeMediaTripodId,
  filmClubCameraId,
  getEquipment,
  searchableEquipment,
  photographyClub,
} from '../../features/equipment/catalog'
import { ArrowRight, ChevronDown, ChevronLeft, Clock, Info, Plus, Trash2 } from 'lucide-react'
import { cn } from '../../utils/cn'
import CartCheckbox from '../../components/member/cart/CartCheckbox'
import CartItemRow from '../../components/member/cart/CartItemRow'
import CartRemoveDialog from '../../components/member/cart/CartRemoveDialog'
import CartSuggestions from '../../components/member/cart/CartSuggestions'

const tabClass =
  'tap flex min-h-11 items-center justify-center gap-1.5 rounded-full text-sm font-semibold aria-pressed:bg-accent aria-pressed:text-white'
const tabCount =
  'inline-flex h-[22px] min-w-[22px] items-center justify-center rounded-full px-1.5 text-xs'

const cartExamples = [
  { key: 'eqmate-cart-examples-v1', equipmentIds: ['EQ-CAM-108', 'EQ-TRI-102', 'EQ-LEN-205'] },
  { key: 'eqmate-cart-film-club-example-v1', equipmentIds: [filmClubCameraId] },
  { key: 'eqmate-cart-creative-media-example-v1', equipmentIds: [creativeMediaTripodId] },
]

function readInitialCart() {
  const items = readCart()
  try {
    const pendingExamples: Booking[] = cartExamples
      .filter(({ key }) => !sessionStorage.getItem(key))
      .flatMap(({ equipmentIds }) => equipmentIds)
      .filter((equipmentId) => !items.some((item) => item.equipmentId === equipmentId))
      .map((equipmentId) => ({ equipmentId, day: 28, start: '09:00', end: '15:00', quantity: 1 }))
    return [...items, ...pendingExamples]
  } catch {
    return items
  }
}

function cartQuantity(items: Booking[]) {
  return items.reduce((sum, item) => sum + item.quantity, 0)
}

export default function CartPage() {
  const navigate = useNavigate()
  const { state } = useLocation()
  const [params] = useSearchParams()
  const scenario = readBorrowingCase(params.get('case'))
  const caseQuery = borrowingCaseQuery(scenario)
  const equipmentPath = `/member/equipment${caseQuery}`
  const back = useMemberBack(equipmentPath, 'กลับไปหน้าอุปกรณ์')
  const pending = getPendingRequests()
  const removal = useRef<HTMLDialogElement>(null)
  const [removing, setRemoving] = useState<Booking[]>([])
  const [tab, setTab] = useState<'ready' | 'blocked'>('ready')
  const [swipedId, setSwipedId] = useState<string>()
  const [editing, setEditing] = useState(false)
  const [collapsed, setCollapsed] = useState(() => new Set<string>())
  const [initialItems] = useState(readInitialCart)
  const [items, setItems] = useState(initialItems)

  useEffect(() => {
    try {
      const pendingExamples = cartExamples.filter(({ key }) => !sessionStorage.getItem(key))
      if (!pendingExamples.length) return
      writeCart(initialItems)
      for (const { key } of pendingExamples) sessionStorage.setItem(key, '1')
    } catch {
      // The initial cart remains available on this page if storage is unavailable.
    }
  }, [initialItems])
  const [selected, setSelected] = useState(() => {
    const previous: unknown = state?.items
    return new Set((isBookingList(previous) ? previous : items).map((item) => item.equipmentId))
  })
  const [removalSelected, setRemovalSelected] = useState(() => new Set<string>())
  const [error, setError] = useState('')
  const [removalError, setRemovalError] = useState('')
  const [removedApplications, setRemovedApplications] = useState<
    { club: (typeof clubs)[number]; title: string }[]
  >([])
  const reservations = readReservations()
  const blocks = new Map(
    items.map((item) => [
      item.equipmentId,
      getBookingBlock(item, pending, scenario, false, reservations),
    ]),
  )
  const eligible = items.filter((item) => !blocks.get(item.equipmentId))
  const chosen = eligible.filter((item) => selected.has(item.equipmentId))
  const quotaError = guestQuotaError(chosen, reservations)
  const excluded = items.length - eligible.length
  const excludedQuantity = cartQuantity(items.filter((item) => blocks.get(item.equipmentId)))
  const total = cartQuantity(chosen)
  const cartTotal = cartQuantity(items)
  const visibleItems =
    tab === 'ready' ? eligible : items.filter((item) => blocks.get(item.equipmentId))

  const ready = tab === 'ready'
  const visibleSelected = editing ? removalSelected : selected
  const marked = visibleItems.filter((item) => visibleSelected.has(item.equipmentId))

  const suggestions = searchableEquipment
    .flatMap((equipment) => {
      if (items.some((entry) => entry.equipmentId === equipment.id)) return []
      const club = equipment.club ?? photographyClub
      const sameClub = eligible.filter((entry) => itemClub(entry) === club)
      const related = eligible.filter(
        (entry) =>
          itemClub(entry) !== club &&
          getEquipment(entry.equipmentId)?.category === equipment.category,
      )

      for (const existing of [...sameClub, ...related]) {
        const booking = {
          equipmentId: equipment.id,
          day: existing.day,
          start: existing.start,
          end: existing.end,
          quantity: 1,
        }
        if (getBookingBlock(booking, pending, scenario, false, reservations)) continue
        if (guestQuotaError([booking], reservations)) continue
        return [{ equipment, booking, sameClub: itemClub(existing) === club }]
      }
      return []
    })
    .sort((left, right) => Number(right.sameClub) - Number(left.sameClub))
    .slice(0, 3)

  function updateSelection(entries: Booking[], checked: boolean) {
    const setSelection = editing ? setRemovalSelected : setSelected
    setSelection((current) => {
      const next = new Set(current)
      for (const entry of entries) {
        if (checked) next.add(entry.equipmentId)
        else next.delete(entry.equipmentId)
      }
      return next
    })
  }

  function toggleClub(club: string) {
    setCollapsed((current) => {
      const next = new Set(current)
      if (next.has(club)) next.delete(club)
      else next.add(club)
      return next
    })
  }

  function openBorrowingForm() {
    const savedWindows: unknown = state?.bookingWindows
    const previousItems: unknown = state?.items
    const bookings =
      isBookingList(savedWindows) && isBookingList(previousItems)
        ? chosen.map((item) => {
            const window = savedWindows.find((entry) => entry.equipmentId === item.equipmentId)
            const previous = previousItems.find((entry) => entry.equipmentId === item.equipmentId)
            const sameWindow =
              previous &&
              previous.day === item.day &&
              previous.returnDay === item.returnDay &&
              previous.start === item.start &&
              previous.end === item.end
            return window && sameWindow
              ? {
                  ...item,
                  day: window.day,
                  start: window.start,
                  end: window.end,
                  returnDay: window.returnDay,
                }
              : item
          })
        : chosen
    navigate(`/member/borrow/form${caseQuery}`, {
      state: {
        items: bookings,
        cartItems: chosen,
        origin: 'cart',
        reviewFields: state?.reviewFields,
      },
    })
  }

  function updateItems(next: Booking[], reportError = setError) {
    try {
      writeCart(next)
      setItems(next)
      reportError('')
      return true
    } catch {
      reportError('บันทึกตะกร้าไม่ได้ กรุณาลองอีกครั้ง')
      return false
    }
  }

  function removeItems(entries: Booking[], reportError = setError) {
    const removingIds = new Set(entries.map((item) => item.equipmentId))
    const remaining = items.filter((item) => !removingIds.has(item.equipmentId))
    if (!updateItems(remaining, reportError)) return false

    setSelected((current) => new Set([...current].filter((id) => !removingIds.has(id))))
    setRemovalSelected((current) => new Set([...current].filter((id) => !removingIds.has(id))))
    setSwipedId(undefined)
    const pendingClubs = new Map(
      entries.flatMap((entry) => {
        const equipment = getEquipment(entry.equipmentId)
        const club = clubs.find(({ name }) => name === itemClub(entry))
        if (equipment?.permission !== 'members-only' || !club || !getClubApplicationDate(club.id))
          return []
        const title = entry.equipmentId === 'EQ-CAM-108' ? 'ลบกล้องแล้ว' : `นำ${equipment.name}ออกแล้ว`
        return [[club.id, { club, title }]] as const
      }),
    )
    if (pendingClubs.size) {
      setRemovedApplications((current) => [
        ...current.filter(({ club }) => !pendingClubs.has(club.id)),
        ...pendingClubs.values(),
      ])
    }
    if (!remaining.length || pendingClubs.size) setEditing(false)
    return true
  }

  function confirmRemoval() {
    if (removeItems(removing, setRemovalError)) removal.current?.close()
  }

  function switchTab(next: typeof tab) {
    setTab(next)
    setSwipedId(undefined)
  }

  function changeQuantity(entry: Booking, quantity: number) {
    updateItems(
      items.map((record) =>
        record.equipmentId === entry.equipmentId ? { ...record, quantity } : record,
      ),
    )
  }

  function resolveBookings(previous: Booking[], replacements: Booking[]) {
    const previousIds = new Set(previous.map((item) => item.equipmentId))
    const booked = new Set(
      items.filter((item) => !previousIds.has(item.equipmentId)).map((item) => item.equipmentId),
    )
    if (
      replacements.some(
        (item) =>
          booked.has(item.equipmentId) ||
          getBookingBlock(item, pending, scenario, false, reservations),
      )
    )
      return false

    const updates = new Map(previous.map((item, index) => [item.equipmentId, replacements[index]]))
    const next = items.map((item) => updates.get(item.equipmentId) ?? item)
    if (!updateItems(next)) return false

    setSelected((current) => {
      const selection = new Set(current)
      previousIds.forEach((id) => selection.delete(id))
      replacements.forEach((item) => selection.add(item.equipmentId))
      return selection
    })
    setRemovalSelected((current) => new Set([...current].filter((id) => !previousIds.has(id))))
    setSwipedId(undefined)
    return true
  }

  function requestRemoval() {
    setRemovalError('')
    setRemoving(marked)
    removal.current?.showModal()
  }

  const requestCount = groupItems(chosen).size
  const headerButton = 'tap grid size-12 shrink-0 place-items-center rounded-full bg-frost'

  return (
    <div className="member-cart-r3 min-h-dvh">
      <header className="flex items-center gap-2 px-4 pt-[max(16px,env(safe-area-inset-top))] pb-1">
        <Link {...back} className={headerButton}>
          <ChevronLeft aria-hidden size={21} />
        </Link>
        <h1 className="flex-1 text-center text-2xl leading-8 font-semibold">ตะกร้ายืม</h1>
        <Link to={equipmentPath} className={headerButton} aria-label="เลือกอุปกรณ์เพิ่ม">
          <Plus aria-hidden size={21} />
        </Link>
      </header>
      <div className="grid min-w-0 gap-3 px-4 pt-2.5 pb-[calc(172px+env(safe-area-inset-bottom))]">
        <div className="flex items-center justify-between gap-3 px-1">
          <h2 className="text-[28px] leading-9 font-semibold tracking-[-.01em]">
            {cartTotal} ชิ้น<span className="font-normal text-[#64748b]"> ในตะกร้า</span>
          </h2>
          {items.length > 0 && (
            <button
              type="button"
              className="tap min-h-9 shrink-0 rounded-full bg-white px-4 text-sm font-semibold aria-pressed:bg-accent aria-pressed:text-white"
              aria-pressed={editing}
              onClick={() => {
                if (!editing) setRemovalSelected(new Set())
                setSwipedId(undefined)
                setEditing(!editing)
              }}
            >
              {editing ? 'เสร็จ' : 'แก้ไข'}
            </button>
          )}
        </div>
        <div
          className="grid grid-cols-2 gap-1 rounded-full bg-frost p-1"
          role="group"
          aria-label="กลุ่มรายการในตะกร้า"
        >
          <button
            type="button"
            className={tabClass}
            aria-pressed={tab === 'ready'}
            onClick={() => switchTab('ready')}
          >
            พร้อมส่ง{' '}
            <b className={cn(tabCount, tab === 'ready' ? 'bg-white text-accent' : 'bg-sunken')}>
              {eligible.length}
            </b>
          </button>
          <button
            type="button"
            className={tabClass}
            aria-pressed={tab === 'blocked'}
            onClick={() => switchTab('blocked')}
          >
            ต้องจัดการ{' '}
            {excluded > 0 && (
              <b
                className={cn(
                  tabCount,
                  ready ? 'bg-tone-warning-bg text-tone-warning' : 'bg-white text-accent',
                )}
              >
                {excluded}
              </b>
            )}
          </button>
        </div>
        {ready && eligible.length > 0 && (
          <p role="status" className="-mb-px px-1 text-[13px] leading-[18px] text-ink-muted">
            จาก {requestCount} ชมรม · ระบบแยกเป็น {requestCount} คำขอให้เอง
          </p>
        )}
        {!visibleItems.length && (
          <div className="grid justify-items-center gap-3 rounded-[26px] bg-white p-6 text-center">
            <p>
              {!items.length
                ? 'ยังไม่มีอุปกรณ์ในตะกร้า'
                : tab === 'ready'
                  ? 'ยังไม่มีรายการพร้อมส่ง'
                  : 'ไม่มีรายการที่ต้องจัดการ'}
            </p>
            {!items.length && (
              <Link
                to={equipmentPath}
                className="tap inline-flex min-h-11 items-center rounded-full bg-accent px-4 text-sm font-semibold text-white"
              >
                เพิ่มอุปกรณ์
              </Link>
            )}
          </div>
        )}
        {!ready &&
          visibleItems.map((entry) => (
            <CartItemRow
              key={entry.equipmentId}
              entry={entry}
              club={itemClub(entry)}
              ready={false}
              editing={editing}
              cartItems={items}
              blockFor={(booking) =>
                getBookingBlock(booking, pending, scenario, false, reservations)
              }
              onResolve={resolveBookings}
              selected={visibleSelected}
              block={blocks.get(entry.equipmentId)}
              scenario={scenario}
              reservations={reservations}
              caseQuery={caseQuery}
              updateSelection={updateSelection}
              changeQuantity={changeQuantity}
              swipeOpen={swipedId === entry.equipmentId}
              onSwipeOpenChange={(open) => setSwipedId(open ? entry.equipmentId : undefined)}
              onRemove={() => removeItems([entry])}
            />
          ))}
        {ready &&
          Array.from(groupItems(visibleItems), ([club, entries], index) => {
            const selectedCount = entries.filter((entry) =>
              visibleSelected.has(entry.equipmentId),
            ).length
            const expanded = !collapsed.has(club)
            const groupId = `member-cart-group-${index}`
            return (
              <section
                aria-label={club}
                className="member-cart-group rounded-[26px] bg-white px-4 pt-4 pb-1"
                key={club}
              >
                <div className="flex items-center gap-3 pb-[13px]">
                  <CartCheckbox
                    aria-label={`เลือกอุปกรณ์ของ ${club}`}
                    checked={selectedCount === entries.length}
                    ref={(input) => {
                      if (input)
                        input.indeterminate = selectedCount > 0 && selectedCount < entries.length
                    }}
                    onChange={(event) => updateSelection(entries, event.target.checked)}
                  />
                  <h2 className="min-w-0 flex-1">
                    <button
                      type="button"
                      className="flex w-full items-center justify-between gap-2 text-left"
                      aria-label={`รายการอุปกรณ์ของ ${club}`}
                      aria-expanded={expanded}
                      aria-controls={groupId}
                      onClick={() => toggleClub(club)}
                    >
                      <span>
                        <strong className="block font-semibold">{club}</strong>
                        <small className="mt-0.5 block text-xs text-ink-muted">
                          {entries.length} รายการพร้อมส่ง
                        </small>
                      </span>
                      <ChevronDown
                        aria-hidden
                        size={16}
                        className={expanded ? 'rotate-180 text-ink-muted' : 'text-ink-muted'}
                      />
                    </button>
                  </h2>
                </div>
                <div id={groupId} hidden={!expanded}>
                  {entries.map((entry) => (
                    <CartItemRow
                      key={entry.equipmentId}
                      entry={entry}
                      club={club}
                      ready
                      editing={editing}
                      selected={visibleSelected}
                      block={blocks.get(entry.equipmentId)}
                      scenario={scenario}
                      reservations={reservations}
                      caseQuery={caseQuery}
                      updateSelection={updateSelection}
                      changeQuantity={changeQuantity}
                      swipeOpen={swipedId === entry.equipmentId}
                      onSwipeOpenChange={(open) =>
                        setSwipedId(open ? entry.equipmentId : undefined)
                      }
                      onRemove={() => removeItems([entry])}
                    />
                  ))}
                  {entries.some(
                    (entry) => getEquipment(entry.equipmentId)?.permission === 'special',
                  ) && (
                    <p className="mb-3 flex items-start gap-2.5 rounded-[14px] bg-tone-warning-bg px-3 py-2.5 text-[13px] leading-5 text-tone-warning">
                      <Info aria-hidden size={15} className="mt-0.5 shrink-0" />
                      {club}ต้องอนุมัติพิเศษก่อน อาจขอหลักฐานกิจกรรมเพิ่ม เลยอาจรอนานกว่าปกติ
                    </p>
                  )}
                </div>
              </section>
            )
          })}
        {ready && suggestions.length > 0 && (
          <CartSuggestions
            suggestions={suggestions}
            scenario={scenario}
            reservations={reservations}
            onAdd={(booking) => {
              if (updateItems([...items, booking])) {
                setSelected((current) => new Set([...current, booking.equipmentId]))
              }
            }}
          />
        )}
        {error && (
          <p role="alert" className="rounded-2xl bg-white p-3 text-sm text-tone-danger">
            {error}
          </p>
        )}
      </div>
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 mx-auto grid max-w-[560px]">
        {removedApplications.length > 0 && (
          <div className="mb-12 grid max-h-[40dvh] gap-2 overflow-y-auto px-4">
            {removedApplications.map(({ club, title }) => (
              <div
                key={club.id}
                className="pointer-events-auto flex items-center gap-2.5 rounded-[20px] bg-white py-2.5 pr-2.5 pl-3 shadow-[0_14px_30px_#1e28642e]"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-tone-warning-bg text-tone-warning">
                  <Clock aria-hidden size={15} />
                </span>
                <div role="status" className="min-w-0 flex-1">
                  <strong className="block text-sm font-semibold">{title}</strong>
                  <p className="mt-0.5 text-xs text-ink-muted">คำขอเข้า{club.name}ยังรออยู่</p>
                </div>
                <button
                  type="button"
                  className="tap min-h-10 shrink-0 rounded-full bg-sunken px-3.5 text-xs font-semibold"
                  onClick={() => {
                    try {
                      setClubApplication(club.id, false)
                      setRemovedApplications((current) =>
                        current.filter((entry) => entry.club.id !== club.id),
                      )
                      setError('')
                    } catch {
                      setError('ยกเลิกคำขอเข้าชมรมไม่ได้ กรุณาลองอีกครั้ง')
                    }
                  }}
                >
                  ยกเลิกคำขอ
                </button>
              </div>
            ))}
          </div>
        )}
        {items.length > 0 && (
          <footer className="pointer-events-auto grid gap-3 rounded-t-[28px] bg-white px-5 pt-3.5 pb-[calc(30px+env(safe-area-inset-bottom))] shadow-[0_-8px_30px_#1e286414]">
            {editing ? (
              <div className="flex items-center justify-between gap-3">
                <label className="flex min-h-11 items-center gap-2 text-sm font-semibold">
                  <CartCheckbox
                    aria-label="เลือกทั้งหมด"
                    checked={visibleItems.length > 0 && marked.length === visibleItems.length}
                    disabled={!visibleItems.length}
                    ref={(input) => {
                      if (input)
                        input.indeterminate =
                          marked.length > 0 && marked.length < visibleItems.length
                    }}
                    onChange={(event) => updateSelection(visibleItems, event.target.checked)}
                  />
                  ทั้งหมด
                </label>
                <button
                  type="button"
                  disabled={!marked.length}
                  onClick={requestRemoval}
                  className="tap inline-flex min-h-14 items-center gap-2 rounded-full bg-[#a8231e] px-6 font-semibold text-white disabled:bg-sunken disabled:text-ink-muted"
                >
                  <Trash2 aria-hidden size={15} />
                  ลบ {marked.length} รายการ
                </button>
              </div>
            ) : (
              <>
                {ready && excluded > 0 && (
                  <button
                    type="button"
                    onClick={() => switchTab('blocked')}
                    className="tap inline-flex min-h-[30px] w-fit items-center gap-1.5 rounded-full bg-tone-warning-bg px-3 text-[13px] font-semibold text-tone-warning"
                  >
                    <Info aria-hidden size={14} />
                    อีก {excludedQuantity} ชิ้นยังส่งไม่ได้
                  </button>
                )}
                {quotaError && (
                  <p
                    id="cart-checkout-quota"
                    role="alert"
                    className="rounded-xl bg-tone-warning-bg px-3 py-2 text-[13px] leading-5 text-tone-warning"
                  >
                    {quotaError}
                    <span className="block">ลดจำนวนหรือเอาเครื่องหมายเลือกออกจากรายการของชมรมนี้</span>
                  </p>
                )}
                <div className="flex items-center justify-between gap-3.5">
                  <div className="grid min-w-0 gap-1.5">
                    <span className="text-[13px] text-ink-muted">
                      {quotaError ? 'เลือกไว้' : `พร้อมส่ง · ${requestCount} คำขอ`}
                    </span>
                    <strong className="text-2xl leading-[30px] font-semibold">{total} ชิ้น</strong>
                  </div>
                  <button
                    type="button"
                    disabled={!chosen.length || Boolean(quotaError)}
                    aria-describedby={quotaError ? 'cart-checkout-quota' : undefined}
                    onClick={openBorrowingForm}
                    className="tap flex min-h-14 shrink-0 items-center gap-3 rounded-full bg-accent pr-2 pl-[22px] font-semibold text-white disabled:bg-tone-neutral-bg disabled:text-tone-neutral"
                  >
                    ไปกรอกคำขอ
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-accent">
                      <ArrowRight aria-hidden size={18} />
                    </span>
                  </button>
                </div>
              </>
            )}
          </footer>
        )}
      </div>
      <CartRemoveDialog
        dialogRef={removal}
        count={removing.length}
        removalError={removalError}
        confirmRemoval={confirmRemoval}
      />
    </div>
  )
}
