import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { approvedQuantity } from '../tracking'
import type { TrackedRequest } from '../tracking'
import {
  cancellationReasons,
  readRequestChanges,
  RequestStateChangedError,
  saveRequestChange,
} from '../request-changes'
import { getEquipment } from '../../equipment/catalog'

export default function RequestCancelDialog({
  request,
  demoCase,
  remainder,
  exampleCase,
}: {
  request: TrackedRequest
  demoCase?: 'cancel-retry' | 'cancel-review'
  remainder?: number
  /** Keeps the answer in the page state of this demo `?case=` instead of saving it. */
  exampleCase?: string
}) {
  const navigate = useNavigate()
  const modal = useRef<HTMLDialogElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [reason, setReason] = useState('')
  const [other, setOther] = useState('')
  const [stage, setStage] = useState<'reason' | 'review' | 'saving' | 'failed' | 'changed'>(
    'reason',
  )
  const simulateError = useRef(demoCase === 'cancel-retry')
  const [revision] = useState(() => readRequestChanges()[request.id]?.length ?? 0)
  const selectedReason = reason === 'อื่น ๆ' ? other.trim() : reason
  const backTo = `/member/borrowings/${request.id}${exampleCase ? `?case=${exampleCase}` : ''}`
  const requested = request.items.reduce((total, item) => total + item.quantity, 0)
  const reserved = approvedQuantity(request)
  const stageHeadings = {
    reason: remainder ? 'ขอยกเลิกส่วนที่ยังไม่ได้รับ' : 'ยกเลิกคำขอยืม',
    review: remainder ? 'ขอยกเลิกส่วนที่ยังไม่ได้รับ' : 'ยืนยันการยกเลิกคำขอ',
    saving: 'กำลังบันทึกการยกเลิก',
    failed: 'ยังบันทึกไม่สำเร็จ',
    changed: 'สถานะคำขอเปลี่ยนแล้ว',
  }

  useEffect(() => {
    const dialog = modal.current
    dialog?.showModal()
    return () => {
      if (saveTimer.current !== null) {
        clearTimeout(saveTimer.current)
        saveTimer.current = null
      }
      dialog?.close()
    }
  }, [])

  useEffect(() => {
    heading.current?.focus()
  }, [stage])

  function confirm() {
    if (!selectedReason || saveTimer.current !== null) return
    setStage('saving')
    saveTimer.current = setTimeout(() => {
      saveTimer.current = null
      if (exampleCase) {
        navigate(backTo, { replace: true, state: { remainderCancelled: selectedReason } })
        return
      }
      try {
        if (simulateError.current) {
          simulateError.current = false
          throw Error('Simulated save failure')
        }
        const demoVerifiedAt = demoCase === 'cancel-review' ? Date.now() + 15_000 : undefined
        saveRequestChange(
          request.id,
          remainder
            ? { kind: 'pickup-remainder-cancellation', reason: selectedReason }
            : { kind: 'cancel', reason: selectedReason, demoVerifiedAt },
          revision,
        )
        navigate(backTo, { replace: true })
      } catch (error) {
        setStage(error instanceof RequestStateChangedError ? 'changed' : 'failed')
      }
    }, 180)
  }

  return (
    <dialog
      ref={modal}
      className="member-request-dialog member-cancel-dialog"
      data-stage={stage}
      aria-labelledby="cancel-heading"
      onCancel={(event) => {
        event.preventDefault()
        if (saveTimer.current === null) navigate(backTo, { replace: true })
      }}
    >
      <h2 ref={heading} tabIndex={-1} id="cancel-heading">
        {stageHeadings[stage]}
      </h2>
      <p role="status">
        {stage === 'saving' &&
          (demoCase === 'cancel-review' || remainder
            ? 'กรุณารอสักครู่'
            : 'กรุณารอสักครู่ ยอดสำรองจะเปลี่ยนหลังบันทึกสำเร็จ')}
      </p>
      {stage === 'changed' && (
        <>
          <p role="alert">ยังไม่ได้บันทึกการยกเลิก กรุณาเปิดข้อมูลล่าสุดก่อนดำเนินการต่อ</p>
          <div className="member-flow-actions">
            <button
              className="member-flow-primary"
              onClick={() => navigate(backTo, { replace: true })}
            >
              ดูข้อมูลล่าสุด
            </button>
          </div>
        </>
      )}
      {stage === 'failed' && (
        <>
          <p role="alert">คำขอและยอดสำรองยังไม่เปลี่ยน ลองอีกครั้งได้โดยไม่ส่งซ้ำ</p>
          <div className="member-flow-actions">
            <button onClick={() => setStage('review')}>ตรวจทาน</button>
            <button className="member-flow-primary" onClick={confirm}>
              ลองอีกครั้ง
            </button>
          </div>
        </>
      )}
      {(stage === 'reason' || stage === 'review') && (
        <p>
          {request.id} · {request.club}
        </p>
      )}
      {stage === 'review' && (
        <>
          {!remainder &&
            request.items.map((item) => (
              <p key={item.equipmentId}>
                {getEquipment(item.equipmentId)?.name} {item.quantity} ชิ้น
              </p>
            ))}
          {!remainder && (
            <p>
              ขอ {requested} · อนุมัติ {reserved} · สำรอง {reserved}
            </p>
          )}
          {remainder ? (
            <p>ขอยกเลิก {remainder} ชิ้นที่ยังไม่ได้รับ ยอดสำรองคงอยู่ระหว่างรอชมรมตรวจสอบ</p>
          ) : demoCase === 'cancel-review' ? (
            <p>ยอดสำรอง {reserved} ชิ้นคงอยู่ระหว่างรอชมรมตรวจสอบ</p>
          ) : (
            <p>ยกเลิกแล้วคืนยอดสำรอง {reserved} ชิ้น</p>
          )}
          <p>คำขอชมรมอื่นไม่เปลี่ยน</p>
          <p>{selectedReason}</p>
          <div className="member-flow-actions">
            <button onClick={() => setStage('reason')}>แก้เหตุผล</button>
            <button className="member-danger-button" onClick={confirm}>
              {remainder ? 'ส่งคำขอยกเลิก' : 'ยืนยันยกเลิก'}
            </button>
          </div>
        </>
      )}
      {stage === 'reason' && (
        <>
          <div className="member-reason-options">
            {cancellationReasons.map((entry) => (
              <button
                type="button"
                key={entry}
                aria-pressed={entry === reason}
                onClick={() => setReason(entry)}
              >
                {entry}
              </button>
            ))}
          </div>
          {reason === 'อื่น ๆ' && (
            <label className="member-booking-form">
              ระบุเหตุผล
              <textarea value={other} onChange={(event) => setOther(event.target.value)} />
            </label>
          )}
          {remainder ? (
            <p>อุปกรณ์ที่รับไปแล้ว {reserved - remainder} ชิ้นยังอยู่ในรายการที่กำลังยืม</p>
          ) : (
            <p>
              การยกเลิกใกล้เวลารับอุปกรณ์จะไม่ถูกหักดาวโดยอัตโนมัติ
              แต่เหตุผลในการยกเลิกอาจถูกนำไปประเมินตามเกณฑ์ที่กำหนด
            </p>
          )}
          <div className="member-flow-actions">
            <button onClick={() => navigate(backTo, { replace: true })}>กลับ</button>
            <button
              className="member-flow-primary"
              disabled={!selectedReason}
              onClick={() => setStage('review')}
            >
              ตรวจทาน
            </button>
          </div>
        </>
      )}
    </dialog>
  )
}
