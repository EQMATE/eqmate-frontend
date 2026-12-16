import { useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import MemberFlowHeading from '../../components/common/MemberFlowHeading'
import { readCart, writeCart } from '../../features/borrowing/booking'
import type { Booking } from '../../features/borrowing/booking'
import { groupItems, isBookingList } from '../../features/borrowing/submission'
import { readReservations, guestQuotaError, borrowingCaseQuery, currentBookingCapacity, currentBookingLimit, getBookingBlock, readBorrowingCase } from '../../features/borrowing/booking-policy'
import { getPendingRequests } from '../../features/borrowing/tracking'
import { getEquipment } from '../../features/equipment/catalog'
import addIcon from '../../assets/member/cart/add.svg'
import arrowIcon from '../../assets/member/cart/arrow.svg'
import basketIcon from '../../assets/member/cart/basket.svg'
import blockIcon from '../../assets/member/cart/block.svg'
import caretIcon from '../../assets/member/cart/caret.svg'
import clubIcon from '../../assets/member/detail/Svg1.svg'
import eligibleIcon from '../../assets/member/cart/eligible.svg'
import minusIcon from '../../assets/member/cart/minus.svg'
import plusIcon from '../../assets/member/cart/plus.svg'
import warningIcon from '../../assets/member/cart/warning.svg'

export default function CartPage() {
  const navigate = useNavigate()
  const { state } = useLocation()
  const [params] = useSearchParams()
  const scenario = readBorrowingCase(params.get('case'))
  const caseQuery = borrowingCaseQuery(scenario)
  const equipmentPath = `/member/equipment${caseQuery}`
  const pending = getPendingRequests()
  const removal = useRef<HTMLDialogElement>(null)
  const [removeId, setRemoveId] = useState('')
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
  const blocks = new Map(items.map((item) => [item.equipmentId, getBookingBlock(item, pending, scenario, false, reservations)]))
  const eligible = items.filter((item) => !blocks.get(item.equipmentId))
  const chosen = eligible.filter((item) => selected.has(item.equipmentId))
  const quotaError = guestQuotaError(chosen, reservations)
  const excluded = items.length - eligible.length
  const total = chosen.reduce((sum, item) => sum + item.quantity, 0)
  const cartTotal = items.reduce((sum, item) => sum + item.quantity, 0)
  const featuredIssue = excluded === 1 ? items.find((entry) => {
    const block = blocks.get(entry.equipmentId)
    return block?.kind === 'pending' || (block?.kind === 'stock' && block.limit > 0)
  }) : undefined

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
    const bookings = isBookingList(savedWindows) ? chosen.map((item) => {
      const window = savedWindows.find((entry) => entry.equipmentId === item.equipmentId)
      return window ? { ...item, day: window.day, start: window.start, end: window.end } : item
    }) : chosen
    navigate(`/member/borrow/form${caseQuery}`, {
      state: { items: bookings, cartItems: chosen, origin: 'cart', reviewFields: state?.reviewFields },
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
    if (updateItems(items.filter((item) => item.equipmentId !== removeId), setRemovalError)) {
      removal.current?.close()
    }
  }

  function changeQuantity(entry: Booking, quantity: number) {
    updateItems(items.map((record) => record.equipmentId === entry.equipmentId ? { ...record, quantity } : record))
  }

  function issueAction(entry: Booking) {
    const block = blocks.get(entry.equipmentId)
    if (!block || block.kind === 'permission') return null

    return <div className="member-flow-actions member-cart-stock-actions">
      {block.kind === 'stock' && (block.limit
        ? <button className="member-flow-primary" onClick={() => changeQuantity(entry, block.limit)}>ปรับจำนวนเหลือ {block.limit} ชิ้น</button>
        : <Link to={`/member/equipment/${entry.equipmentId}/availability${caseQuery}`}>เลือกเวลาใหม่</Link>)}
      {block.kind === 'pending' && <Link className="member-flow-primary" to={`/member/borrowings/${block.requestId}${caseQuery}`}>ดูคำขอ {block.requestId}</Link>}
      {block.kind === 'score' && <Link to={`/member/reliability-score${caseQuery}`}>ดูคะแนนและข้อจำกัด</Link>}
    </div>
  }

  return (
    <div className="member-cart-page">
      <MemberFlowHeading
        title="ตะกร้ายืม"
        backTo={equipmentPath}
        backLabel="กลับไปหน้าอุปกรณ์"
        actions={
          <div className="member-cart-header-actions">
            {!!items.length && <button type="button" aria-pressed={editing} onClick={() => setEditing(!editing)}>{editing ? 'เสร็จสิ้น' : 'แก้ไข'}</button>}
            <span className="member-cart-count" role="img" aria-label={`ในตะกร้า ${cartTotal} ชิ้น`}><img src={basketIcon} alt="" />{cartTotal}</span>
          </div>
        }
      />
      <div className="member-booking-content member-cart-content">
        <div className="member-cart-overview">
          <span role="status">เลือกแล้ว {chosen.length} รายการ · {total} ชิ้น</span>
          <Link to={equipmentPath}><img src={addIcon} alt="" /> เพิ่มอุปกรณ์</Link>
        </div>
        {!items.length && <p className="member-catalog-empty">ยังไม่มีอุปกรณ์ในตะกร้า</p>}
        {!!excluded && <section className="member-booking-panel member-cart-warning" role="status">
          <span><img src={warningIcon} alt="" /></span>
          <div><h2>มี {excluded} รายการที่ต้องจัดการ</h2><p>รายการที่ไม่ผ่านเงื่อนไขจะยังอยู่ในตะกร้า แต่ระบบจะไม่เลือกนำไปส่งคำขอ</p></div>
        </section>}
        {Array.from(groupItems(items), ([club, entries], index) => {
          const availableEntries = entries.filter((entry) => !blocks.get(entry.equipmentId))
          const selectedCount = availableEntries.filter((entry) => selected.has(entry.equipmentId)).length
          const expanded = !collapsed.has(club)
          const groupId = `member-cart-group-${index}`
          return (
            <section className="member-booking-panel member-cart-group" key={club}>
              <div className="member-cart-group-header">
                <input
                  type="checkbox"
                  aria-label={`เลือกอุปกรณ์ของ ${club}`}
                  checked={selectedCount > 0 && selectedCount === availableEntries.length}
                  disabled={!availableEntries.length}
                  ref={(input) => { if (input) input.indeterminate = selectedCount > 0 && selectedCount < availableEntries.length }}
                  onChange={(event) => updateSelection(availableEntries, event.target.checked)}
                />
                <h2><img src={clubIcon} alt="" /><strong>{club}</strong><small>{entries.length} รายการ</small></h2>
                <button type="button" className="member-cart-group-toggle" aria-label={`รายการอุปกรณ์ของ ${club}`} aria-expanded={expanded} aria-controls={groupId} onClick={() => toggleClub(club)}>
                  <img src={arrowIcon} alt="" />
                </button>
              </div>
              <div id={groupId} hidden={!expanded}>
                {entries.map((entry) => {
                  const item = getEquipment(entry.equipmentId)
                  if (!item) return null
                  const limit = currentBookingLimit(entry, scenario, false, reservations)
                  const block = blocks.get(item.id)
                  const available = currentBookingCapacity(entry, scenario, false, reservations)
                  const status = block?.kind === 'stock' && item.available === 0 ? item.status
                    : block?.label ?? (item.permission === 'special' ? 'ต้องรออนุมัติพิเศษ' : 'มีสิทธิ์ยืม')
                  return (
                    <article className="member-cart-item" key={item.id}>
                      <div className="member-booking-item member-cart-item-main">
                        <input type="checkbox" aria-label={`เลือก ${item.name}`} disabled={Boolean(block)} checked={!block && selected.has(item.id)} onChange={(event) => updateSelection([entry], event.target.checked)} />
                        <img src={item.image} alt="" />
                        <div className="member-cart-item-meta">
                          <h3>{item.name}</h3>
                          <p>#{item.id}</p>
                          <p>พร้อมใช้ {available}/{item.total} ชิ้น</p>
                          <strong className={`member-cart-item-status ${block || item.permission === 'special' ? 'member-cart-block' : 'member-permission'}`}>
                            <img src={block || item.permission === 'special' ? blockIcon : eligibleIcon} alt="" />{status}
                          </strong>
                        </div>
                      </div>
                      <div className="member-cart-item-controls">
                        <div><span>จำนวนที่ต้องการยืม:</span> <strong>สูงสุด {limit} ชิ้น</strong></div>
                        <div className="member-cart-stepper">
                          <button type="button" aria-label={`ลดจำนวน ${item.name}`} disabled={entry.quantity <= 1} onClick={() => changeQuantity(entry, entry.quantity - 1)}><img src={minusIcon} alt="" /></button>
                          <output>{entry.quantity}</output>
                          <button type="button" aria-label={`เพิ่มจำนวน ${item.name}`} disabled={entry.quantity >= limit} onClick={() => changeQuantity(entry, entry.quantity + 1)}><img src={plusIcon} alt="" /></button>
                        </div>
                      </div>
                      <details>
                        <summary>ดูเงื่อนไข <img src={caretIcon} alt="" /></summary>
                        <p>{entry.day} พ.ย. 2026 · {entry.start}–{entry.end}</p>
                        {item.permission === 'special' && <p>ต้องผ่านการอนุมัติพิเศษจากผู้ดูแลชมรม</p>}
                        {item.permission === 'members-only' && <p>ต้องเข้าร่วมชมรมและได้รับการอนุมัติสมาชิกก่อน</p>}
                      </details>
                      {featuredIssue !== entry && issueAction(entry)}
                      {editing && <button className="member-cart-remove" type="button" onClick={() => { setRemovalError(''); setRemoveId(item.id); removal.current?.showModal() }}>นำออก</button>}
                    </article>
                  )
                })}
              </div>
            </section>
          )
        })}
        {featuredIssue && issueAction(featuredIssue)}
        {quotaError && <p role="alert">{quotaError}</p>}
        {error && <p role="alert">{error}</p>}
      </div>
      {!!items.length && (
        <div className="member-cart-footer">
          <label><input
            type="checkbox"
            checked={eligible.length > 0 && chosen.length === eligible.length}
            disabled={!eligible.length}
            ref={(input) => { if (input) input.indeterminate = chosen.length > 0 && chosen.length < eligible.length }}
            onChange={(event) => updateSelection(eligible, event.target.checked)}
          /> ทั้งหมด</label>
          <div className="member-cart-footer-total"><small>เลือก {chosen.length} รายการ</small><strong>{total} ชิ้น</strong></div>
          <button className="member-flow-primary" disabled={!chosen.length || Boolean(quotaError)} onClick={openBorrowingForm}>ดำเนินการยืม{total > 1 ? ` (${total})` : ''}</button>
        </div>
      )}
      <dialog ref={removal} className="member-request-dialog" aria-labelledby="cart-remove-title">
        <h2 id="cart-remove-title">ลบรายการที่เลือก?</h2>
        <p>ต้องการนำ 1 รายการออกจากตะกร้าใช่ไหม?</p>
        {removalError && <p role="alert">{removalError}</p>}
        <form method="dialog" className="member-flow-actions">
          <button>ยกเลิก</button>
          <button type="button" className="member-danger-button" onClick={confirmRemoval}>ยืนยันลบ</button>
        </form>
      </dialog>
    </div>
  )
}
