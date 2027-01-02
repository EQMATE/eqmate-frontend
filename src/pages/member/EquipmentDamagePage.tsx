import { useId, useState } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import MemberFlowHeading from '../../components/common/MemberFlowHeading'
import BookingSchedule from '../../features/borrowing/components/BookingSchedule'
import PickupEquipmentCard from '../../features/borrowing/components/PickupEquipmentCard'
import camera from '../../assets/member/transactions/pickup-issue-camera.svg'
import RequestCard from '../../features/borrowing/components/RequestCard'
import { readPickupPhoto } from '../../features/borrowing/pickup'
import { saveRequestChange } from '../../features/borrowing/request-changes'
import { getActivities, getRequestExample, pickupSummary } from '../../features/borrowing/tracking'
import type { TrackedRequest } from '../../features/borrowing/tracking'
import { getReviewOutcome } from '../../features/reliability-score/review-outcomes'
import DamageReview from '../../features/reliability-score/components/DamageReview'
import ReviewOutcomePage from '../../features/reliability-score/components/ReviewOutcomePage'
import { getScoreCase } from '../../features/reliability-score/score-data'
import { getEquipment } from '../../features/equipment/catalog'

type Mode = 'report' | 'follow-up' | 'clarification'

export default function EquipmentDamagePage({ mode = 'report' }: { mode?: Mode }) {
  const { requestId } = useParams()
  const { state } = useLocation()
  const [params] = useSearchParams()
  const scenario = params.get('case')
  const example = getRequestExample(requestId, scenario)
  const activity =
    example ??
    getActivities(true).find((entry) => entry.requests.some((request) => request.id === requestId))
  const tracked = activity?.requests.find((entry) => entry.id === requestId)
  // An example keeps its answer in the page state only, so the demo never changes stored data.
  const sent: unknown = example && state?.clarification
  const request = tracked && isClarification(sent) ? { ...tracked, clarification: sent } : tracked
  const activityTitle = activity?.title ?? ''
  const backTo = `/member/borrowings/${requestId ?? ''}`
  const outcome =
    mode === 'follow-up' && requestId === 'TX-PH-003' && !request?.clarification
      ? getReviewOutcome(scenario)
      : undefined
  if (outcome && scenario && request)
    return (
      <ReviewOutcomePage
        outcome={outcome}
        outcomeKey={scenario}
        request={request}
        originCase={typeof state?.scoreCase === 'string' ? state.scoreCase : undefined}
        state={state}
      />
    )

  if (!request?.pickup || (mode !== 'report' && !request.damageReport)) {
    return (
      <>
        <MemberFlowHeading title="แจ้งปัญหาอุปกรณ์" backTo={backTo} backLabel="กลับไปที่คำขอ" />
        <div className="member-booking-content">
          <p className="member-catalog-empty">ไม่พบรายงานปัญหาที่เปิดดูได้</p>
        </div>
      </>
    )
  }

  if (
    mode === 'follow-up' ||
    request.clarification ||
    (mode === 'report' && request.damageReport)
  ) {
    if (request.id === 'TX-MU-002' && request.damageReport) {
      const item = request.items.find(
        (entry) => entry.equipmentId === request.damageReport?.equipmentId,
      )
      const { received } = pickupSummary(request)
      return (
        <>
          <MemberFlowHeading title="ติดตามผลตรวจสอบ" backTo={backTo} backLabel="กลับไปที่คำขอ" />
          <div className="member-booking-content member-pickup-content member-active-pickup member-partial-approval-detail member-damage">
            <RequestCard
              request={request}
              statusLabel="รอตรวจสอบ"
              overview={{ activityTitle, summary: `รับจริง ${received} · แจ้งชำรุด 1`, static: true }}
            />
            <h2>อุปกรณ์ที่กำลังยืม</h2>
            {item && (
              <PickupEquipmentCard
                equipmentId={item.equipmentId}
                assetCode={request.pickupAssetCodes?.[item.equipmentId]}
                requested={item.quantity}
                approved={request.approved?.[item.equipmentId] ?? 0}
                summary={`อนุมัติ ${request.approved?.[item.equipmentId] ?? 0} · รับจริง ${received} ชิ้น`}
              />
            )}
            <section className="member-booking-panel member-pickup-reminder">
              <h2>รอตรวจสอบความเสียหาย</h2>
              <p>
                ส่งรายงานแล้ว · ยังไม่ยืนยันความรับผิด
                <br />
                ติดต่อชมรมและคืนตามกำหนด
              </p>
              <details>
                <summary>ดูรายงานที่ส่งแล้ว</summary>
                <p>{request.damageReport.note}</p>
                {request.clarification ? (
                  <p>ส่งคำชี้แจงแล้ว · {request.clarification.note}</p>
                ) : (
                  <Link to={`${backTo}/issue/clarification`}>ส่งคำชี้แจงเพิ่มเติม</Link>
                )}
              </details>
            </section>
            <BookingSchedule
              items={request.items}
              actualPickup={request.pickup}
              returnDay={request.returnDay}
            />
            <div className="member-flow-actions">
              <Link to={backTo}>กลับรายละเอียดการยืม</Link>
            </div>
          </div>
        </>
      )
    }
    return (
      <DamageReview
        request={request}
        loanTo={backTo}
        clarifyTo={`${backTo}/issue/clarification${example ? `?case=${scenario}` : ''}`}
        score={getScoreCase(example ? 'history' : null).score}
      />
    )
  }
  return (
    <DamageForm
      key={`${request.id}-${mode}`}
      request={request}
      activityTitle={activityTitle}
      clarification={mode === 'clarification'}
      exampleCase={example && scenario ? scenario : undefined}
    />
  )
}

function isClarification(value: unknown): value is NonNullable<TrackedRequest['clarification']> {
  return (
    typeof value === 'object' &&
    value !== null &&
    'kind' in value &&
    value.kind === 'clarification' &&
    'note' in value &&
    typeof value.note === 'string' &&
    'photos' in value &&
    Array.isArray(value.photos)
  )
}

function DamageForm({
  request,
  activityTitle,
  clarification,
  exampleCase,
}: {
  request: TrackedRequest
  activityTitle: string
  clarification: boolean
  exampleCase?: string
}) {
  const inputId = useId()
  const musicReport = request.id === 'TX-MU-002' && !clarification
  const { received: count } = pickupSummary(request)
  const navigate = useNavigate()
  const backTo = `/member/borrowings/${request.id}`
  const statusTo = `${backTo}/issue/status${exampleCase ? `?case=${exampleCase}` : ''}`
  const received = request.items.filter(
    (item) => (request.pickup?.quantities[item.equipmentId] ?? 0) > 0,
  )
  const [equipmentId, setEquipmentId] = useState(
    request.damageReport?.equipmentId ?? received[0]?.equipmentId ?? '',
  )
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

  return (
    <>
      <MemberFlowHeading
        title={title}
        backTo={clarification ? statusTo : backTo}
        backLabel="ย้อนกลับ"
      />
      <form
        className="member-booking-content member-pickup-content member-active-pickup member-partial-approval-detail member-pickup-issue member-damage"
        onSubmit={(event) => {
          event.preventDefault()
          if (loading || !note.trim() || !equipmentId) return
          if (clarification && exampleCase) {
            navigate(statusTo, {
              replace: true,
              state: { clarification: { kind: 'clarification', note: note.trim(), photos } },
            })
            return
          }
          try {
            saveRequestChange(
              request.id,
              clarification
                ? { kind: 'clarification', note: note.trim(), photos }
                : { kind: 'damage-report', equipmentId, note: note.trim(), photos },
            )
            navigate(
              clarification
                ? `/member/borrow/success?case=damage-appeal&request=${encodeURIComponent(request.id)}`
                : `${backTo}/issue/status`,
              { replace: true },
            )
          } catch {
            setError('บันทึกรายงานไม่ได้ กรุณาลองอีกครั้ง')
          }
        }}
      >
        <RequestCard
          request={request}
          statusLabel={clarification ? 'รอตรวจสอบ' : 'กำลังยืม'}
          overview={{
            activityTitle,
            static: true,
            summary: clarification
              ? `${request.id} · ISS-${request.id.replace(/^TX-/, '')}`
              : `รับจริง ${count} · แจ้งชำรุด 1`,
          }}
        />
        {!musicReport && <h2>ตรวจสอบอุปกรณ์ที่ได้รับ</h2>}
        {received.map((item) => {
          const selected = equipmentId === item.equipmentId
          const quantity = request.pickup?.quantities[item.equipmentId]
          return (
            <div className="member-damage-item" key={item.equipmentId}>
              <PickupEquipmentCard
                equipmentId={item.equipmentId}
                assetCode={request.pickupAssetCodes?.[item.equipmentId]}
                requested={item.quantity}
                approved={request.approved?.[item.equipmentId] ?? 0}
                summary={`รับจริง ${quantity} ชิ้น${selected ? (clarification ? ' · พบปัญหา' : ' · พบชำรุด') : ''}`}
              />
              {!clarification && received.length > 1 && (
                <input
                  type="radio"
                  name="damaged-item"
                  value={item.equipmentId}
                  aria-label={`แจ้งชำรุด ${getEquipment(item.equipmentId)?.name ?? item.equipmentId}`}
                  checked={selected}
                  onChange={() => setEquipmentId(item.equipmentId)}
                />
              )}
            </div>
          )
        })}
        {musicReport ? (
          <h2>ตรวจสอบอุปกรณ์ที่ได้รับ</h2>
        ) : (
          <section className="member-booking-panel member-pickup-evidence">
            <h2>{photos.length ? 'ภาพประกอบปัญหา · แนบแล้ว 1 รูป' : 'แนบภาพปัญหา (ถ้ามี)'}</h2>
            {photos.length ? (
              <div className="member-pickup-photos">
                <img src={photos[0]} alt="ภาพปัญหาที่แนบ" />
              </div>
            ) : (
              <label className="member-issue-photo-placeholder" htmlFor={inputId}>
                <img src={camera} alt="" />
              </label>
            )}
            <p>ถ่ายให้เห็นรายการ จำนวน และสภาพอุปกรณ์ก่อนนำไปใช้งาน</p>
            {photos.length ? (
              <button className="member-photo-upload" type="button" onClick={() => setPhotos([])}>
                ลบภาพ / ถ่ายใหม่
              </button>
            ) : (
              <label className="member-photo-upload">
                แนบภาพปัญหา (ถ้ามี)
                <input
                  id={inputId}
                  type="file"
                  aria-label="แนบภาพปัญหา"
                  accept="image/png,image/jpeg,image/webp"
                  disabled={loading}
                  onChange={(event) => {
                    const file = event.target.files?.[0]
                    if (file) void addPhoto(file)
                    event.target.value = ''
                  }}
                />
              </label>
            )}
          </section>
        )}
        <section className="member-booking-panel member-booking-form">
          <label>
            {clarification ? 'เหตุผลที่ต้องการชี้แจง' : 'รายละเอียดปัญหา'} *
            <textarea required value={note} onChange={(event) => setNote(event.target.value)} />
          </label>
        </section>
        {error && <p role="alert">{error}</p>}
        <div className="member-flow-actions">
          <button
            className="member-flow-primary"
            disabled={loading || !note.trim() || !equipmentId}
          >
            {clarification ? 'ส่งคำชี้แจง' : 'ส่งรายงานปัญหา'}
          </button>
        </div>
        <div className="member-flow-actions">
          <Link to={clarification ? statusTo : backTo}>
            {clarification ? 'กลับหน้าติดตามผล' : 'กลับรายละเอียดการยืม'}
          </Link>
        </div>
      </form>
    </>
  )
}
