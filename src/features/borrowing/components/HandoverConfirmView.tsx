import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import LeaveGuard from '../../../components/common/LeaveGuard'
import Button from '../../../components/ui/Button'
import { cardClass } from '../../../components/ui/card'
import PhotoUpload from '../../../components/ui/PhotoUpload'
import { useOnlineStatus } from '../../../hooks/useOnlineStatus'
import { MOCK_TODAY } from '../../../services/mockToday'
import { AUTO_RELEASE_TEXT } from '../../../services/pickupRule'
import { allUnitIds, HANDOVER_LIST, handoverChanged, initialLotQuantities, periodRange, validateHandover } from '../handover'
import { useConfirmHandover } from '../handoverApi'
import type { ConfirmHandoverPayload, Handover } from '../handoverTypes'
import BorrowerSummaryCard from './BorrowerSummaryCard'
import { PoolLotCard, TrackableCheckCard } from './HandoverChecklist'
import HandoverScreen, { StatusNotice } from './HandoverScreen'

const sectionTitle = 'text-caption font-bold text-text-label'

/** "ยืนยันส่งมอบ" (`1:3452`). */
export default function HandoverConfirmView({ id }: { id: string }) {
  return (
    <HandoverScreen
      id={id}
      title="ยืนยันส่งมอบ"
      subtitle={(handover) =>
        // "วันนี้" only for today's queue; another day shows the record's own pickup date (E2b-Q5).
        handover.borrowDate === MOCK_TODAY
          ? `#${handover.code} · คิวรอรับวันนี้ ${handover.pickupTime}`
          : `#${handover.code} · นัดรับ ${handover.borrowDateLabel} ${handover.pickupTime} น.`
      }
    >
      {(handover) => <ConfirmContent handover={handover} />}
    </HandoverScreen>
  )
}

function ConfirmContent({ handover }: { handover: Handover }) {
  const navigate = useNavigate()
  const online = useOnlineStatus()
  const confirm = useConfirmHandover(handover.id)
  // As designed, every ID starts verified and the lots start at the approved quantity.
  const [initial] = useState(() => ({
    verifiedUnitIds: allUnitIds(handover.items),
    lotQuantities: initialLotQuantities(handover.items),
  }))
  const [verifiedUnitIds, setVerifiedUnitIds] = useState(initial.verifiedUnitIds)
  const [lotQuantities, setLotQuantities] = useState(initial.lotQuantities)
  const [photos, setPhotos] = useState<string[]>([])
  const [submitted, setSubmitted] = useState(false)

  // Release the local previews when leaving without handing over.
  const unsent = useRef<string[]>([])
  useEffect(() => () => unsent.current.forEach((photo) => URL.revokeObjectURL(photo)), [])

  if (handover.status !== 'waiting') {
    return (
      <StatusNotice
        message={handover.autoReleased ? AUTO_RELEASE_TEXT : 'รายการนี้ไม่อยู่ในคิวรอส่งมอบแล้ว'}
        action="ดูใบส่งมอบ"
        to={`${HANDOVER_LIST}/${handover.id}`}
      />
    )
  }

  const payload: ConfirmHandoverPayload = { verifiedUnitIds, lotQuantities, photos }
  const invalid = validateHandover(handover.items, payload)
  const trackables = handover.items.filter((item) => item.trackingType === 'trackable')
  const pools = handover.items.filter((item) => item.trackingType === 'pool')

  const submit = () => {
    setSubmitted(true)
    if (invalid || !online) return
    // The record keeps the previews from here on, even if the user leaves while it is saving.
    unsent.current = []
    confirm.mutate(payload, {
      onSuccess: () => navigate(`${HANDOVER_LIST}/${handover.id}/done`, { replace: true }),
      onError: () => {
        unsent.current = photos
      },
    })
  }

  return (
    <>
      <LeaveGuard when={handoverChanged(initial, payload) && !confirm.isPending} />
      <BorrowerSummaryCard
        borrower={handover.borrower}
        badge={{ label: 'Approved', tone: 'success' }}
        rows={[
          ['ช่วงยืม', periodRange(handover.borrowDateLabel, handover.returnDateLabel)],
          [
            'คำขอ',
            `#${handover.requestCode} · อนุมัติ ${handover.approvedLabel.replace('/2569', '')}`,
          ],
        ]}
      />

      {trackables.length > 0 && <h2 className={sectionTitle}>Trackable · ตรวจ ID รายชิ้น</h2>}
      {trackables.map((item) => (
        <TrackableCheckCard
          key={item.code}
          item={item}
          verifiedIds={verifiedUnitIds}
          onToggle={(unitId) =>
            setVerifiedUnitIds((current) =>
              current.includes(unitId)
                ? current.filter((entry) => entry !== unitId)
                : [...current, unitId],
            )
          }
        />
      ))}

      {pools.length > 0 && <h2 className={sectionTitle}>Pool · ยืนยันจำนวนและข้อมูล lot</h2>}
      {pools.map((item) => (
        <PoolLotCard
          key={item.code}
          item={item}
          quantities={lotQuantities[item.code] ?? {}}
          onChange={(lotId, value) =>
            setLotQuantities((current) => ({
              ...current,
              [item.code]: { ...current[item.code], [lotId]: value },
            }))
          }
        />
      ))}

      <h2 className={sectionTitle}>หลักฐานตอนส่งมอบ</h2>
      <div className={cardClass('frosted', 'flex w-full flex-col gap-2.5 p-3.5')}>
        <p className="text-meta font-normal text-text-muted">ถ่ายสภาพอุปกรณ์ก่อนส่งมอบ (ไม่บังคับ)</p>
        <PhotoUpload
          label="เพิ่มภาพสภาพอุปกรณ์"
          photos={photos}
          onChange={(next) => {
            unsent.current = next
            setPhotos(next)
          }}
        />
      </div>

      {((submitted && invalid) || confirm.isError) && (
        <p role="alert" className="text-meta text-status-danger-text">
          {invalid ?? confirm.error?.message}
        </p>
      )}
      {!online && (
        <p className="text-meta text-status-danger-text">
          ออฟไลน์อยู่ — ต้องเชื่อมต่ออินเทอร์เน็ตเพื่อยืนยันส่งมอบ
        </p>
      )}
      <Button
        variant="success"
        className="w-full"
        disabled={!online}
        loading={confirm.isPending}
        onClick={submit}
      >
        ยืนยันส่งมอบ
      </Button>
    </>
  )
}
