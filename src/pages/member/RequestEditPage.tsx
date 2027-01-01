import { hasAppBackEntry } from '../../utils/useMemberBack'
import StatusBadge from '../../components/member/StatusBadge'
import { useRef, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import MemberFlowHeading from '../../components/common/MemberFlowHeading'
import BookingWindowPanel from '../../components/member/cart-form/BookingWindowPanel'
import type { BookingBlock, BookingWindow } from '../../components/member/cart-form/shared'
import BookingSchedule from '../../features/borrowing/components/BookingSchedule'
import RequestCard, { RequestLocation } from '../../features/borrowing/components/RequestCard'
import PartialApproval from '../../features/borrowing/components/PartialApproval'
import { equipmentQuantityError } from '../../features/borrowing/booking'
import {
  durationError,
  readReservations,
  reservationCapacity,
} from '../../features/borrowing/booking-policy'
import { editBookingLimit, type Booking } from '../../features/borrowing/booking'
import {
  readRequestChanges,
  RequestStateChangedError,
  saveRequestChange,
} from '../../features/borrowing/request-changes'
import {
  canChangeRequest,
  approvedQuantity,
  formatRequestPeriod,
  getActivities,
  getRequestLocation,
  partialChoiceDeadline,
} from '../../features/borrowing/tracking'
import type { TrackedRequest } from '../../features/borrowing/tracking'
import { getEquipment } from '../../features/equipment/catalog'

export default function RequestEditPage({ reduce = false }: { reduce?: boolean }) {
  const { requestId } = useParams()
  const { state } = useLocation()
  const activity = getActivities(true).find((entry) =>
    entry.requests.some((request) => request.id === requestId),
  )
  const request = activity?.requests.find((entry) => entry.id === requestId)
  if (activity && request?.status === 'อนุมัติบางส่วน') {
    const deadline = partialChoiceDeadline(request)
    return reduce && deadline !== undefined ? (
      <PartialApproval
        request={request}
        activityTitle={activity.title}
        backTo="/member/borrowings"
        deadline={deadline}
        sheet="reduce"
      />
    ) : (
      <Navigate to={`/member/borrowings/${request.id}`} replace state={state} />
    )
  }
  const canEdit = request && canChangeRequest(request)
  if (!activity || !request || !canEdit || (reduce && approvedQuantity(request) < 2)) {
    return (
      <section className="member-booking-content">
        <h1>ไม่สามารถแก้ไขคำขอนี้ได้</h1>
        <p>แก้ไขหรือลดจำนวนได้ก่อนนัดรับอย่างน้อย 1 วัน และก่อนส่งหลักฐานรับเท่านั้น</p>
        <Link to={`/member/borrowings/${requestId ?? ''}`}>กลับไปที่คำขอ</Link>
      </section>
    )
  }
  const relatedId = activity.requests.find((entry) => entry.id !== request.id)?.id
  return (
    <RequestEditor
      key={`${request.id}-${reduce}`}
      activityTitle={activity.title}
      relatedId={relatedId}
      originalPurpose={request.purpose ?? activity.reason ?? ''}
      request={request}
      reduce={reduce}
    />
  )
}

function RequestEditor({
  activityTitle,
  originalPurpose,
  relatedId,
  request,
  reduce,
}: {
  activityTitle: string
  originalPurpose: string
  relatedId?: string
  request: TrackedRequest
  reduce: boolean
}) {
  const navigate = useNavigate()
  const first = request.items[0]
  const backTo = `/member/borrowings/${request.id}`
  const [leaveTo, setLeaveTo] = useState<string | -1>(backTo)
  const [day, setDay] = useState(first.day)
  const [returnDay, setReturnDay] = useState(request.returnDay ?? first.day)
  const [draftPickup, setDraftPickup] = useState<number>()
  const [start, setStart] = useState(first.start)
  const [end, setEnd] = useState(first.end)
  const [quantities, setQuantities] = useState(
    () =>
      request.approved ??
      Object.fromEntries(request.items.map((item) => [item.equipmentId, item.quantity])),
  )
  const [selectedItem, setSelectedItem] = useState(
    () =>
      request.items.findLast((item) => (request.approved?.[item.equipmentId] ?? 0) > 0) ?? first,
  )
  const selectedId = selectedItem.equipmentId
  const selectedCount = quantities[selectedId] ?? 0
  const approvedCount = request.approved?.[selectedId] ?? 0
  const [purpose, setPurpose] = useState(originalPurpose)
  const [reviewing, setReviewing] = useState(false)
  const [error, setError] = useState('')
  const [revision] = useState(() => readRequestChanges()[request.id]?.length ?? 0)
  const [dialogCase, setDialogCase] = useState<'discard' | 'stock' | 'changed'>('discard')
  const dialog = useRef<HTMLDialogElement>(null)
  const previousQuantity = approvedQuantity(request)
  const requested = request.items.reduce((total, item) => total + item.quantity, 0)
  const quantity = Object.values(quantities).reduce((sum, value) => sum + value, 0)
  const pending = !reduce && !request.approved
  const editingPending = pending && !reviewing
  const quantityChanged =
    pending && request.items.some((item) => quantities[item.equipmentId] !== item.quantity)
  const purposeChanged = pending && purpose.trim() !== originalPurpose.trim()
  const editedItems = request.items.map((item) => ({
    ...item,
    day,
    start,
    end,
    quantity: pending ? quantities[item.equipmentId] : item.quantity,
  }))
  const changed = reduce
    ? quantity !== previousQuantity
    : day !== first.day ||
      returnDay !== (request.returnDay ?? first.day) ||
      start !== first.start ||
      end !== first.end ||
      quantityChanged ||
      purposeChanged
  const valid =
    changed &&
    (reduce
      ? quantity > 0 && quantity < previousQuantity
      : draftPickup === undefined &&
        returnDay >= day &&
        (returnDay > day || end > start) &&
        (!purposeChanged || purpose.trim().length >= 10))
  const reservations = readReservations(request.id)
  const editTitle = reduce ? 'ลดจำนวนอุปกรณ์' : pending ? 'แก้ไขคำขอยืม' : 'แก้ไขวันเวลาคำขอยืม'
  const reviewTitle = reduce && !reviewing ? 'ตรวจทานการลดจำนวน' : 'ตรวจทานการแก้ไข'
  const confirmLabel = reduce ? 'ยืนยันลดจำนวน' : 'ยืนยันบันทึกการแก้ไข'

  function showDialog(nextCase: typeof dialogCase) {
    setDialogCase(nextCase)
    dialog.current?.showModal()
  }

  function leave(destination: string | -1) {
    if (changed) {
      setLeaveTo(destination)
      showDialog('discard')
    } else if (destination === -1) navigate(-1)
    else navigate(destination)
  }

  function hasCapacity(pickupDay: number, dueDay: number) {
    return request.items.every((item) => {
      const needed = request.approved
        ? (request.approved[item.equipmentId] ?? 0)
        : quantities[item.equipmentId]
      return needed <= availableForItem(item, pickupDay, dueDay)
    })
  }

  function availableForItem(item: Booking, pickupDay: number, dueDay: number) {
    const available = (date: number) => {
      const capacity = reservationCapacity(
        {
          ...item,
          day: date,
          start: date === pickupDay ? start : '00:00',
          end: date === dueDay ? end : '24:00',
        },
        reservations,
      )
      return pending ? Math.min(capacity, editBookingLimit(request.id, item, date)) : capacity
    }
    let count = available(pickupDay)
    for (let date = pickupDay + 1; date <= dueDay; date++) count = Math.min(count, available(date))
    return count
  }

  const windowItems = editedItems
    .map((item) => ({
      ...item,
      returnDay,
      quantity: (request.approved ?? quantities)[item.equipmentId] ?? 0,
    }))
    .filter((item) => item.quantity > 0)
  const windowAvailable = Math.min(
    ...windowItems.map((item) => availableForItem(item, day, returnDay)),
  )

  function blockFor(item: Booking): BookingBlock | undefined {
    const dueDay = item.returnDay ?? item.day
    const duration = durationError(item, dueDay)
    if (duration) return { kind: 'permission', label: duration }
    const limit = availableForItem(item, item.day, dueDay)
    if (limit < item.quantity) return { kind: 'stock', label: 'ไม่มีอุปกรณ์ว่าง', limit }
  }

  function updateWindow(change: Partial<BookingWindow>) {
    if (change.day !== undefined) setDay(change.day)
    if (change.returnDay !== undefined) setReturnDay(change.returnDay)
    if (change.start !== undefined) setStart(change.start)
    if (change.end !== undefined) setEnd(change.end)
  }

  const windowPanel = (
    <BookingWindowPanel
      editing={windowItems}
      scope={request.club}
      draftPickup={draftPickup}
      onDraftPickup={setDraftPickup}
      onChange={updateWindow}
      blockFor={blockFor}
      capacityFor={(item) => availableForItem(item, item.day, item.returnDay ?? item.day)}
      footer={
        <>
          {draftPickup === undefined && (
            <small role="status">
              {formatRequestPeriod({ day, start, returnDay, end })} ·{' '}
              {windowAvailable ? `ว่าง ${windowAvailable} ชิ้น` : 'ไม่มีอุปกรณ์ว่าง'}
            </small>
          )}
          <RequestLocation location={getRequestLocation(request)} />
        </>
      }
    />
  )

  function advance() {
    if (!valid) return
    setError('')
    if ((readRequestChanges()[request.id]?.length ?? 0) !== revision) {
      showDialog('changed')
      return
    }
    if (!reduce) {
      const selected = editedItems.map((item) => ({
        ...item,
        quantity: quantities[item.equipmentId] ?? 0,
      }))
      const problem =
        selected.map((item) => durationError(item, returnDay)).find(Boolean) ??
        selected.map(equipmentQuantityError).find(Boolean)
      if (problem) {
        setError(problem)
        return
      }
    }
    if (!reduce && !hasCapacity(day, returnDay)) {
      setReviewing(false)
      showDialog('stock')
      return
    }
    if (!reviewing) {
      setReviewing(true)
      return
    }
    try {
      saveRequestChange(
        request.id,
        reduce
          ? { kind: 'reduce', quantities }
          : {
              kind: 'edit',
              day,
              start,
              returnDay,
              end,
              ...(quantityChanged && { quantities }),
              ...(purposeChanged && { purpose: purpose.trim() }),
            },
        revision,
      )
      navigate(backTo, { replace: true })
    } catch (failure) {
      if (failure instanceof RequestStateChangedError) showDialog('changed')
      else setError('บันทึกการแก้ไขไม่ได้ กรุณาลองอีกครั้ง')
    }
  }

  return (
    <>
      <MemberFlowHeading
        title={reviewing ? reviewTitle : editTitle}
        backTo={backTo}
        backLabel="กลับไปที่คำขอ"
        onBack={() => leave(hasAppBackEntry() ? -1 : backTo)}
      />
      <form
        className="member-booking-content member-request-editor"
        data-edit-review={reviewing}
        data-pending-edit={editingPending || undefined}
        data-reduce={reduce || undefined}
        onSubmit={(event) => {
          event.preventDefault()
          advance()
        }}
      >
        {editingPending ? (
          <section className="member-booking-panel member-pending-edit-summary">
            <h2>คำขอ {request.id}</h2>
            <strong>{request.club}</strong>
            {request.items.map((item) => (
              <p className="member-pending-edit-item" key={item.equipmentId}>
                <span>
                  {getEquipment(item.equipmentId)?.name ?? item.equipmentId} · #{item.equipmentId}
                </span>
                <b>{quantities[item.equipmentId]} ชิ้น</b>
              </p>
            ))}
            <p className="member-pending-edit-scope">
              แก้เฉพาะ {request.id}
              {relatedId && ` · ${relatedId} ไม่เปลี่ยน`}
            </p>
          </section>
        ) : (
          <>
            <RequestCard
              request={request}
              overview={{
                activityTitle,
                static: true,
                summary:
                  reduce && reviewing
                    ? `อนุมัติเดิม ${previousQuantity} · จำนวนใหม่ ${quantity}`
                    : reduce
                      ? `อนุมัติ ${previousQuantity} · ต้องการ ${quantity}`
                      : request.approved
                        ? `ขอ ${requested} ชิ้น · อนุมัติ ${previousQuantity} ชิ้น`
                        : `${quantity} ชิ้น`,
              }}
            />
            <h2>
              {!request.approved && reviewing
                ? 'อุปกรณ์ที่ขอยืม'
                : `รายการอุปกรณ์${request.approved ? ' · ขอ / อนุมัติ' : 'ที่ขอยืม'}`}
            </h2>
            {request.items.map((item) => {
              const equipment = getEquipment(item.equipmentId)
              const approved = request.approved?.[item.equipmentId] ?? 0
              const selected = quantities[item.equipmentId] ?? 0
              return (
                <section className="member-booking-panel" key={item.equipmentId}>
                  <div className="member-booking-item member-request-editor-item">
                    {equipment && <img src={equipment.image} alt="" />}
                    <div>
                      <div className="member-detail-name">
                        <h3>{equipment?.name}</h3>
                        {request.approved ? (
                          <span data-complete={approved === item.quantity}>
                            {approved === item.quantity
                              ? 'ครบจำนวน'
                              : `อนุมัติ ${approved}/${item.quantity}`}
                          </span>
                        ) : (
                          reviewing && <StatusBadge label={request.status} />
                        )}
                      </div>
                      <p>#{item.equipmentId}</p>
                      {reduce ? (
                        <strong>
                          อนุมัติ {approved} · ต้องการ {selected} ชิ้น
                        </strong>
                      ) : (
                        <>
                          <strong>{pending ? selected : `จำนวนที่ขอ ${item.quantity}`} ชิ้น</strong>
                          {request.approved && <strong>อนุมัติ {approved} ชิ้น</strong>}
                        </>
                      )}
                    </div>
                  </div>
                  {reduce && !reviewing && approved > 0 && (
                    <button
                      type="button"
                      className="member-select-reduction"
                      aria-pressed={selectedId === item.equipmentId}
                      aria-label={`เลือกปรับจำนวน ${equipment?.name ?? item.equipmentId}`}
                      onClick={() => setSelectedItem(item)}
                    />
                  )}
                </section>
              )
            })}
          </>
        )}
        {editingPending && (
          <>
            {windowPanel}
            <BookingSchedule
              pickupLocation={request.location}
              items={request.items}
              returnDay={request.returnDay}
              title="ข้อมูลคำขอเดิม"
              showDuration
            />
            <section className="member-booking-panel member-booking-form">
              <h2>จำนวนที่ต้องการยืม</h2>
              {request.items.map((item) => {
                const selected = quantities[item.equipmentId]
                const limit = availableForItem(item, day, returnDay)
                return (
                  <label key={item.equipmentId}>
                    {getEquipment(item.equipmentId)?.name ?? item.equipmentId} · ยืมได้สูงสุด {limit} ชิ้น
                    <select
                      value={selected}
                      onChange={(event) =>
                        setQuantities({
                          ...quantities,
                          [item.equipmentId]: Number(event.target.value),
                        })
                      }
                    >
                      {Array.from({ length: limit }, (_, index) => index + 1).map((count) => (
                        <option value={count} key={count}>
                          {count} ชิ้น
                        </option>
                      ))}
                      {selected > limit && (
                        <option value={selected} disabled>
                          {selected} ชิ้น · เกินจำนวนว่าง
                        </option>
                      )}
                    </select>
                  </label>
                )
              })}
              <label>
                ชื่อกิจกรรม · ดูอย่างเดียว
                <input value={activityTitle} readOnly />
              </label>
              <label>
                เหตุผลและวัตถุประสงค์ในการยืม
                <textarea value={purpose} onChange={(event) => setPurpose(event.target.value)} />
              </label>
              <small>กรุณาระบุวัตถุประสงค์อย่างน้อย 10 ตัวอักษร</small>
              <div>
                <h3>แนบเอกสารประกอบ</h3>
                <p>ไม่มีเอกสารแนบ</p>
              </div>
            </section>
          </>
        )}
        {reduce && !reviewing && (
          <section className="member-booking-panel member-reduction-controls">
            <div>
              <h2>จำนวนที่ต้องการยืม</h2>
              <small>
                {getEquipment(selectedId)?.name} · อนุมัติ {approvedCount} ชิ้น
              </small>
            </div>
            <div className="member-cart-stepper">
              <button
                type="button"
                disabled={selectedCount <= 0}
                aria-label="ลดจำนวน"
                onClick={() => setQuantities({ ...quantities, [selectedId]: selectedCount - 1 })}
              >
                −
              </button>
              <output>{selectedCount} ชิ้น</output>
              <button
                type="button"
                disabled={selectedCount >= approvedCount}
                aria-label="เพิ่มจำนวน"
                onClick={() => setQuantities({ ...quantities, [selectedId]: selectedCount + 1 })}
              >
                +
              </button>
            </div>
          </section>
        )}
        {reduce ? (
          <section className="member-booking-panel member-pickup-reminder">
            <h2>{reviewing ? 'ยืนยันการลดจำนวน' : 'ผลต่อยอดสำรอง'}</h2>
            <p>
              {reviewing ? (
                <>
                  สำรองใหม่ {quantity} · คืนยอดสำรอง {previousQuantity - quantity}
                  <br />
                  ตรวจสอบสถานะล่าสุด หากรับแล้วจะไม่คืนยอด
                </>
              ) : (
                <>
                  สำรองเดิม {previousQuantity} → ใหม่ {quantity} ชิ้น
                  <br />
                  คืนยอดสำรอง {previousQuantity - quantity} ชิ้นเมื่อบันทึกสำเร็จ
                </>
              )}
            </p>
          </section>
        ) : (
          request.approved &&
          (reviewing ? (
            <section className="member-booking-panel">
              <h2>วันเวลาที่เปลี่ยน · รอพิจารณาใหม่</h2>
              <div className="member-request-period">
                <p>
                  เดิม:{' '}
                  {formatRequestPeriod({ ...first, returnDay: request.returnDay ?? first.day })}
                </p>
                <p>ใหม่: {formatRequestPeriod({ day, start, returnDay, end })}</p>
                <p>
                  ช่วงใหม่ว่าง {previousQuantity} ชิ้น · สำรองเดิม {previousQuantity} ชิ้นคงอยู่
                </p>
                <p>ยังไม่สำรองช่วงใหม่ซ้ำจนกว่าชมรมยืนยัน</p>
              </div>
            </section>
          ) : (
            <section className="member-booking-panel">
              <h2>ข้อมูลที่แก้ไขได้</h2>
              <div className="member-request-period">
                <p>
                  แก้วันเวลาก่อนรับได้
                  <br />
                  ต้องตรวจจำนวนว่างและรอชมรมพิจารณาใหม่
                  <br />
                  รายการและจำนวนเดิมไม่เปลี่ยน
                </p>
              </div>
            </section>
          ))
        )}
        {reduce || reviewing ? (
          <BookingSchedule
            pickupLocation={request.location}
            items={editedItems}
            returnDay={returnDay}
          />
        ) : (
          !editingPending && windowPanel
        )}
        {pending && reviewing && purposeChanged && (
          <section className="member-booking-panel">
            <h2>วัตถุประสงค์ที่แก้ไข</h2>
            <p>{purpose.trim()}</p>
          </section>
        )}
        {error && <p role="alert">{error}</p>}
        <div className="member-flow-actions">
          {reviewing ? (
            <button type="button" onClick={() => setReviewing(false)}>
              กลับไปแก้ไข
            </button>
          ) : (
            <button type="button" onClick={() => leave(backTo)}>
              ย้อนกลับ
            </button>
          )}
          <button className="member-flow-primary" disabled={!valid}>
            {reviewing ? confirmLabel : reviewTitle}
          </button>
        </div>
        {reduce && !reviewing && (
          <div className="member-flow-actions">
            <button type="button" onClick={() => leave(`${backTo}/cancel`)}>
              เปลี่ยนใจไม่ยืมเลย
            </button>
          </div>
        )}
        {!reduce && !reviewing && request.approved && (
          <div className="member-flow-actions">
            <button type="button" onClick={() => leave(`${backTo}/reduce`)}>
              ลดจำนวนอุปกรณ์ก่อนรับ
            </button>
            <button type="button" onClick={() => leave('/member/equipment')}>
              ขอเพิ่มจำนวน / เปลี่ยนอุปกรณ์
            </button>
          </div>
        )}
      </form>
      <dialog
        ref={dialog}
        className="member-request-dialog member-edit-dialog"
        aria-labelledby="request-edit-dialog-title"
      >
        {dialogCase === 'discard' ? (
          <>
            <h2 id="request-edit-dialog-title">ออกโดยไม่บันทึก?</h2>
            <p>ข้อมูลที่แก้ไขยังไม่ได้บันทึก คำขอเดิมและยอดสำรองยังไม่เปลี่ยน</p>
            <div className="member-flow-actions">
              <button onClick={() => dialog.current?.close()}>แก้ไขต่อ</button>
              <button
                type="button"
                className="member-flow-primary"
                onClick={() => {
                  if (leaveTo === -1) navigate(-1)
                  else navigate(leaveTo, { replace: true })
                }}
              >
                ไม่บันทึก
              </button>
            </div>
          </>
        ) : dialogCase === 'stock' ? (
          <>
            <h2 id="request-edit-dialog-title">ยังแก้ไขคำขอไม่ได้</h2>
            <p>ช่วงเวลานี้มีอุปกรณ์ไม่เพียงพอ กรุณาเลือกช่วงเวลาอื่น</p>
            <div className="member-flow-actions">
              <button className="member-flow-primary" onClick={() => dialog.current?.close()}>
                กลับไปแก้ไข
              </button>
            </div>
          </>
        ) : (
          <>
            <h2 id="request-edit-dialog-title">สถานะคำขอเปลี่ยนแล้ว</h2>
            <p>คำขอนี้มีข้อมูลใหม่ระหว่างที่คุณทำรายการ</p>
            <p>ข้อมูลที่แก้ยังไม่บันทึก กรุณาเปิดข้อมูลล่าสุดก่อนดำเนินการต่อ</p>
            <div className="member-flow-actions">
              <button onClick={() => dialog.current?.close()}>กลับ</button>
              <Link className="member-flow-primary" to={backTo} replace>
                ดูข้อมูลล่าสุด
              </Link>
            </div>
          </>
        )}
      </dialog>
    </>
  )
}
