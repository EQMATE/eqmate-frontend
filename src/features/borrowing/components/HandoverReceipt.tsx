import Icon from '../../../components/ui/Icon'
import PhotoTile from '../../../components/ui/PhotoTile'
import { MOCK_NOW } from '../../../services/mockToday'
import { AUTO_RELEASE_TEXT, isNoShow } from '../../../services/pickupRule'
import { cn } from '../../../utils/cn'
import { shortDate, totalQuantity } from '../handover'
import type { Handover, HandoverItem, HandoverStatus } from '../handoverTypes'

const statusLabel: Record<HandoverStatus, string> = {
  waiting: 'รอส่งมอบ',
  completed: 'Active · กำลังยืม',
  cancelled: 'ยกเลิกแล้ว',
  returned: 'คืนแล้ว',
}

/** A no-show (grace period or released) reads ไม่มารับ, not ยกเลิกแล้ว (U-3); a loan closed with สูญหาย / หมด reads เสร็จสิ้น. */
function receiptStatus(handover: Handover): string {
  if (handover.status === 'cancelled' && handover.cancelReason === 'no-show') return 'ไม่มารับ'
  if (isNoShow(handover, MOCK_NOW)) return 'ไม่มารับ'
  if (handover.status === 'returned' && handover.returned?.outcome === 'completed') return 'เสร็จสิ้น'
  return statusLabel[handover.status]
}

const sectionTitle = 'text-micro-xs font-bold text-brand-primary'
const divider = <span aria-hidden="true" className="h-px w-full shrink-0 bg-border-chip" />

function Perforation() {
  return (
    <div aria-hidden="true" className="relative h-[26px] w-full bg-white ticket-perforation">
      <span className="absolute inset-x-5 top-3 h-0.5 dashes-x" />
    </div>
  )
}

function ReceiptItem({ item }: { item: HandoverItem }) {
  const lines =
    item.trackingType === 'trackable'
      ? item.units.map((unit) => ({ id: unit.id, label: unit.id, note: unit.condition }))
      : item.lots
          .filter((lot) => lot.quantity > 0)
          .map((lot) => ({ id: lot.id, label: lot.name, note: `${lot.quantity} ชิ้น` }))

  return (
    <li className="flex w-full flex-col gap-1.5 rounded-md bg-surface-field px-3 py-2.5">
      <div className="flex items-center gap-1.5">
        <Icon
          name={item.trackingType === 'trackable' ? 'tag' : 'layers'}
          className={cn(
            'size-3.5',
            item.trackingType === 'trackable' ? 'text-brand-primary' : 'text-status-success-deep',
          )}
        />
        <p className="min-w-0 flex-1 text-caption text-text-card-title">{item.name}</p>
        <p className="shrink-0 text-[13px] font-bold text-brand-primary">
          ×{item.approvedQuantity}
        </p>
      </div>
      {lines.map((line) => (
        <p key={line.id} className="flex items-center gap-2 pl-5 text-micro">
          <span className="shrink-0 text-text-card-title">{line.label}</span>
          <span className="min-w-0 flex-1 font-normal text-text-muted">{line.note}</span>
        </p>
      ))}
    </li>
  )
}

function Signer({ role, name, detail }: { role: string; name: string; detail: string }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-[3px] rounded-md bg-status-success-tint p-2.5">
      <p className="flex items-center gap-1 text-micro-xs text-status-success-deep">
        <Icon name="shield" className="size-[13px]" />
        {role}
      </p>
      <p className="truncate text-caption font-bold text-text-card-title">{name}</p>
      <p className="truncate text-micro-xs font-medium text-text-muted">{detail}</p>
    </div>
  )
}

/** Ticket-shaped handover receipt (`1:6296`). Before handover it has no signatures or photos. */
export default function HandoverReceipt({ handover }: { handover: Handover }) {
  const { borrower, handedOver } = handover
  // Only a no-show can be cancelled, so a cancelled record was never picked up.
  const cancelled = handover.status === 'cancelled'
  const stats = [
    [cancelled ? 'นัดรับ' : 'รับของ', shortDate(handover.borrowDateLabel)],
    ['กำหนดคืน', shortDate(handover.returnDateLabel)],
    ['ระยะ', `${handover.durationDays} วัน`],
  ]
  const facts = [
    ['BORROWER', borrower.name],
    ['STUDENT ID', borrower.studentId],
    ['BORROWER CLUB', borrower.clubName],
    ['OWNER CLUB', handover.ownerClubName],
    ['REQUEST', `#${handover.requestCode}`],
    ['ACTIVITY', handover.activityName],
    ['LOCATION', handover.location],
    ['TYPE', handover.crossClub ? 'Cross-club' : 'ในชมรม'],
  ]

  return (
    <article aria-label={`ใบส่งมอบ ${handover.receiptCode}`} className="w-full drop-shadow-ticket">
      <div className="flex flex-col gap-2 rounded-t-ticket bg-(image:--gradient-receipt) p-5 text-text-on-brand">
        <div className="flex items-center justify-between gap-2">
          <p className="text-micro font-bold tracking-[2px] text-text-on-brand-soft">
            HANDOVER RECEIPT
          </p>
          <p className="rounded-pill bg-white px-[9px] py-[3px] text-micro whitespace-nowrap text-brand-primary">
            {receiptStatus(handover)}
          </p>
        </div>
        <h2 className="text-ticket-qty">{handover.receiptCode}</h2>
        <p className="text-caption font-medium text-white/90">
          {handedOver
            ? `ส่งมอบ ${handedOver.date} ${handedOver.time} น.`
            : handover.autoReleased
              ? AUTO_RELEASE_TEXT
              : cancelled
                ? `ยกเลิกเพราะไม่มารับตามนัด ${handover.borrowDateLabel} ${handover.pickupTime} น.`
                : `นัดรับ ${handover.borrowDateLabel} ${handover.pickupTime} น.`}
        </p>
        <dl className="flex w-full gap-2 rounded-md bg-white/16 px-3 py-2.5 text-center">
          {stats.map(([label, value]) => (
            <div key={label} className="min-w-0 flex-1">
              <dt className="text-micro-xs text-white/80">{label}</dt>
              <dd className="text-body-strong">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <Perforation />

      <div className="flex flex-col gap-3 bg-white px-[18px] pt-1 pb-[18px]">
        <h3 className={sectionTitle}>ข้อมูลการยืม</h3>
        <dl className="grid grid-cols-2 gap-3">
          {facts.map(([label, value]) => (
            <div key={label} className="flex min-w-0 flex-col gap-[3px]">
              <dt className="text-micro-xs tracking-[0.72px] text-text-muted">{label}</dt>
              <dd className="text-caption font-bold text-text-card-title">{value}</dd>
            </div>
          ))}
        </dl>
        {divider}
        <div className="flex items-center justify-between gap-2">
          <h3 className={sectionTitle}>
            {handedOver ? 'รายการที่ส่งมอบ' : cancelled ? 'รายการที่ไม่ได้ส่งมอบ' : 'รายการที่จะส่งมอบ'}
          </h3>
          <p className="text-meta font-bold text-text-card-title">
            รวม {totalQuantity(handover.items)} ชิ้น
          </p>
        </div>
        <ul className="flex flex-col gap-3">
          {handover.items.map((item) => (
            <ReceiptItem key={item.code} item={item} />
          ))}
        </ul>

        {handedOver && (
          <>
            {divider}
            <h3 className={sectionTitle}>ยืนยันการส่งมอบ</h3>
            <div className="flex items-start gap-2.5">
              <Signer
                role="ผู้ส่งมอบ (Staff)"
                name={handover.staffName}
                detail={`ยืนยันในแอป · ${handedOver.time}`}
              />
              <Signer
                role="ผู้รับ (ผู้ยืม)"
                name={borrower.name}
                detail={`CMU Account · ${handedOver.receiverTime}`}
              />
            </div>
            {divider}
            <h3 className={sectionTitle}>ภาพสภาพตอนส่งมอบ ({handedOver.photos.length})</h3>
            <div className="flex flex-wrap gap-2">
              {handedOver.photos.map((photo, index) => (
                <PhotoTile key={index} size="sm" src={photo} alt={`ภาพสภาพที่ ${index + 1}`} />
              ))}
            </div>
          </>
        )}
      </div>

      <Perforation />

      <div className="rounded-b-ticket bg-white px-4 pt-0.5 pb-4 text-center">
        <p className="text-micro tracking-[2.5px] text-text-muted">
          {handover.receiptCode} · {handover.code}
        </p>
      </div>
    </article>
  )
}
