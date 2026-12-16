import { useEffect, useId, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import MemberFlowHeading from '../../components/common/MemberFlowHeading'
import HistoricalPickup from '../../features/borrowing/components/HistoricalPickup'
import BookingSchedule from '../../features/borrowing/components/BookingSchedule'
import PickupEquipmentCard from '../../features/borrowing/components/PickupEquipmentCard'
import RequestCard, { RequestLocation } from '../../features/borrowing/components/RequestCard'
import { formatPickupTime, pickupIssues, readPickupPhoto } from '../../features/borrowing/pickup'
import { readRequestChanges, RequestStateChangedError, saveRequestChange } from '../../features/borrowing/request-changes'
import { approvedQuantity, getActivities, getRequestLocation, pickupSummary } from '../../features/borrowing/tracking'
import type { TrackedRequest } from '../../features/borrowing/tracking'
import { getEquipment } from '../../features/equipment/catalog'
import issueCamera from '../../assets/member/transactions/pickup-issue-camera.svg'

const pickupPhotoLimit = 2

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
  const [params] = useSearchParams()
  const activity = getActivities(true).find((entry) => entry.requests.some((request) => request.id === requestId))
  const request = activity?.requests.find((entry) => entry.id === requestId)
  const backTo = `/member/borrowings/${requestId ?? ''}`

  if (!receipt && request?.evidence) {
    return <section className="member-booking-content">
      <h1>ส่งหลักฐานแล้ว</h1><p>รอ Staff ยืนยันการส่งมอบก่อนเริ่มการยืม</p>
      <Link to={backTo}>กลับไปที่คำขอ</Link>
    </section>
  }
  if (receipt && activity && request?.id === 'TX-PH-001' && request.status === 'คืนบางส่วน') {
    return <HistoricalPickup activity={activity} request={request} receipt />
  }
  if (activity && request && (receipt ? request.pickup : request.pickupIssue || request.status === 'รอรับอุปกรณ์' || request.status === 'อนุมัติบางส่วน')) {
    if (!receipt && !request.pickupIssue && params.get('step') === 'details') {
      const windowHint = params.get('window')
      return <PickupDetails activityTitle={activity.title} request={request}
        windowHint={windowHint === 'early' || windowHint === 'late' ? windowHint : undefined} />
    }
    return <PickupForm key={`${request.id}-${receipt}-${Boolean(request.pickupIssue)}`} activityTitle={activity.title} request={request} receipt={receipt} />
  }
  return <>
    <MemberFlowHeading title={receipt ? 'หลักฐานรับอุปกรณ์' : 'ยืนยันการรับอุปกรณ์'} backTo={backTo} backLabel="กลับไปที่คำขอ" />
    <section className="member-booking-content"><p className="member-catalog-empty">{receipt ? 'ไม่พบหลักฐานรับอุปกรณ์' : 'คำขอนี้ยังไม่พร้อมให้รับอุปกรณ์'}</p></section>
  </>
}

function PickupDetails({ activityTitle, request, windowHint }: {
  activityTitle: string
  request: TrackedRequest
  windowHint?: 'early' | 'late'
}) {
  const base = `/member/borrowings/${request.id}`
  const pickup = `${base}/pickup?from=details${windowHint ? `&window=${windowHint}` : ''}`
  const approved = approvedQuantity(request)
  const requested = request.items.reduce((count, item) => count + item.quantity, 0)
  return <>
    <MemberFlowHeading title="รายละเอียดการรับอุปกรณ์" backTo={base} backLabel="กลับไปที่คำขอ" />
    <div className="member-booking-content member-pickup-content member-active-pickup member-partial-approval-detail member-single-request-detail member-pickup-intro">
      <RequestCard request={request} statusLabel="พร้อมรับอุปกรณ์" overview={{
        activityTitle, summary: `ขอ ${requested} ชิ้น · อนุมัติ ${approved} ชิ้น`, static: true,
      }} />
      <h2 className="member-partial-approval-heading">อุปกรณ์ที่ได้รับอนุมัติ</h2>
      {request.items.map(item => {
        const quantity = request.approved?.[item.equipmentId] ?? 0
        if (!quantity) return null
        const card = <PickupEquipmentCard equipmentId={item.equipmentId} equipmentCode={`#${item.equipmentId}`}
          requested={item.quantity} approved={quantity} badgeLabel={quantity === item.quantity ? 'ครบจำนวน' : 'ตามผลอนุมัติ'}
          summary={`จำนวนที่ขอ ${item.quantity} ชิ้น\nอนุมัติ ${quantity} ชิ้น`} />
        return item.equipmentId === 'EQ-CAM-442' ? <Link key={item.equipmentId} className="member-partial-approval-item-link"
          to={`/member/equipment/${item.equipmentId}`}>{card}</Link> : <div className="member-partial-approval-item" key={item.equipmentId}>{card}</div>
      })}
      <section className="member-booking-panel member-pickup-reminder">
        <h2>รับอุปกรณ์ด้วยตนเอง</h2>
        <p>{request.pickupInstructions ?? `รับเองที่จุดรับ${request.club}`}<br />ตรวจของและถ่ายภาพก่อนยืนยันรับ</p>
      </section>
      <BookingSchedule pickupLocation={request.location} items={request.items} returnDay={request.returnDay} pickupUntil={request.pickupUntil} />
      <div className="member-flow-actions member-active-pickup-primary">
        {windowHint === 'early' ? <button disabled>แจ้งปัญหา</button> : <Link to={`${pickup}&mode=issue`}>แจ้งปัญหา</Link>}
        <Link className="member-flow-primary" to={pickup}>{windowHint ? 'ดูช่วงเวลารับ' : 'รับอุปกรณ์'}</Link>
      </div>
      <div className="member-flow-actions member-active-pickup-primary">
        <Link to={`${base}/cancel`}>ยกเลิกคำขอ</Link>
        {!windowHint && approved > 1 && <Link to={`${pickup}&quantity=voluntary`}>เปลี่ยนใจรับน้อยลง</Link>}
      </div>
    </div>
  </>
}

function PickupForm({ activityTitle, request, receipt }: { activityTitle: string; request: TrackedRequest; receipt: boolean }) {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [photos, setPhotos] = useState(request.pickup?.photos ?? [])
  const [managePhotos, setManagePhotos] = useState(false)
  const [quantities, setQuantities] = useState(request.pickup?.quantities ?? request.approved ?? {})
  const reportedIssue = !receipt ? request.pickupIssue : undefined
  const windowState = !receipt && params.get('window')
  const [reportIssue, setReportIssue] = useState(!receipt && (Boolean(reportedIssue) || (windowState !== 'early' && params.get('mode') === 'issue')))
  const [issue, setIssue] = useState('')
  const [note, setNote] = useState('')
  const [quantityMode, setQuantityMode] = useState<'voluntary' | 'missing' | undefined>(
    !receipt && approvedQuantity(request) > 1 && params.get('quantity') === 'voluntary' ? 'voluntary' : undefined,
  )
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
  const photoInputId = useId()
  const backTo = `/member/borrowings/${request.id}`
  const outsideWindow = windowState === 'early' || windowState === 'late'
  const detailsPath = `${backTo}/pickup?step=details${outsideWindow ? `&window=${windowState}` : ''}`
  const formBackTo = params.get('from') === 'details' || outsideWindow ? detailsPath : backTo
  const received = Object.values(quantities).reduce((sum, quantity) => sum + quantity, 0)
  const approvedTotal = approvedQuantity(request)
  const choosingIssue = reportIssue && !issue && !reportedIssue && windowState !== 'early'
  const showingIssue = reportIssue && !choosingIssue
  const unreceived = approvedTotal - received
  const confirmedAt = request.pickup?.confirmedAt
  const receiptOutcome = receipt ? pickupSummary(request) : undefined
  const statusLabel = showingIssue ? 'แจ้งปัญหา · ยังไม่รับ' : receipt ? request.pickup?.unreceived === 'missing' ? 'กำลังยืม · รับบางส่วน' : request.status
    : request.status === 'รอรับอุปกรณ์' ? 'พร้อมรับอุปกรณ์' : 'รอยืนยันรับ'
  const approvedItems = request.items.filter((item) => (request.approved?.[item.equipmentId] ?? 0) > 0)
  const visibleItems = receipt ? approvedItems.filter((item) => quantities[item.equipmentId] > 0) : approvedItems
  const missingItems = quantityMode === 'missing' ? unreceived : receiptOutcome?.reserved ?? 0
  const partialPickup = !receipt && !reportIssue ? quantityMode : undefined
  const missingLines = partialPickup === 'missing' ? approvedItems.flatMap(item => {
    const missing = (request.approved?.[item.equipmentId] ?? 0) - (quantities[item.equipmentId] ?? 0)
    return missing > 0 ? [`${getEquipment(item.equipmentId)?.name ?? item.equipmentId} ${missing} ชิ้น`] : []
  }) : []
  const reducedPickup = Boolean(request.reduction && !receipt && !outsideWindow && !reportIssue && !quantityMode)
  const itemSummary = reducedPickup ? `รับจริง ${received} · สำรอง ${approvedTotal}`
    : showingIssue ? `รับจริง 0 ชิ้น · คงยอดสำรอง ${approvedTotal} ชิ้น`
    : partialPickup === 'voluntary' ? `รับจริง ${received} จาก ${approvedTotal} ชิ้น`
    : missingItems ? `รับ ${received} จาก ${approvedTotal} ชิ้น · มีปัญหา ${missingItems} ชิ้น`
    : `${visibleItems.length} รายการ · ${!receipt && visibleItems.length > 1 ? 'อนุมัติ ' : ''}${receipt ? received : approvedTotal} ชิ้น`
  const confirmLabel = reportIssue ? 'ยืนยันแจ้งปัญหา' : quantityMode === 'missing' ? `ยืนยันรับ ${received} ชิ้น`
    : quantityMode === 'voluntary' ? 'ยืนยันการรับ' : 'ยืนยันการรับอุปกรณ์'
  const canEditEvidence = !receipt && !reportedIssue && !choosingIssue && (!outsideWindow || (windowState === 'late' && reportIssue))
  const valid = canEditEvidence && !stale
    && (reportIssue ? Boolean(issue) : photos.length > 0 && received > 0 && (!partialPickup || unreceived > 0))
  const editablePhotos = canEditEvidence && !review
  const collectionGallery = !reportIssue && editablePhotos && photos.length > 0
  const canAddPhoto = editablePhotos && photos.length < pickupPhotoLimit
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
      const next = await Promise.all(Array.from(files).slice(0, pickupPhotoLimit - photos.length).map(readPickupPhoto))
      setPhotos((current) => [...current, ...next].slice(0, pickupPhotoLimit))
    } catch {
      setError('อ่านรูปไม่ได้ กรุณาเลือกรูป PNG, JPEG หรือ WebP')
    } finally {
      setWorking(false)
    }
  }

  function removePhoto(index: number) {
    setPhotos((current) => current.filter((_, number) => number !== index))
    if (photos.length === 1) setManagePhotos(false)
  }

  const photoInput = <input id={photoInputId} aria-label="เพิ่มภาพหลักฐาน" type="file" accept="image/png,image/jpeg,image/webp" multiple disabled={working} onChange={(event) => {
    if (event.target.files?.length) void addPhotos(event.target.files)
    event.target.value = ''
  }} />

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
          : { kind: 'evidence', quantities, photos, unreceived: unreceived ? quantityMode : undefined }, revision)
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
        saveTimer.current = setTimeout(() => navigate(outsideWindow ? backTo : `${backTo}/pickup?mode=reported`, { replace: true }), 1200)
      } else navigate(`${backTo}/pickup`, { replace: true })
    }, 300)
  }

  return (
    <>
      <MemberFlowHeading title={receipt ? 'หลักฐานรับอุปกรณ์' : outsideWindow && reportIssue ? 'แจ้งปัญหาการรับอุปกรณ์' : review && quantityMode === 'voluntary' ? 'ตรวจทานการรับจริง' : 'ยืนยันการรับอุปกรณ์'} backTo={formBackTo} backLabel={formBackTo === backTo ? 'กลับไปที่คำขอ' : 'กลับรายละเอียดการรับ'} />
      <div className={`member-booking-content member-pickup-content${reportIssue ? ' member-active-pickup member-partial-approval-detail member-pickup-issue' : collectionGallery || partialPickup ? ' member-active-pickup member-partial-approval-detail member-pickup-photo-flow' : outsideWindow ? ' member-active-pickup member-partial-approval-detail member-single-request-detail member-pickup-window' : ''}`}
        data-reduced-pickup={reducedPickup || undefined} data-pickup-receipt={receipt ? receiptOutcome?.reserved ? 'partial' : 'full' : undefined}>
        <RequestCard request={request} statusLabel={statusLabel} overview={{ activityTitle, summary: itemSummary, static: choosingIssue }} />
        {choosingIssue ? <div className="member-flow-actions member-issue-choices">
          {!outsideWindow && approvedTotal > 1 && <button type="button" onClick={() => chooseQuantity('missing')}>ได้รับไม่ครบ</button>}
          {pickupIssues.map(reason => <button key={reason} type="button" onClick={() => setIssue(reason)}>{reason}</button>)}
          <button type="button" onClick={() => setReportIssue(false)}>กลับไปตรวจอุปกรณ์</button>
        </div> : <h2>{receipt ? 'อุปกรณ์ที่รับจริง' : 'ตรวจสอบอุปกรณ์ที่ได้รับ'}</h2>}
        {!choosingIssue && visibleItems.map((item) => {
          const equipment = getEquipment(item.equipmentId)
          const approved = request.approved?.[item.equipmentId] ?? 0
          const count = quantities[item.equipmentId] ?? 0
          const assetCode = request.pickupAssetCodes?.[item.equipmentId]
          const itemSummary = outsideWindow || reportIssue ? 'ยังไม่ได้รับ'
            : quantityMode === 'voluntary' && !count ? 'สมัครใจไม่รับ' : `รับจริง ${count} ชิ้น`
          return <PickupEquipmentCard key={item.equipmentId} equipmentId={item.equipmentId} assetCode={assetCode}
            requested={item.quantity} approved={approved} summary={reducedPickup ? itemSummary : `อนุมัติ ${approved} ชิ้น · ${itemSummary}`}>
            {quantityMode && !review && !reportIssue && <label className="member-booking-form">จำนวนที่รับจริง
              <select aria-label={`จำนวนที่รับจริง ${equipment?.name ?? item.equipmentId}`} value={count} onChange={(event) => setQuantities({ ...quantities, [item.equipmentId]: Number(event.target.value) })}>
                {Array.from({ length: approved + 1 }, (_, number) => <option key={number} value={number}>{number} ชิ้น</option>)}
              </select>
            </label>}
          </PickupEquipmentCard>
        })}
        {!receipt && !reportedIssue && !outsideWindow && !review && !choosingIssue && (
          <div className="member-flow-actions">
            {!reportIssue && approvedTotal > 1 && <button onClick={() => chooseQuantity(quantityMode === 'voluntary' ? undefined : 'voluntary')}>รับอุปกรณ์บางส่วน</button>}
            <button onClick={() => { chooseQuantity(undefined); setIssue(''); setReportIssue(true) }}>ได้รับไม่ครบหรือพบปัญหา?</button>
          </div>
        )}
        {outsideWindow && !reportedIssue && !choosingIssue && <>
          {!review && <div className="member-flow-actions"><button onClick={() => windowState === 'early' ? setSaveState('window') : setReportIssue(!reportIssue)}>
            {reportIssue ? 'กลับไปดูเวลารับ' : 'ได้รับไม่ครบหรือพบปัญหา?'}
          </button></div>}
          <section className="member-booking-panel member-pickup-reminder" role="status">
            <h2>{windowState === 'early' ? 'ยังไม่ถึงเวลารับ' : 'เลยช่วงเวลารับ · ยังไม่มีหลักฐาน'}</h2>
            <p>{windowState === 'early' && first
              ? `รับได้วันที่ ${first.day} พ.ย. 2026 เวลา ${pickupPeriod} น.`
              : <>ก่อนครบ 24 ชม. คงยอดสำรองไว้<br />หากมีข้อขัดข้อง รอ Staff ตรวจสอบก่อน</>}</p>
          </section>
          {!reportIssue && <BookingSchedule pickupLocation={request.location} items={request.items} returnDay={request.returnDay} pickupUntil={request.pickupUntil} />}
          {!reportIssue && <div className="member-flow-actions member-active-pickup-primary">
            <Link to={detailsPath}>ย้อนกลับ</Link>
            {windowState === 'early' ? <button disabled>ยังรับไม่ได้</button>
              : <button className="member-flow-primary" onClick={() => setReportIssue(true)}>แจ้งปัญหา</button>}
          </div>}
          {!reportIssue && windowState === 'late' && <div className="member-flow-actions member-active-pickup-primary member-ready-cancel">
            <Link to={`${backTo}/cancel`}>ยกเลิกคำขอ</Link>
          </div>}
        </>}
        {(receipt || canEditEvidence) && <section className="member-booking-panel member-pickup-evidence">
          <h2>{reportIssue ? photos.length ? `ภาพประกอบปัญหา · แนบแล้ว ${photos.length} รูป` : 'แนบภาพปัญหา (ถ้ามี)'
            : !receipt && !photos.length ? 'ภาพหลักฐานการรับ * · อย่างน้อย 1 รูป' : `ภาพหลักฐานการรับ · ${photos.length} รูป`}</h2>
          {(reportIssue || partialPickup) && !review && !photos.length && <label className="member-issue-photo-placeholder" htmlFor={photoInputId}><img src={issueCamera} alt="" /></label>}
          <div className="member-pickup-photos">
            {photos.map((photo, index) => (
              <div key={index}>
                <button type="button" onClick={() => { setPreview(photo); photoDialog.current?.showModal() }} aria-label={`ดูรูปหลักฐาน ${index + 1}`}><img src={photo} alt="" /></button>
                {editablePhotos && (reportIssue || managePhotos) && <button type="button" onClick={() => removePhoto(index)}>ลบรูปที่ {index + 1}</button>}
              </div>
            ))}
            {collectionGallery && (canAddPhoto ? <label className="member-photo-upload member-pickup-photo-slot">+ เพิ่มภาพ{photoInput}</label>
              : <span className="member-pickup-photo-slot" aria-label="แนบภาพครบ 2 รูป">ครบ 2 รูป</span>)}
          </div>
          {!receipt && <p>ถ่ายให้เห็นรายการ จำนวน และสภาพอุปกรณ์ก่อนนำไปใช้งาน</p>}
          {canAddPhoto && !collectionGallery && <label className="member-photo-upload">{photos.length ? 'เพิ่มภาพหลักฐาน' : reportIssue ? 'แนบภาพปัญหา (ถ้ามี)' : partialPickup ? 'ถ่ายภาพของที่ได้รับ' : 'ถ่ายภาพอุปกรณ์'}{photoInput}</label>}
          {collectionGallery && <button type="button" className="member-pickup-manage-photos" aria-expanded={managePhotos}
            onClick={() => setManagePhotos(!managePhotos)}>{managePhotos ? 'เสร็จสิ้น' : 'ถ่ายใหม่ / ลบภาพ'}</button>}
          {receiptOutcome && receiptOutcome.reserved > 0 && <p>ภาพที่แนบตอนรับจริง {receiptOutcome.received} ชิ้น<br />อีก {receiptOutcome.reserved} ชิ้นยังมีปัญหาและคงยอดสำรองไว้</p>}
          {receiptOutcome && !receiptOutcome.reserved && confirmedAt && <p>ยืนยันรับ {formatPickupTime(confirmedAt)} น. → กำลังยืม</p>}
        </section>}
        {showingIssue && !reportedIssue && <section className="member-booking-panel member-booking-form">
          <h2>{issue}</h2>
          <label>รายละเอียดเพิ่มเติม<textarea disabled={review} value={note} onChange={(event) => setNote(event.target.value)} /></label>
        </section>}
        {reportedIssue && <>
          <details className="member-issue-reported-details">
            <summary>ได้รับไม่ครบหรือพบปัญหา?</summary>
            <div className="member-booking-panel">
              <p>{reportedIssue.reason}</p>
              {reportedIssue.note && <p>{reportedIssue.note}</p>}
              {reportedIssue.photos.length > 0 && <div className="member-pickup-photos">
                {reportedIssue.photos.map((photo, index) => <button key={index} type="button"
                  aria-label={`ดูรูปหลักฐาน ${index + 1}`} onClick={() => { setPreview(photo); photoDialog.current?.showModal() }}>
                  <img src={photo} alt="" />
                </button>)}
              </div>}
            </div>
          </details>
          <section className="member-booking-panel member-pickup-reminder" role="status">
            <h2>ส่งรายงานแล้ว · {reportedIssue.reason === 'อุปกรณ์ / Asset ID ไม่ตรง' ? 'Asset ID ไม่ตรง' : reportedIssue.reason}</h2>
            <p>ส่งข้อมูลปัญหาให้ชมรมแล้ว<br />ยังไม่เปลี่ยนเป็นกำลังยืมและยังไม่คืนยอดเข้าคลัง</p>
          </section>
          <div className="member-flow-actions member-active-pickup-primary">
            <Link to={backTo}>ย้อนกลับ</Link><Link className="member-flow-primary" to={backTo}>กลับคำขอยืม</Link>
          </div>
        </>}
        {receipt && <PickupReceiptSummary request={request} />}
        {canEditEvidence && !reportIssue && !partialPickup && unreceived === 0 && <section className="member-booking-panel member-pickup-reminder">
          <h2>ก่อนยืนยันการรับ</h2>
          <p>{reducedPickup ? photos.length ? `แนบภาพแล้ว ${photos.length} รูป · ไม่คืนยอดสำรองซ้ำ` : 'ถ่ายภาพอย่างน้อย 1 รูป'
            : request.club === 'ชมรมดนตรี' ? <>รับเอง ณ จุดรับชมรมดนตรี<br />ตรวจของและถ่ายภาพก่อนยืนยันรับ</>
            : 'ยืนยันเมื่อได้รับของแล้ว ระบบจะบันทึกผู้รับ เวลา และแจ้งให้ชมรมทราบ'}</p>
        </section>}
        {!outsideWindow && partialPickup && <section className="member-booking-panel member-pickup-reminder" role="status">
          <h2>{partialPickup === 'missing' ? 'รับไม่ครบ · แจ้งชมรมตรวจสอบ' : 'ก่อนยืนยันการรับ'}</h2>
          {unreceived === 0 ? <p>ปรับจำนวนที่รับจริงให้เหลือน้อยกว่าจำนวนที่อนุมัติ</p>
            : received === 0 ? <p>หากไม่ได้รับอุปกรณ์เลย ให้เลือกแจ้งปัญหาแทนการยืนยันรับ</p>
            : partialPickup === 'missing' ? <p>{missingLines.join(' · ')} ยังไม่ได้รับ<br />คงยอดสำรอง {unreceived} ชิ้นไว้จนกว่าชมรมตรวจสอบ</p>
            : <p>{photos.length ? `แนบภาพแล้ว ${photos.length} รูป` : 'ถ่ายภาพอย่างน้อย 1 รูป'}<br />
              คืนยอดสำรอง {unreceived} ชิ้นเมื่อยืนยันสำเร็จ</p>}
        </section>}
        {review && partialPickup === 'voluntary' && <BookingSchedule pickupLocation={request.location} items={request.items} returnDay={request.returnDay} pickupUntil={request.pickupUntil} />}
        <dialog ref={photoDialog} className="member-request-dialog member-pickup-photo-preview" aria-labelledby="pickup-photo-title">
          <h2 id="pickup-photo-title">{reportIssue ? 'ภาพประกอบปัญหา' : 'ภาพหลักฐานการรับ'}</h2>
          {preview && <img src={preview} alt="ภาพหลักฐานที่แนบ" />}
          <p>{request.id} · {activityTitle}</p>
          {partialPickup && <p>รับจริง {received} จาก {approvedTotal} ชิ้น
            {missingLines.length > 0 && <> · ยังไม่ได้รับ {missingLines.join(' · ')}</>}</p>}
          <form method="dialog" className="member-flow-actions"><button className="member-flow-primary">ปิดภาพ</button></form>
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
          {review ? <button onClick={() => setReview(false)}>กลับไปแก้ไข</button>
            : reportIssue ? <button onClick={() => setIssue('')}>ย้อนกลับ</button> : <Link to={formBackTo}>{reducedPickup ? 'กลับรายละเอียดการรับ' : 'ย้อนกลับ'}</Link>}
          <button className="member-flow-primary" disabled={working || !valid || Boolean(saveState)} onClick={() => review || reducedPickup ? save() : setReview(true)}>
            {working ? 'กำลังอ่านภาพ…' : reducedPickup ? 'ยืนยันรับอุปกรณ์' : review ? confirmLabel : 'ตรวจทาน'}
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
