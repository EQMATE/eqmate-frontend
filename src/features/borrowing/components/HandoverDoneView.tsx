import StatusBadge from '../../../components/member/StatusBadge'
import Timeline from '../../../components/common/Timeline'
import Avatar from '../../../components/ui/Avatar'
import Badge from '../../../components/ui/Badge'
import Button from '../../../components/ui/Button'
import { cardClass } from '../../../components/ui/card'
import Icon from '../../../components/ui/Icon'
import PhotoTile from '../../../components/ui/PhotoTile'
import { AUTO_RELEASE_TEXT } from '../../../services/pickupRule'
import { HANDOVER_LIST, totalQuantity } from '../handover'
import type { Handover } from '../handoverTypes'
import HandoverScreen, { StatusNotice } from './HandoverScreen'

const sectionTitle = 'text-caption font-bold text-text-label'

/** "ส่งมอบสำเร็จ" (`1:3569`). */
export default function HandoverDoneView({ id }: { id: string }) {
  return (
    <HandoverScreen
      id={id}
      title="ส่งมอบสำเร็จ"
      subtitle={(handover) =>
        handover.handedOver ? `#${handover.code} · สถานะเปลี่ยนเป็น Active` : `#${handover.code}`
      }
    >
      {(handover) => <DoneContent handover={handover} />}
    </HandoverScreen>
  )
}

function DoneContent({ handover }: { handover: Handover }) {
  const { handedOver, borrower } = handover
  const receipt = `${HANDOVER_LIST}/${handover.id}`

  // Never show a success screen for something that was not handed over.
  if (!handedOver) {
    const message = handover.autoReleased ? AUTO_RELEASE_TEXT : 'รายการนี้ยังไม่ได้ส่งมอบ'
    return <StatusNotice message={message} action="ดูรายการ" to={receipt} />
  }

  const total = totalQuantity(handover.items)
  const signers = [
    {
      name: handover.staffName,
      detail: `ผู้ส่งมอบ · Staff ${handover.ownerClubName}`,
      tone: 'brand' as const,
    },
    { name: borrower.name, detail: 'ผู้รับ · ยืนยันผ่าน CMU Account', tone: 'success' as const },
  ]
  const rows = [
    ['เวลาส่งมอบ', `${handedOver.date} ${handedOver.time}`],
    ['สถานที่', handover.location],
    ['Transaction', `${handover.code} · ${handover.receiptCode}`],
  ]
  const approval = total < handover.requestedTotal ? 'อนุมัติบางส่วน' : 'อนุมัติ'

  return (
    <>
      <section
        aria-label="สรุป"
        className={cardClass('frosted', 'flex w-full flex-col items-center gap-2 p-4 text-center')}
      >
        <p className="flex items-center gap-1.5">
          <Badge tone="neutral">Approved</Badge>
          <Icon name="arrowRight" className="size-3.5 text-text-muted" />
          <span className="sr-only">เปลี่ยนเป็น</span>
          <StatusBadge label="กำลังยืม" />
        </p>
        <h2 className="text-headline text-text-primary">{total} ชิ้น อยู่กับผู้ยืมแล้ว</h2>
        <p className="text-meta font-medium text-text-muted">
          กำหนดคืน {handover.returnDateLabel} · อีก {handover.durationDays} วัน
        </p>
      </section>

      <h2 className={sectionTitle}>หลักฐานผู้ส่งมอบและเวลา</h2>
      <section
        aria-label="หลักฐาน"
        className={cardClass('frosted', 'flex w-full flex-col gap-2.5 p-3.5')}
      >
        {signers.map((signer) => (
          <div key={signer.detail} className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <Avatar name={signer.name} size="md" tone={signer.tone} />
              <div className="flex min-w-0 flex-col gap-0.5">
                <p className="truncate text-body text-text-card-title">{signer.name}</p>
                <p className="truncate text-meta font-normal text-text-muted">{signer.detail}</p>
              </div>
            </div>
            <Icon name="shield" className="size-[18px] text-status-success-deep" />
          </div>
        ))}
        <span aria-hidden="true" className="h-px w-full bg-border-chip" />
        <dl className="flex flex-col gap-2.5 text-meta leading-[14px]">
          {rows.map(([label, value]) => (
            <div key={label} className="flex items-center justify-between gap-3">
              <dt className="shrink-0 font-normal text-text-muted">{label}</dt>
              <dd className="min-w-0 truncate text-text-card-title">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="text-meta text-text-muted">ภาพประกอบ {handedOver.photos.length} รูป</p>
        {handedOver.photos.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {handedOver.photos.map((photo, index) => (
              <PhotoTile key={index} src={photo} alt={`ภาพประกอบที่ ${index + 1}`} />
            ))}
          </div>
        )}
      </section>

      <h2 className={sectionTitle}>ประวัติการดำเนินการ</h2>
      <div className={cardClass('frosted', 'w-full p-3.5')}>
        <Timeline
          label="ประวัติการดำเนินการ"
          entries={[
            {
              title: 'ยื่นคำขอ',
              detail: `${handover.submittedLabel} · ${borrower.name}`,
              tone: 'done',
            },
            {
              title: `${approval} (${total}/${handover.requestedTotal})`,
              detail: `${handover.approvedLabel} · ${handover.approvedByName}`,
              tone: 'done',
            },
            {
              title: 'ส่งมอบแล้ว · Active',
              detail: `${handedOver.date} ${handedOver.time.slice(0, 5)} · ${handover.approvedByName}`,
              tone: 'current',
            },
            { title: 'รอคืน', detail: `กำหนด ${handover.returnDateLabel}`, tone: 'next' },
          ]}
        />
      </div>

      <div className="flex w-full gap-2.5">
        <Button variant="outline" className="flex-1" to={receipt}>
          ดูใบส่งมอบ
        </Button>
        <Button className="flex-1" to={HANDOVER_LIST}>
          กลับคิวรอส่งมอบ
        </Button>
      </div>
    </>
  )
}
