import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import MemberFlowHeading from '../../components/common/MemberFlowHeading'
import PickupEquipmentCard from '../../features/borrowing/components/PickupEquipmentCard'
import RequestCard, { RequestLocation } from '../../features/borrowing/components/RequestCard'
import { formatPickupTime, pickupIssues, readPickupPhoto } from '../../features/borrowing/pickup'
import { readRequestChanges, RequestStateChangedError, saveRequestChange } from '../../features/borrowing/request-changes'
import { approvedQuantity, getActivities, getRequestLocation, pickupSummary } from '../../features/borrowing/tracking'
import type { TrackedRequest } from '../../features/borrowing/tracking'
import { getEquipment } from '../../features/equipment/catalog'

const pickupSaveContent = {
  saving: {
    title: 'กำลังบันทึกการรับอุปกรณ์',
    text: 'กรุณารอสักครู่ กำลังบันทึกข้อมูลและภาพหลักฐาน',
  },
  failed: {
    title: 'ยังส่งหลักฐานไม่สำเร็จ',
    text: 'ภาพและจำนวนเดิมยังอยู่ ลองส่งอีกครั้งได้ โดยยังไม่เปลี่ยนสถานะการยืม',
  },
  reported: {
    title: 'บันทึกรายงานแล้ว',
    text: 'เก็บรายละเอียดปัญหาของคำขอนี้แล้ว',
  },
  window: {
    title: 'ยังรับอุปกรณ์ไม่ได้',
    text: 'กรุณารับตามช่วงเวลาที่ชมรมกำหนด หากเลยช่วงรับแล้วให้แจ้งปัญหาจากรายละเอียดคำขอ',
  },
}

export default function EquipmentPickupPage({ receipt = false }: { receipt?: boolean }) {
  const { requestId } = useParams()
  const activity = getActivities(true).find((entry) => entry.requests.some((request) => request.id === requestId))
  const request = activity?.requests.find((entry) => entry.id === requestId)
  const backTo = `/member/borrowings/${requestId ?? ''}`

  if (activity && request && (receipt ? request.pickup : request.status === 'รอรับอุปกรณ์' || request.status === 'อนุมัติบางส่วน')) {
    return <PickupForm key={`${request.id}-${receipt}`} activityTitle={activity.title} request={request} receipt={receipt} />
  }
  return <>
    <MemberFlowHeading title={receipt ? 'หลักฐานรับอุปกรณ์' : 'ยืนยันการรับอุปกรณ์'} backTo={backTo} backLabel="กลับไปที่คำขอ" />
    <section className="member-booking-content"><p className="member-catalog-empty">{receipt ? 'ไม่พบหลักฐานรับอุปกรณ์' : 'คำขอนี้ยังไม่พร้อมให้รับอุปกรณ์'}</p></section>
  </>
}

function PickupForm({ activityTitle, request, receipt }: { activityTitle: string; request: TrackedRequest; receipt: boolean }) {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [photos, setPhotos] = useState(request.pickup?.photos ?? [])
  const [quantities, setQuantities] = useState(request.pickup?.quantities ?? request.approved ?? {})
  const [reportIssue, setReportIssue] = useState(false)
  const [issue, setIssue] = useState('')
  const [note, setNote] = useState('')
  const [quantityMode, setQuantityMode] = useState<'voluntary' | 'missing'>()
  const [review, setReview] = useState(false)
  const [working, setWorking] = useState(false)
  const [error, setError] = useState('')
  const [preview, setPreview] = useState('')
  const [revision] = useState(() => readRequestChanges()[request.id]?.length ?? 0)
  const [stale, setStale] = useState(false)
  const [saveState, setSaveState] = useState<keyof typeof pickupSaveContent>()
  const simulateSaveFailure = useRef(params.get('case') === 'pickup-retry')
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const saveDialog = useRef<HTMLDialogElement>(null)
  const saveHeading = useRef<HTMLHeadingElement>(null)
  const photoDialog = useRef<HTMLDialogElement>(null)
  const backTo = `/member/borrowings/${request.id}`
  const received = Object.values(quantities).reduce((sum, quantity) => sum + quantity, 0)
  const approvedTotal = approvedQuantity(request)
  const unreceived = approvedTotal - received
  const confirmedAt = request.pickup?.confirmedAt
  const receiptOutcome = receipt ? pickupSummary(request) : undefined
  const statusLabel = receipt ? request.pickup?.unreceived === 'missing' ? 'กำลังยืม · รับบางส่วน' : 'กำลังยืม'
    : request.status === 'รอรับอุปกรณ์' ? 'พร้อมรับอุปกรณ์' : 'รอยืนยันรับ'
  const approvedItems = request.items.filter((item) => (request.approved?.[item.equipmentId] ?? 0) > 0)
  const visibleItems = receipt ? approvedItems.filter((item) => quantities[item.equipmentId] > 0) : approvedItems
  const missingItems = quantityMode === 'missing' ? unreceived : receiptOutcome?.reserved ?? 0
  const itemSummary = missingItems ? `รับ ${received} จาก ${approvedTotal} ชิ้น · มีปัญหา ${missingItems} ชิ้น`
    : `${visibleItems.length} รายการ · ${!receipt && visibleItems.length > 1 ? 'อนุมัติ ' : ''}${receipt ? received : approvedTotal} ชิ้น`
  const confirmLabel = reportIssue ? 'ยืนยันแจ้งปัญหา' : quantityMode === 'missing' ? `ยืนยันรับ ${received} ชิ้น`
    : quantityMode === 'voluntary' ? 'ยืนยันการรับ' : 'ยืนยันการรับอุปกรณ์'
  const windowState = !receipt && params.get('window')
  const outsideWindow = windowState === 'early' || windowState === 'late'
  const canEditEvidence = !receipt && (!outsideWindow || (windowState === 'late' && reportIssue))
  const valid = canEditEvidence && !stale && photos.length > 0 && (reportIssue ? Boolean(issue) : received > 0 && (quantityMode !== 'missing' || unreceived > 0))
  const saveContent = saveState && pickupSaveContent[saveState]
  const first = request.items[0]
  const pickupPeriod = first && (request.pickupUntil ? `${first.start}–${request.pickupUntil}` : first.start)

  useEffect(() => () => {
    if (saveTimer.current !== null) clearTimeout(saveTimer.current)
  }, [])

  useEffect(() => {
    const dialog = saveDialog.current
    if (saveState) {
      if (dialog && !dialog.open) dialog.showModal()
      saveHeading.current?.focus()
    } else dialog?.close()
  }, [saveState])

  function chooseQuantity(mode: typeof quantityMode) {
    setReportIssue(false)
    setQuantities(request.approved ?? {})
    setQuantityMode(mode)
  }

  async function addPhotos(files: FileList) {
    setWorking(true)
    setError('')
    try {
      const next = await Promise.all(Array.from(files).slice(0, 2 - photos.length).map(readPickupPhoto))
      setPhotos((current) => [...current, ...next].slice(0, 2))
    } catch {
      setError('อ่านรูปไม่ได้ กรุณาเลือกรูป PNG, JPEG หรือ WebP')
    } finally {
      setWorking(false)
    }
  }

  function save() {
    if (!valid || saveTimer.current !== null || saveState === 'saving' || saveState === 'reported') return
    setSaveState('saving')
    saveTimer.current = setTimeout(() => {
      saveTimer.current = null
      if (simulateSaveFailure.current) {
        simulateSaveFailure.current = false
        setSaveState('failed')
        return
      }
      try {
        saveRequestChange(request.id, reportIssue
          ? { kind: 'pickup-issue', reason: issue, note: note.trim(), photos }
          : { kind: 'pickup', quantities, photos, confirmedAt: Date.now(), unreceived: unreceived ? quantityMode : undefined }, revision)
      } catch (failure) {
        if (failure instanceof RequestStateChangedError) {
          setSaveState(undefined)
          setStale(true)
          setError('สถานะคำขอเปลี่ยนแล้ว กรุณาเปิดข้อมูลล่าสุดก่อนยืนยันอีกครั้ง')
        } else setSaveState('failed')
        return
      }
      if (reportIssue) {
        setSaveState('reported')
        saveTimer.current = setTimeout(() => navigate(backTo, { replace: true }), 1200)
      } else navigate(`${backTo}/pickup/receipt`, { replace: true })
    }, 300)
  }

  return (
    <>
      <MemberFlowHeading title={receipt ? 'หลักฐานรับอุปกรณ์' : reportIssue ? 'แจ้งปัญหาการรับอุปกรณ์' : review && quantityMode === 'voluntary' ? 'ตรวจทานการรับจริง' : 'ยืนยันการรับอุปกรณ์'} backTo={backTo} backLabel="กลับไปที่คำขอ" />
      <div className="member-booking-content member-pickup-content" data-pickup-receipt={receipt ? receiptOutcome?.reserved ? 'partial' : 'full' : undefined}>
        <RequestCard request={request} statusLabel={statusLabel} overview={{ activityTitle, summary: itemSummary }} />
        <h2>{receipt ? 'อุปกรณ์ที่รับจริง' : 'ตรวจสอบอุปกรณ์ที่ได้รับ'}</h2>
        {visibleItems.map((item) => {
          const equipment = getEquipment(item.equipmentId)
          const approved = request.approved?.[item.equipmentId] ?? 0
          const count = quantities[item.equipmentId] ?? 0
          const assetCode = request.pickupAssetCodes?.[item.equipmentId]
          const itemSummary = outsideWindow ? 'ยังไม่ได้รับ'
            : quantityMode === 'voluntary' && !count ? 'สมัครใจไม่รับ' : `รับจริง ${count} ชิ้น`
          return <PickupEquipmentCard key={item.equipmentId} equipmentId={item.equipmentId} assetCode={assetCode}
            requested={item.quantity} approved={approved} summary={`อนุมัติ ${approved} ชิ้น · ${itemSummary}`}>
            {quantityMode && !review && !reportIssue && <label className="member-booking-form">จำนวนที่รับจริง
              <select aria-label={`จำนวนที่รับจริง ${equipment?.name ?? item.equipmentId}`} value={count} onChange={(event) => setQuantities({ ...quantities, [item.equipmentId]: Number(event.target.value) })}>
                {Array.from({ length: approved + 1 }, (_, number) => <option key={number} value={number}>{number} ชิ้น</option>)}
              </select>
            </label>}
          </PickupEquipmentCard>
        })}
        {!receipt && !outsideWindow && !review && (
          <div className="member-flow-actions">
            <button onClick={() => chooseQuantity(quantityMode === 'voluntary' ? undefined : 'voluntary')}>รับอุปกรณ์บางส่วน</button>
            <button onClick={() => { chooseQuantity(undefined); setReportIssue(!reportIssue) }}>{reportIssue ? 'กลับไปยืนยันรับ' : 'ได้รับไม่ครบหรือพบปัญหา?'}</button>
          </div>
        )}
        {outsideWindow && <>
          {!review && <div className="member-flow-actions"><button onClick={() => windowState === 'early' ? setSaveState('window') : setReportIssue(!reportIssue)}>
            {reportIssue ? 'กลับไปดูเวลารับ' : 'ได้รับไม่ครบหรือพบปัญหา?'}
          </button></div>}
          <section className="member-booking-panel member-pickup-reminder" role="status">
            <h2>{windowState === 'early' ? 'ยังไม่ถึงเวลารับอุปกรณ์' : 'เลยช่วงเวลารับ · ยังไม่มีหลักฐาน'}</h2>
            <p>{windowState === 'early' && first
              ? `รับได้วันที่ ${first.day} พ.ย. 2026 เวลา ${pickupPeriod} น.`
              : <>ก่อนครบ 24 ชม. คงยอดสำรองไว้<br />หากมีข้อขัดข้อง รอ Staff ตรวจสอบก่อน</>}</p>
          </section>
          {!reportIssue && first && <section className="member-booking-panel">
            <h2>วันและเวลาที่ยืม</h2>
            <dl className="member-booking-fields">
              <div><dt>ช่วงเวลารับ</dt><dd>{pickupPeriod} น.</dd></div>
              <div><dt>วันที่คืนอุปกรณ์</dt><dd>{request.returnDay ?? first.day}/11/26 · {first.end} น.</dd></div>
            </dl>
            <RequestLocation location={getRequestLocation(request)} />
          </section>}
          {!reportIssue && <div className="member-flow-actions">
            <Link to={backTo}>ย้อนกลับ</Link>
            {windowState === 'early' ? <button disabled>ยังรับไม่ได้</button>
              : <><button onClick={() => setReportIssue(true)}>แจ้งปัญหา</button><Link to={`${backTo}/cancel`}>ยกเลิกคำขอ</Link></>}
          </div>}
        </>}
        {reportIssue && <section className="member-booking-panel member-booking-form">
          <h2>ปัญหาที่พบ</h2>
          {!outsideWindow && !review && approvedTotal > 1 && <div className="member-flow-actions"><button onClick={() => chooseQuantity('missing')}>ได้รับบางส่วนและพบอุปกรณ์ขาด</button></div>}
          <label>เลือกปัญหา<select disabled={review} value={issue} onChange={(event) => setIssue(event.target.value)}><option value="">เลือกปัญหา</option>{pickupIssues.map((reason) => <option key={reason}>{reason}</option>)}</select></label>
          <label>รายละเอียดเพิ่มเติม<textarea disabled={review} value={note} onChange={(event) => setNote(event.target.value)} /></label>
        </section>}
        {(receipt || canEditEvidence) && <section className="member-booking-panel">
          <h2>{!receipt && !photos.length ? 'ภาพหลักฐานการรับ * · อย่างน้อย 1 รูป' : `ภาพหลักฐานการรับ · ${photos.length} รูป`}</h2>
          <div className="member-pickup-photos">
            {photos.map((photo, index) => (
              <div key={index}>
                <button type="button" onClick={() => { setPreview(photo); photoDialog.current?.showModal() }} aria-label={`ดูรูปหลักฐาน ${index + 1}`}><img src={photo} alt="" /></button>
                {!receipt && !review && <button type="button" onClick={() => setPhotos(photos.filter((_, number) => number !== index))}>ลบรูปที่ {index + 1}</button>}
              </div>
            ))}
          </div>
          {!receipt && <p>ถ่ายให้เห็นรายการ จำนวน และสภาพอุปกรณ์ก่อนนำไปใช้งาน</p>}
          {canEditEvidence && !review && photos.length < 2 && <label className="member-photo-upload">{photos.length ? 'เพิ่มภาพหลักฐาน' : 'ถ่ายภาพอุปกรณ์'}
            <input aria-label="เพิ่มภาพหลักฐาน" type="file" accept="image/png,image/jpeg,image/webp" multiple disabled={working} onChange={(event) => {
              if (event.target.files?.length) void addPhotos(event.target.files)
              event.target.value = ''
            }} />
          </label>}
          {receiptOutcome && receiptOutcome.reserved > 0 && <p>ภาพที่แนบตอนรับจริง {receiptOutcome.received} ชิ้น<br />อีก {receiptOutcome.reserved} ชิ้นยังมีปัญหาและคงยอดสำรองไว้</p>}
          {receiptOutcome && !receiptOutcome.reserved && confirmedAt && <p>ยืนยันรับ {formatPickupTime(confirmedAt)} น. → กำลังยืม</p>}
        </section>}
        {receipt && <PickupReceiptSummary request={request} />}
        {canEditEvidence && !reportIssue && unreceived === 0 && <section className="member-booking-panel member-pickup-reminder">
          <h2>ก่อนยืนยันการรับ</h2>
          <p>{request.club === 'ชมรมดนตรี' ? <>รับเอง ณ จุดรับชมรมดนตรี<br />ตรวจของและถ่ายภาพก่อนยืนยันรับ</>
            : 'ยืนยันเมื่อได้รับของแล้ว ระบบจะบันทึกผู้รับ เวลา และแจ้งให้ชมรมทราบ'}</p>
        </section>}
        {!receipt && !outsideWindow && !reportIssue && unreceived > 0 && quantityMode && <section className="member-booking-panel" role="status">
          <h2>{quantityMode === 'missing' ? 'รับไม่ครบ · แจ้งชมรมตรวจสอบ' : 'ก่อนยืนยันการรับ'}</h2>
          <p>รับจริง {received} จาก {approvedTotal} ชิ้นที่อนุมัติ</p>
          <p>{quantityMode === 'missing' ? `คงยอดสำรอง ${unreceived} ชิ้นไว้จนกว่าชมรมตรวจสอบ` : `คืนยอดสำรอง ${unreceived} ชิ้นเมื่อยืนยันสำเร็จ`}</p>
        </section>}
        <dialog ref={photoDialog} className="member-request-dialog" aria-label="ภาพหลักฐานการรับ">
          {preview && <img src={preview} alt="ภาพหลักฐานที่แนบ" />}
          <form method="dialog" className="member-flow-actions"><button>ปิด</button></form>
        </dialog>
        <dialog ref={saveDialog} className="member-request-dialog member-pickup-save-dialog" data-pickup-save={saveState} aria-labelledby="pickup-save-heading" aria-describedby="pickup-save-description" onCancel={(event) => {
          event.preventDefault()
          if (saveState === 'failed') {
            setSaveState(undefined)
            setReview(false)
          } else if (saveState === 'window') setSaveState(undefined)
        }}>
          {saveContent && <>
            <h2 id="pickup-save-heading" ref={saveHeading} tabIndex={-1}>{saveContent.title}</h2>
            <p id="pickup-save-description" role={saveState === 'failed' ? 'alert' : 'status'}>{saveContent.text}</p>
            {saveState === 'failed' && <div className="member-flow-actions">
              <button type="button" onClick={() => { setSaveState(undefined); setReview(false) }}>กลับไปตรวจสอบ</button>
              <button type="button" className="member-flow-primary" onClick={save}>ลองอีกครั้ง</button>
            </div>}
            {saveState === 'window' && <div className="member-flow-actions">
              <button type="button" className="member-flow-primary" onClick={() => setSaveState(undefined)}>ปิด</button>
            </div>}
          </>}
        </dialog>
        {error && <p role="alert">{error}</p>}
        {stale && <div className="member-flow-actions"><Link to={backTo}>ดูข้อมูลล่าสุด</Link></div>}
        {canEditEvidence && <div className="member-flow-actions">
          {review ? <button onClick={() => setReview(false)}>กลับไปแก้ไข</button> : <Link to={backTo}>ย้อนกลับ</Link>}
          <button className="member-flow-primary" disabled={working || !valid || Boolean(saveState)} onClick={() => review ? save() : setReview(true)}>
            {working ? 'กำลังอ่านภาพ…' : review ? confirmLabel : 'ตรวจทาน'}
          </button>
        </div>}
      </div>
    </>
  )
}

function PickupReceiptSummary({ request }: { request: TrackedRequest }) {
  const { received, released, reserved } = pickupSummary(request)
  const first = request.items[0]
  return <>
    <section className="member-booking-panel">
      <h2>ผู้ยืนยันรับ · CMU Account</h2>
      <div className="member-request-period">
        <p>สมชาย ใจดี · 660610999 · {request.activityId}</p>
        {reserved > 0 ? <p>รับจริง {received} ชิ้น · คงยอดสำรอง {reserved} ชิ้นไว้จนกว่าชมรมตรวจสอบ</p>
          : <p>รับด้วยตนเอง · รับจริง {received} ชิ้น</p>}
      </div>
    </section>
    {released > 0 && <section className="member-booking-panel">
      <h2>รับอุปกรณ์สำเร็จ</h2>
      <p>รับจริง {received} ชิ้น · คืนยอดสำรอง {released} ชิ้นแล้ว</p>
      <p>ไม่ถือเป็น No-show</p>
    </section>}
    {first && <section className="member-booking-panel">
      <h2>วันและเวลาที่ยืม</h2>
      <dl className="member-booking-fields">
        {request.pickup?.confirmedAt && <div><dt>เวลารับจริง</dt><dd>{formatPickupTime(request.pickup.confirmedAt)} น.</dd></div>}
        <div><dt>กำหนดคืน</dt><dd>{request.returnDay ?? first.day}/11/26 · {first.end} น.</dd></div>
      </dl>
      <RequestLocation location={getRequestLocation(request)} />
    </section>}
    <div className="member-flow-actions">
      <Link to={`/member/borrowings/${request.id}`}>กลับรายละเอียด</Link>
      <Link className="member-flow-primary" to="/member/borrowings">รายการของฉัน</Link>
    </div>
  </>
}
