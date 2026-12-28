import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Timeline from '../../../components/common/Timeline'
import Button from '../../../components/ui/Button'
import { cardClass } from '../../../components/ui/card'
import Icon from '../../../components/ui/Icon'
import { NO_SHOW_GRACE_HOURS } from '../../../config/operatingHours'
import { useOnlineStatus } from '../../../hooks/useOnlineStatus'
import { MOCK_NOW } from '../../../services/mockToday'
import {
  AUTO_RELEASE_TEXT,
  isNoShow,
  overdueText,
  pickupWindowEnd,
  releaseDeadline,
} from '../../../services/pickupRule'
import { formatNumericDateTime } from '../../../utils/date'
import { HANDOVER_LIST, handoverListPath, totalQuantity } from '../handover'
import { useCancelNoShow } from '../handoverApi'
import type { Handover } from '../handoverTypes'
import BorrowerSummaryCard from './BorrowerSummaryCard'
import CancelNoShowDialog from './CancelNoShowDialog'
import HandoverScreen, { StatusNotice } from './HandoverScreen'

/** "ไม่มารับตามกำหนด" (`1:3679`). */
export default function NoShowView({ id }: { id: string }) {
  return (
    <HandoverScreen
      id={id}
      title="ไม่มารับตามกำหนด"
      subtitle={(handover) => `#${handover.code} · ${handover.borrower.name}`}
      fallback={handoverListPath('no-show')}
    >
      {(handover) => <NoShowContent handover={handover} />}
    </HandoverScreen>
  )
}

function NoShowContent({ handover }: { handover: Handover }) {
  const navigate = useNavigate()
  const online = useOnlineStatus()
  const cancel = useCancelNoShow(handover.id)
  const [open, setOpen] = useState(false)
  const { borrower } = handover

  if (!isNoShow(handover, MOCK_NOW)) {
    return (
      <StatusNotice
        message={
          handover.autoReleased
            ? AUTO_RELEASE_TEXT
            : handover.status === 'cancelled'
              ? 'ยกเลิกคำขอนี้แล้ว'
              : 'รายการนี้ไม่ได้อยู่ในสถานะไม่มารับ'
        }
        action="กลับรายการไม่มารับ"
        to={handoverListPath('no-show')}
      />
    )
  }

  const windowEnd = formatNumericDateTime(pickupWindowEnd(handover.borrowDate))
  const equipment = handover.items
    .map((item) => `${item.name} ×${item.approvedQuantity}`)
    .join(', ')
  // "ติดต่อ" has no designed target: opens the mail app. MOCK address (no contact data yet).
  const contact = `mailto:${borrower.studentId}@example.com?subject=${encodeURIComponent(`#${handover.code} ไม่มารับอุปกรณ์`)}`

  return (
    <>
      <section
        aria-label="เกินกำหนดรับ"
        className="flex w-full flex-col gap-1.5 rounded-lg bg-overdue-surface p-4 shadow-neu-card"
      >
        <h2 className="flex items-center gap-2 text-headline text-status-danger-text">
          <Icon name="clock" className="size-[22px]" />
          {/* PROPOSAL: `1:3679` says "เกิน 24 ชั่วโมงแล้ว", but the 24 h have not passed here. */}
          เลยเวลารับแล้ว
        </h2>
        <p className="text-meta font-medium text-text-card-title">
          ครบกำหนดรับ {windowEnd} · ผ่านมา {overdueText(handover.borrowDate, MOCK_NOW)}
        </p>
      </section>

      <BorrowerSummaryCard
        borrower={borrower}
        badge={{ label: 'ไม่มารับ', tone: 'danger' }}
        rows={[
          ['อุปกรณ์', equipment],
          ['ยอดที่ถูกจองไว้', `${totalQuantity(handover.items)} ชิ้น`],
        ]}
      />

      <h2 className="text-caption font-bold text-text-label">ลำดับเหตุการณ์</h2>
      <div className={cardClass('frosted', 'w-full p-3.5')}>
        <Timeline
          label="ลำดับเหตุการณ์"
          entries={[
            { title: 'อนุมัติแล้ว', detail: handover.approvedLabel, tone: 'done' },
            // Only a recorded reminder is shown.
            ...(handover.remindedAtLabel
              ? [
                  {
                    title: 'แจ้งเตือนผู้ยืมให้มารับ',
                    detail: handover.remindedAtLabel,
                    tone: 'done' as const,
                  },
                ]
              : []),
            { title: 'ครบกำหนดรับ', detail: windowEnd, tone: 'done' },
            // Still ahead. `1:3679` adds "· แจ้ง Staff อัตโนมัติ": left out, no push exists.
            {
              title: `ครบ ${NO_SHOW_GRACE_HOURS} ชม. ไม่มารับ`,
              detail: formatNumericDateTime(releaseDeadline(handover.borrowDate)),
              tone: 'next',
            },
          ]}
        />
      </div>

      <p className="flex w-full items-center gap-1.5 rounded-[8px] bg-status-warning-tint px-2.5 py-2 text-meta font-medium text-status-warning-deep">
        <Icon name="alertThin" className="size-3.5" />
        <span className="min-w-0 flex-1">
          เมื่อยกเลิก ระบบจะคืนยอดจองเข้าคลัง และบันทึก “ไม่มารับ” ในประวัติผู้ยืม
        </span>
      </p>

      {/* ติดต่อ has its own row so ยกเลิก and ส่งมอบ → sit side by side without overflowing at 360 px. */}
      <div className="flex w-full flex-col gap-2.5">
        <a
          href={contact}
          className="flex w-full items-center justify-center gap-1.5 rounded-sm border-[1.5px] border-brand-primary bg-white px-4 py-3 text-toggle-label text-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
        >
          <Icon name="mail" className="h-3.5 w-[17px]" />
          ติดต่อ
        </a>
        <div className="flex w-full gap-2.5">
          <Button
            variant="danger"
            className="flex-1"
            aria-haspopup="dialog"
            disabled={!online}
            onClick={() => setOpen(true)}
            icon={<Icon name="x" className="size-3.5" />}
          >
            ยกเลิกคำขอ
          </Button>
          <Button
            variant="success"
            className="flex-1"
            to={`${HANDOVER_LIST}/${handover.id}/confirm`}
          >
            ส่งมอบ →
          </Button>
        </div>
      </div>

      <CancelNoShowDialog
        open={open}
        summary={`#${handover.code} · ${borrower.name} · ${equipment}`}
        onClose={() => {
          setOpen(false)
          cancel.reset()
        }}
        onConfirm={() =>
          cancel.mutate(undefined, {
            onSuccess: () => navigate(handoverListPath('no-show'), { replace: true }),
          })
        }
        submitting={cancel.isPending}
        error={cancel.isError ? cancel.error.message : null}
        disabled={!online}
      />
    </>
  )
}
