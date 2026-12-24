import { useMemberBack } from '../../utils/useMemberBack'
import MemberOriginLink from '../../components/member/MemberOriginLink'
import { useRef, useState, type ComponentProps } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { readCart, writeCart } from '../../features/borrowing/booking'
import type { Booking } from '../../features/borrowing/booking'
import { groupItems, isBookingList, itemClub } from '../../features/borrowing/submission'
import {
  readReservations,
  guestQuotaError,
  borrowingCaseQuery,
  currentBookingCapacity,
  currentBookingLimit,
  getBookingBlock,
  readBorrowingCase,
} from '../../features/borrowing/booking-policy'
import { getPendingRequests } from '../../features/borrowing/tracking'
import { clubs } from '../../features/clubs/club-directory'
import {
  getEquipment,
  searchableEquipment,
  photographyClub,
} from '../../features/equipment/catalog'
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronLeft,
  Clock,
  Info,
  Minus,
  Plus,
  Trash2,
} from 'lucide-react'
import { cn } from '../../utils/cn'
import camera from '../../assets/member/account/club-camera.svg'
import lens from '../../assets/member/cart/lens.svg'
import battery from '../../assets/member/cart/battery.svg'
import memory from '../../assets/member/cart/memory.svg'
import tripod from '../../assets/member/cart/tripod.svg'

const cartIllustrations: Record<string, string> = {
  'EQ-CAM-108': camera,
  'EQ-CAM-110': camera,
  'EQ-LEN-205': lens,
  'EQ-CAM-442': battery,
  'EQ-SD-005': memory,
  'EQ-TRI-102': tripod,
}
const tabClass =
  'tap flex min-h-11 items-center justify-center gap-1.5 rounded-full text-sm font-semibold aria-pressed:bg-accent aria-pressed:text-white'
const tabCount =
  'inline-flex h-[22px] min-w-[22px] items-center justify-center rounded-full px-1.5 text-xs'
const stepperButton =
  'tap grid size-11 place-items-center rounded-full bg-white disabled:bg-transparent disabled:text-[#a9afbf]'

function CartCheckbox(props: ComponentProps<'input'>) {
  return (
    <span className="relative grid size-6 shrink-0 place-items-center">
      <input
        {...props}
        type="checkbox"
        className="peer absolute inset-0 size-6 cursor-pointer opacity-0"
      />
      <span
        aria-hidden
        className="pointer-events-none grid size-6 place-items-center rounded-[8px] border-2 border-[#e3e7f1] bg-white text-transparent peer-checked:border-accent peer-checked:bg-accent peer-checked:text-white peer-indeterminate:border-accent peer-indeterminate:bg-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent"
      >
        <Check size={14} strokeWidth={3.2} />
      </span>
      <span
        aria-hidden
        className="pointer-events-none absolute hidden h-0.5 w-2 rounded bg-white peer-indeterminate:block"
      />
    </span>
  )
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
  const [removeId, setRemoveId] = useState('')
  const [tab, setTab] = useState<'ready' | 'blocked'>('ready')
  const [editing, setEditing] = useState(false)
  const [collapsed, setCollapsed] = useState(() => new Set<string>())
  const [items, setItems] = useState(readCart)
  const [selected, setSelected] = useState(() => {
    const previous: unknown = state?.items
    return new Set((isBookingList(previous) ? previous : items).map((item) => item.equipmentId))
  })
  const [error, setError] = useState('')
  const [removalError, setRemovalError] = useState('')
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
  const total = chosen.reduce((sum, item) => sum + item.quantity, 0)
  const cartTotal = items.reduce((sum, item) => sum + item.quantity, 0)
  const visibleItems =
    tab === 'ready' ? eligible : items.filter((item) => blocks.get(item.equipmentId))

  const suggestions = searchableEquipment
    .flatMap((equipment) => {
      if (items.some((entry) => entry.equipmentId === equipment.id)) return []
      const club = equipment.club ?? photographyClub
      const existing = eligible.find((entry) => itemClub(entry) === club)
      if (!existing) return []
      const booking = {
        equipmentId: equipment.id,
        day: existing.day,
        start: existing.start,
        end: existing.end,
        quantity: 1,
      }
      if (getBookingBlock(booking, pending, scenario, false, reservations)) return []
      return [{ equipment, booking }]
    })
    .slice(0, 3)

  function updateSelection(entries: Booking[], checked: boolean) {
    setSelected((current) => {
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
    const bookings = isBookingList(savedWindows)
      ? chosen.map((item) => {
          const window = savedWindows.find((entry) => entry.equipmentId === item.equipmentId)
          return window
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

  function confirmRemoval() {
    if (
      updateItems(
        items.filter((item) => item.equipmentId !== removeId),
        setRemovalError,
      )
    ) {
      removal.current?.close()
    }
  }

  function changeQuantity(entry: Booking, quantity: number) {
    updateItems(
      items.map((record) =>
        record.equipmentId === entry.equipmentId ? { ...record, quantity } : record,
      ),
    )
  }

  function issueAction(entry: Booking) {
    const block = blocks.get(entry.equipmentId)
    if (!block) return null
    if (block.kind === 'permission') {
      const club = clubs.find((candidate) => candidate.name === itemClub(entry))
      return club && getEquipment(entry.equipmentId)?.permission === 'members-only' ? (
        <MemberOriginLink
          className="inline-flex min-h-12 items-center text-indigo-700"
          to={`/member/clubs/${club.id}`}
        >
          ดูวิธีเป็นสมาชิก
        </MemberOriginLink>
      ) : (
        <MemberOriginLink
          className="inline-flex min-h-12 items-center text-indigo-700"
          to={`/member/equipment/${entry.equipmentId}/availability${caseQuery}`}
        >
          เลือกช่วงเวลาใหม่
        </MemberOriginLink>
      )
    }

    return (
      <div className="member-flow-actions member-cart-stock-actions">
        {block.kind === 'stock' &&
          (block.limit ? (
            <button
              className="member-flow-primary"
              onClick={() => changeQuantity(entry, block.limit)}
            >
              ปรับจำนวนเหลือ {block.limit} ชิ้น
            </button>
          ) : (
            <MemberOriginLink
              to={`/member/equipment/${entry.equipmentId}/availability${caseQuery}`}
            >
              เลือกเวลาใหม่
            </MemberOriginLink>
          ))}
        {block.kind === 'pending' && (
          <Link
            className="member-flow-primary"
            to={`/member/borrowings/${block.requestId}${caseQuery}`}
          >
            ดูคำขอ {block.requestId}
          </Link>
        )}
        {block.kind === 'score' && (
          <MemberOriginLink to={`/member/reliability-score${caseQuery}`}>
            ดูคะแนนและข้อจำกัด
          </MemberOriginLink>
        )}
      </div>
    )
  }

  const requestCount = groupItems(chosen).size
  const headerButton = 'tap grid size-12 shrink-0 place-items-center rounded-full bg-frost'

  return (
    <div className="min-h-dvh">
      <header className="flex items-center gap-2 px-4 pt-[max(16px,env(safe-area-inset-top))] pb-1">
        <Link {...back} className={headerButton}>
          <ChevronLeft aria-hidden size={21} />
        </Link>
        <h1 className="flex-1 text-center text-2xl leading-8 font-semibold">ตะกร้ายืม</h1>
        <Link to={equipmentPath} className={headerButton} aria-label="เลือกอุปกรณ์เพิ่ม">
          <Plus aria-hidden size={21} />
        </Link>
      </header>
      <div className="grid min-w-0 gap-3 px-4 pt-2.5 pb-[140px]">
        <h2 className="px-1 text-[28px] leading-9 font-semibold tracking-[-.01em]">
          {cartTotal} ชิ้น<span className="font-normal text-[#64748b]"> ในตะกร้า</span>
        </h2>
        <div
          className="grid grid-cols-2 gap-1 rounded-full bg-frost p-1"
          role="group"
          aria-label="กลุ่มรายการในตะกร้า"
        >
          <button
            type="button"
            className={tabClass}
            aria-pressed={tab === 'ready'}
            onClick={() => setTab('ready')}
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
            onClick={() => setTab('blocked')}
          >
            ต้องจัดการ{' '}
            <b
              className={cn(
                tabCount,
                tab === 'blocked' ? 'bg-white text-accent' : 'bg-tone-warning-bg text-tone-warning',
              )}
            >
              {excluded}
            </b>
          </button>
        </div>
        {!!items.length && (
          <div className="flex min-h-[18px] flex-wrap items-center justify-between gap-x-2 px-1 text-[13px] leading-[18px] text-ink-muted">
            <span role="status">
              {tab === 'ready'
                ? `จาก ${requestCount} ชมรม · ระบบแยกเป็น ${requestCount} คำขอให้เอง`
                : `${excluded} รายการที่ต้องจัดการก่อนส่งคำขอ`}
            </span>
            {tab === 'ready' && (
              <button
                type="button"
                className="relative font-semibold text-accent-strong after:absolute after:-inset-y-2.5 after:inset-x-0"
                aria-pressed={editing}
                onClick={() => setEditing(!editing)}
              >
                {editing ? 'เสร็จสิ้น' : 'แก้ไข'}
              </button>
            )}
          </div>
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
        {tab === 'ready' && editing && !!eligible.length && (
          <label className="flex items-center gap-3 px-1 text-sm">
            <CartCheckbox
              aria-label="เลือกทั้งหมด"
              checked={chosen.length === eligible.length}
              ref={(input) => {
                if (input)
                  input.indeterminate = chosen.length > 0 && chosen.length < eligible.length
              }}
              onChange={(event) => updateSelection(eligible, event.target.checked)}
            />
            เลือกทั้งหมด
          </label>
        )}
        {Array.from(groupItems(visibleItems), ([club, entries], index) => {
          const ready = tab === 'ready'
          const selectedCount = entries.filter((entry) => selected.has(entry.equipmentId)).length
          const expanded = !collapsed.has(club) || !ready
          const groupId = `member-cart-group-${index}`
          return (
            <section
              aria-label={club}
              className="rounded-[26px] bg-white px-4 pt-3.5 pb-1"
              key={club}
            >
              {ready && (
                <div className="flex items-center gap-3 pb-2.5">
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
                        <small className="block text-xs text-ink-muted">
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
              )}
              <div id={groupId} hidden={!expanded}>
                {entries.map((entry) => {
                  const item = getEquipment(entry.equipmentId)
                  if (!item) return null
                  const limit = currentBookingLimit(entry, scenario, false, reservations)
                  const block = blocks.get(item.id)
                  const available = currentBookingCapacity(entry, scenario, false, reservations)
                  const special = item.permission === 'special'
                  const status =
                    block?.kind === 'stock' && item.available === 0
                      ? item.status
                      : (block?.label ?? (special ? 'ต้องรออนุมัติพิเศษ' : 'คุณมีสิทธิ์ยืม'))
                  const StatusIcon = block || special ? Clock : Check
                  const remove = () => {
                    setRemovalError('')
                    setRemoveId(item.id)
                    removal.current?.showModal()
                  }

                  return (
                    <article
                      className={cn(
                        'grid gap-2 py-3',
                        ready
                          ? 'border-t border-[#e3e7f1]'
                          : 'not-first:border-t not-first:border-[#e3e7f1]',
                      )}
                      key={item.id}
                    >
                      <div
                        className={cn(
                          'grid items-start gap-x-3',
                          ready
                            ? 'grid-cols-[24px_64px_minmax(0,1fr)]'
                            : 'grid-cols-[64px_minmax(0,1fr)]',
                        )}
                      >
                        {ready && (
                          <div className="mt-5">
                            <CartCheckbox
                              aria-label={`เลือก ${item.name}`}
                              checked={selected.has(item.id)}
                              onChange={(event) => updateSelection([entry], event.target.checked)}
                            />
                          </div>
                        )}
                        <div className="grid size-16 place-items-center rounded-2xl bg-sunken">
                          <img
                            src={cartIllustrations[item.id] ?? item.image}
                            alt=""
                            className="size-[54px] object-contain mix-blend-multiply"
                          />
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-[15px] leading-[21px] font-semibold">{item.name}</h3>
                          <p className="mt-1 text-xs leading-[17px] text-ink-muted">
                            {ready ? `#${item.id}` : club} · ว่าง {available}/{item.total}
                          </p>
                          <details className="mt-1">
                            <summary
                              className={cn(
                                'inline-flex min-h-[22px] cursor-pointer list-none items-center gap-1 rounded-full px-2 text-[11px] font-semibold [&::-webkit-details-marker]:hidden',
                                block || special
                                  ? 'bg-tone-warning-bg text-tone-warning'
                                  : 'bg-tone-success-bg text-tone-success',
                              )}
                            >
                              <StatusIcon aria-hidden size={12} className="shrink-0" />
                              {status}
                            </summary>
                            <p className="mt-1 text-xs text-ink-muted">
                              {entry.day} พ.ย. 2026 · {entry.start}–{entry.end}
                            </p>
                            {special && (
                              <p className="text-xs text-ink-muted">ต้องผ่านการอนุมัติพิเศษจากผู้ดูแลชมรม</p>
                            )}
                            {item.permission === 'members-only' && (
                              <p className="text-xs text-ink-muted">
                                ต้องเข้าร่วมชมรมและได้รับการอนุมัติสมาชิกก่อน
                              </p>
                            )}
                          </details>
                        </div>
                      </div>
                      {ready && (
                        <div className="flex flex-wrap items-center justify-end gap-x-2 gap-y-1 pl-9 min-[375px]:pl-28">
                          <span className="mr-auto text-xs text-ink-muted">ยืมได้สูงสุด {limit}</span>
                          <div className="flex shrink-0 items-center rounded-full bg-sunken p-[3px]">
                            <button
                              type="button"
                              className={stepperButton}
                              aria-label={`ลดจำนวน ${item.name}`}
                              disabled={entry.quantity <= 1}
                              onClick={() => changeQuantity(entry, entry.quantity - 1)}
                            >
                              <Minus aria-hidden size={16} />
                            </button>
                            <output className="min-w-7 text-center text-[15px] font-semibold">
                              {entry.quantity}
                            </output>
                            <button
                              type="button"
                              className={stepperButton}
                              aria-label={`เพิ่มจำนวน ${item.name}`}
                              disabled={entry.quantity >= limit}
                              onClick={() => changeQuantity(entry, entry.quantity + 1)}
                            >
                              <Plus aria-hidden size={16} />
                            </button>
                          </div>
                        </div>
                      )}
                      {block && (
                        <p className="rounded-[14px] bg-sunken px-3 py-2.5 text-[13px] leading-5 text-ink-muted">
                          {block.label}
                        </p>
                      )}
                      {(editing || !ready) && (
                        <div className="flex flex-wrap items-center justify-end gap-2">
                          {issueAction(entry)}
                          <button
                            type="button"
                            className="tap inline-flex min-h-11 items-center gap-1.5 rounded-full bg-sunken px-4 text-sm font-semibold"
                            onClick={remove}
                          >
                            <Trash2 aria-hidden size={16} />
                            นำออก
                          </button>
                        </div>
                      )}
                    </article>
                  )
                })}
                {ready &&
                  entries.some(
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
        {tab === 'ready' && suggestions.length > 0 && (
          <section aria-labelledby="cart-pair-title" className="mt-1 grid min-w-0 gap-2">
            <div className="px-1">
              <h2 id="cart-pair-title" className="text-[17px] leading-6 font-semibold">
                มักยืมคู่กับ
              </h2>
              <p className="text-xs leading-[18px] text-ink-muted">
                จากชมรมในตะกร้า · กดเพิ่มแล้วจะรวมไปในคำขอเดียวกัน
              </p>
            </div>
            <div className="-mx-4 flex min-w-0 gap-2 overflow-x-auto overscroll-x-contain px-4 pb-1">
              {suggestions.map(({ equipment, booking }) => (
                <article
                  key={equipment.id}
                  className="flex w-[148px] shrink-0 flex-col gap-1.5 rounded-[22px] bg-white p-2.5"
                >
                  <div className="grid h-20 place-items-center rounded-2xl bg-sunken">
                    <img
                      className="size-[62px] object-contain mix-blend-multiply"
                      src={cartIllustrations[equipment.id] ?? equipment.image}
                      alt=""
                    />
                  </div>
                  <h3 className="flex-1 text-sm leading-5 font-semibold">{equipment.name}</h3>
                  <p className="text-xs text-ink-muted">
                    ว่าง {currentBookingCapacity(booking, scenario, false, reservations)}/
                    {equipment.total}
                  </p>
                  <button
                    type="button"
                    className="tap mt-1 inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-accent text-sm font-semibold text-white"
                    aria-label={`เพิ่ม ${equipment.name} ลงตะกร้า`}
                    onClick={() => {
                      if (updateItems([...items, booking])) updateSelection([booking], true)
                    }}
                  >
                    <Plus aria-hidden size={14} />
                    เพิ่ม
                  </button>
                </article>
              ))}
            </div>
          </section>
        )}
        {quotaError && (
          <p role="alert" className="rounded-2xl bg-white p-3 text-sm text-tone-danger">
            {quotaError}
          </p>
        )}
        {error && (
          <p role="alert" className="rounded-2xl bg-white p-3 text-sm text-tone-danger">
            {error}
          </p>
        )}
      </div>
      {!!items.length && tab === 'ready' && (
        <footer className="pointer-events-none fixed inset-x-0 bottom-0 z-30 mx-auto grid max-w-[560px] gap-2 px-4 pb-[calc(24px+env(safe-area-inset-bottom))]">
          <button
            type="button"
            disabled={!chosen.length || Boolean(quotaError)}
            onClick={openBorrowingForm}
            className="tap pointer-events-auto flex min-h-12 items-center justify-between gap-2 rounded-full bg-accent pr-1.5 pl-[22px] text-left text-white shadow-dock disabled:bg-tone-neutral-bg disabled:text-tone-neutral"
          >
            <span className="grid">
              <span className="text-xs opacity-75">
                {total} ชิ้น · {requestCount} คำขอ
              </span>
              <strong className="font-semibold">ไปกรอกคำขอ</strong>
            </span>
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-white text-accent">
              <ArrowRight aria-hidden size={18} />
            </span>
          </button>
        </footer>
      )}
      <dialog ref={removal} className="member-request-dialog" aria-labelledby="cart-remove-title">
        <h2 id="cart-remove-title">ลบรายการที่เลือก?</h2>
        <p>ต้องการนำ 1 รายการออกจากตะกร้าใช่ไหม?</p>
        {removalError && <p role="alert">{removalError}</p>}
        <form method="dialog" className="member-flow-actions">
          <button>ยกเลิก</button>
          <button type="button" className="member-danger-button" onClick={confirmRemoval}>
            ยืนยันลบ
          </button>
        </form>
      </dialog>
    </div>
  )
}
