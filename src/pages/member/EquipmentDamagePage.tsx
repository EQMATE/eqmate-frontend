import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import MemberFlowHeading from '../../components/common/MemberFlowHeading'
import RequestCard from '../../features/borrowing/components/RequestCard'
import { readPickupPhoto } from '../../features/borrowing/pickup'
import { saveRequestChange } from '../../features/borrowing/request-changes'
import { getTrackedRequest } from '../../features/borrowing/tracking'
import type { TrackedRequest } from '../../features/borrowing/tracking'
import { getReviewOutcome } from '../../features/reliability-score/review-outcomes'
import { scoreCaseQuery } from '../../features/reliability-score/score-data'
import { getEquipment } from '../../features/equipment/catalog'

type Mode = 'report' | 'follow-up' | 'clarification'

export default function EquipmentDamagePage({ mode = 'report' }: { mode?: Mode }) {
  const { requestId } = useParams()
  const { state } = useLocation()
  const request = getTrackedRequest(requestId)
  const [params] = useSearchParams()
  const returnInvestigation = params.get('case') === 'return-investigation'
  const originScoreQuery = typeof state?.scoreCase === 'string' ? scoreCaseQuery(state.scoreCase) : ''
  const outcome = mode === 'follow-up' && requestId === 'TX-PH-003' ? getReviewOutcome(params.get('case')) : undefined
  const backTo = `/member/borrowings/${requestId ?? ''}`
  if (outcome && request) return <>
    <MemberFlowHeading title={outcome.heading} subtitle="Reliability Score" backTo={returnInvestigation && !originScoreQuery ? `${backTo}/return` : `/member/reliability-score${originScoreQuery}`}
      backState={state} backLabel={returnInvestigation && !originScoreQuery ? 'กลับรายละเอียดการคืน' : 'กลับหน้าคะแนน'} />
    <div className="member-booking-content member-score">
      <div className="member-detail-name"><h2>รายละเอียดเหตุการณ์</h2><span>{outcome.label}</span></div>
      <section className="member-booking-panel"><h2>{outcome.title}</h2><strong className="member-score-impact" data-sign={outcome.impact[0]}>{outcome.impact}</strong><p>{outcome.summary}</p><small>{request.id} · ISS-PH-003</small></section>
      <section className="member-booking-panel"><h2>รายละเอียดเหตุการณ์</h2>{outcome.detail.map((line) => <p key={line}>{line}</p>)}</section>
      <section className="member-booking-panel"><h2>ผลต่อสิทธิ์การยืม</h2><strong>{outcome.permission}</strong><p>{outcome.permissionDetail}</p></section>
      <div className="member-flow-actions member-stacked-actions">
        {outcome.permission === 'ระงับสิทธิ์' && request.damageReport && !request.clarification && <Link className="member-flow-primary" to={`${backTo}/issue/clarification`}>ส่งคำชี้แจง / โต้แย้ง</Link>}
        <Link className="member-flow-primary" to={`${backTo}/return${originScoreQuery}`} state={state}>ดูรายละเอียดการคืน</Link>
        <Link to={`/member/reliability-score?case=${returnInvestigation ? 'investigation' : encodeURIComponent(params.get('case') ?? '')}`}>กลับหน้าคะแนน</Link>
      </div>
    </div>
  </>

  if (!request?.pickup || (mode !== 'report' && !request.damageReport)) {
    return <>
      <MemberFlowHeading title="แจ้งปัญหาอุปกรณ์" backTo={backTo} backLabel="กลับไปที่คำขอ" />
      <div className="member-booking-content"><p className="member-catalog-empty">ไม่พบรายงานปัญหาที่เปิดดูได้</p></div>
    </>
  }

  if (mode === 'follow-up' || request.clarification || (mode === 'report' && request.damageReport)) {
    return <>
      <MemberFlowHeading title="ติดตามผลตรวจสอบ" subtitle="Reliability Score" backTo={backTo} backLabel="กลับไปที่คำขอ" />
      <div className="member-booking-content member-score">
        <h2>รายละเอียดเหตุการณ์</h2>
        <section className="member-booking-panel">
          <h2>รอตรวจสอบความเสียหาย</h2><strong className="member-score-impact">ยังไม่หักคะแนน</strong><p>ยังไม่ยืนยันความรับผิด</p><p>{request.id} · {request.club}</p>
        </section>
        <section className="member-booking-panel">
          <h2>รายละเอียดเหตุการณ์</h2><p>บันทึกรายงานและหลักฐานแล้ว</p>
          <p>{request.damageReport?.note}</p>
          {!!request.damageReport?.photos.length && <div className="member-pickup-photos">{request.damageReport.photos.map((photo, index) => <img src={photo} key={index} alt={`หลักฐาน ${index + 1}`} />)}</div>}
          <p>Staff ตรวจสภาพก่อนรับและผลตรวจคืน</p><strong>ยังไม่สรุปความรับผิด</strong>
          {request.clarification && <><strong>ส่งคำชี้แจงแล้ว</strong><p>{request.clarification.note}</p></>}
        </section>
        <section className="member-booking-panel"><h2>ผลต่อสิทธิ์การยืม</h2><p>ยังไม่มีข้อจำกัดจากเหตุการณ์นี้ · ต้องคืนตามกำหนด</p></section>
        <div className="member-flow-actions member-stacked-actions">
          {!request.clarification && <Link className="member-flow-primary" to={`${backTo}/issue/clarification`}>ส่งคำชี้แจงเพิ่มเติม</Link>}
          <Link to="/member/reliability-score">กลับหน้าคะแนน</Link><Link to={backTo}>กลับรายละเอียดการยืม</Link>
        </div>
      </div>
    </>
  }
  return <DamageForm key={`${request.id}-${mode}`} request={request} clarification={mode === 'clarification'} />
}

function DamageForm({ request, clarification }: { request: TrackedRequest; clarification: boolean }) {
  const navigate = useNavigate()
  const backTo = `/member/borrowings/${request.id}`
  const received = request.items.filter((item) => (request.pickup?.quantities[item.equipmentId] ?? 0) > 0)
  const [equipmentId, setEquipmentId] = useState(received[0]?.equipmentId ?? '')
  const [note, setNote] = useState('')
  const [photos, setPhotos] = useState<string[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const title = clarification ? 'ส่งคำชี้แจง' : 'แจ้งปัญหาอุปกรณ์'

  async function addPhoto(file: File) {
    setLoading(true)
    setError('')
    try {
      setPhotos([await readPickupPhoto(file)])
    } catch {
      setError('อ่านรูปไม่ได้ กรุณาเลือกรูป PNG, JPEG หรือ WebP')
    } finally {
      setLoading(false)
    }
  }

  return <>
    <MemberFlowHeading title={title} backTo={clarification ? `${backTo}/issue/status` : backTo} backLabel="ย้อนกลับ" />
    <form className="member-booking-content member-booking-form" onSubmit={(event) => {
      event.preventDefault()
      if (!note.trim() || (!clarification && !equipmentId)) return
      try {
        saveRequestChange(request.id, clarification
          ? { kind: 'clarification', note: note.trim(), photos }
          : { kind: 'damage-report', equipmentId, note: note.trim(), photos })
        navigate(`${backTo}/issue/status`, { replace: true })
      } catch {
        setError('บันทึกรายงานไม่ได้ กรุณาลองอีกครั้ง')
      }
    }}>
      <RequestCard request={request} />
      <h2>ตรวจสอบอุปกรณ์ที่ได้รับ</h2>
      {received.map((item) => {
        const equipment = getEquipment(item.equipmentId)
        return <label className="member-booking-panel" key={item.equipmentId}>
          <span className="member-booking-item">
            {!clarification && <input type="radio" name="damaged-item" value={item.equipmentId} checked={equipmentId === item.equipmentId} onChange={() => setEquipmentId(item.equipmentId)} />}
            {equipment && <img src={equipment.image} alt="" />}
            <span><strong>{equipment?.name}</strong><br />{item.equipmentId}<br />รับจริง {request.pickup?.quantities[item.equipmentId]} ชิ้น</span>
          </span>
        </label>
      })}
      <section className="member-booking-panel">
        <h2>แนบภาพปัญหา (ถ้ามี)</h2>
        <div className="member-pickup-photos">
          {photos.map((photo, index) => <img key={index} src={photo} alt={`ภาพปัญหา ${index + 1}`} />)}
          <label className="member-photo-upload">＋ เพิ่มภาพ<input type="file" aria-label="แนบภาพปัญหา" accept="image/png,image/jpeg,image/webp" disabled={loading} onChange={(event) => {
            const file = event.target.files?.[0]
            if (file) void addPhoto(file)
            event.target.value = ''
          }} /></label>
        </div>
        {!!photos.length && <button type="button" onClick={() => setPhotos([])}>ลบภาพ</button>}
        <p>ถ่ายให้เห็นรายการ จำนวน และสภาพอุปกรณ์</p>
      </section>
      <section className="member-booking-panel">
        <label>{clarification ? 'เหตุผลที่ต้องการชี้แจง' : 'รายละเอียดปัญหา'} *<textarea required value={note} onChange={(event) => setNote(event.target.value)} /></label>
      </section>
      {error && <p role="alert">{error}</p>}
      <div className="member-flow-actions"><button className="member-flow-primary" disabled={loading || !note.trim()}>{clarification ? 'ส่งคำชี้แจง' : 'ส่งรายงานปัญหา'}</button></div>
    </form>
  </>
}
