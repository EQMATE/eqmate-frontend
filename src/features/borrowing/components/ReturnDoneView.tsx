import StatusBadge from '../../../components/member/StatusBadge'
import { statusPresentation } from '../status-labels'
import Badge, { type BadgeTone } from '../../../components/ui/Badge'
import Button from '../../../components/ui/Button'
import { cardClass } from '../../../components/ui/card'
import PhotoTile from '../../../components/ui/PhotoTile'
import { AUTO_RELEASE_TEXT } from '../../../services/pickupRule'
import { formatNumericDate } from '../../../utils/date'
import { requestListPath } from '../requestFilters'
import type { Handover } from '../handoverTypes'
import { tallyText } from '../returnForm'
import {
  emptyTally,
  isLateReturn,
  lineProgress,
  outstandingOf,
  returnDetailPath,
  RETURNS_LIST,
  tallyOfLine,
} from '../returns'
import { StatusNotice } from './HandoverScreen'
import {
  FullyReturned,
  itemCard,
  ProgressFigures,
  ReturnBorrowerCard,
  ReturnScreen,
  sectionTitle,
  TallyLines,
} from './ReturnParts'

/**
 * Return done (`1:1861`): what the last visit recorded and the outcome. Still outstanding (partial) →
 * the loan stays in กำลังยืม; closed → คืนแล้ว (late: เกินกำหนด) or เสร็จสิ้น (wins over lateness, E1-Q2).
 * `1:1861` has no button: "กลับรายการคืน" (and "รับคืนเพิ่ม" while something is out) follow the other done
 * screens (PROPOSAL).
 */
export default function ReturnDoneView({ id }: { id: string }) {
  return (
    <ReturnScreen id={id} subtitle="รายละเอียดการคืนอุปกรณ์">
      {(handover) => <DoneContent handover={handover} />}
    </ReturnScreen>
  )
}

function outcomeBadge(handover: Handover, outstanding: number): { label: string; tone: BadgeTone } {
  if (handover.status !== 'returned') return { label: `ยังค้างคืน ${outstanding} ชิ้น`, tone: 'warning' }
  if (handover.returned?.outcome === 'completed') return { label: 'เสร็จสิ้น', tone: 'brand' }
  return isLateReturn(handover)
    ? { label: 'เกินกำหนด', tone: 'warning' }
    : { label: 'คืนแล้ว', tone: 'success' }
}

function DoneContent({ handover }: { handover: Handover }) {
  const batches = handover.returns ?? []
  const last = batches.at(-1)
  // Never show a done screen for a return that was not recorded. Seeded closed loans have no visit record:
  // they show the outcome without visit details.
  // Never picked up and released by the system: there is nothing to return (E2b-Q8).
  if (handover.autoReleased)
    return <StatusNotice message={AUTO_RELEASE_TEXT} action="กลับรายการคืน" to={RETURNS_LIST} />
  if (!last && handover.status !== 'returned') {
    return (
      <StatusNotice
        message="ยังไม่มีการบันทึกการคืนรายการนี้"
        action="ไปหน้ารับคืน"
        to={returnDetailPath(handover.id)}
      />
    )
  }

  const open = outstandingOf(handover)
  const badge = outcomeBadge(handover, open.total)
  const thisVisit = handover.items
    .map((item) => ({ item, tally: tallyOfLine(last ? [last] : [], item.code) }))
    .filter(({ tally }) => Object.values(tally).some((value) => value > 0))
  const visitTotal = thisVisit.reduce(
    (sum, { tally }) => sum + Object.values(tally).reduce((a, b) => a + b, 0),
    0,
  )
  const photos = last?.photos ?? []

  return (
    <>
      <h2 className={sectionTitle}>ข้อมูลผู้ยืม</h2>
      <ReturnBorrowerCard handover={handover} />

      {/* PROPOSAL (new UI text): the outcome of this visit (not in `1:1861`). */}
      <section
        aria-label="ผลการรับคืน"
        className={cardClass('frosted', 'flex w-full flex-col gap-2 p-3.5')}
      >
        <div className="flex items-center justify-between gap-2">
          <p className="text-body font-semibold text-text-card-title">บันทึกการคืน #{handover.code}</p>
          {statusPresentation(badge.label) ? <StatusBadge label={badge.label} /> : <Badge tone={badge.tone}>{badge.label}</Badge>}
        </div>
        {last && (
          <p className="text-meta font-normal text-text-muted">
            ครั้งที่ {batches.length} · {formatNumericDate(last.date)} {last.time} · รับคืนครั้งนี้{' '}
            {visitTotal} ชิ้น
          </p>
        )}
        {thisVisit.length > 0 && (
          <ul aria-label="บันทึกครั้งนี้" className="flex flex-col gap-1">
            {thisVisit.map(({ item, tally }) => (
              <li
                key={item.code}
                className="flex items-center justify-between gap-2 text-meta text-text-card-title"
              >
                <span className="min-w-0 truncate">{item.name}</span>
                <span className="shrink-0 font-semibold text-brand-indigo">{tallyText(tally)}</span>
              </li>
            ))}
          </ul>
        )}
        {handover.returned && (
          <p className="text-meta font-normal text-text-muted">
            วันที่คืนจริง {formatNumericDate(handover.returned.date)}
          </p>
        )}
        {last?.note && <p className="text-meta text-text-card-title">หมายเหตุ: {last.note}</p>}
        {photos.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {photos.map((photo, index) => (
              <PhotoTile key={index} src={photo} alt={`ภาพประกอบการคืนที่ ${index + 1}`} />
            ))}
          </div>
        )}
      </section>

      <h2 className={sectionTitle}>รายละเอียด</h2>
      {handover.items.map((item) => {
        // A seeded closed loan has no visit record: everything is accounted for.
        const progress = last
          ? lineProgress(handover, item)
          : {
              borrowed: item.approvedQuantity,
              recorded: item.approvedQuantity,
              outstanding: 0,
              tally: emptyTally(),
            }
        return (
          <section key={item.code} aria-label={item.name} className={itemCard}>
            <div className="flex flex-col gap-1">
              <h3 className="text-body font-semibold text-text-card-title">{item.name}</h3>
              <p className="text-meta font-normal text-text-muted">รหัส: {item.code}</p>
            </div>
            <ProgressFigures progress={progress} />
            <TallyLines tally={progress.tally} label={`สภาพที่รับคืนของ${item.name}`} />
            {progress.outstanding === 0 && (
              <>
                <span aria-hidden="true" className="h-px w-full bg-border-chip" />
                <FullyReturned />
              </>
            )}
          </section>
        )
      })}

      <div className="flex w-full gap-2.5">
        {handover.status === 'returned' ? (
          <Button variant="outline" className="min-h-11 flex-1" to={requestListPath('history')}>
            ดูประวัติคำขอ
          </Button>
        ) : (
          <Button variant="outline" className="min-h-11 flex-1" to={returnDetailPath(handover.id)}>
            รับคืนเพิ่ม
          </Button>
        )}
        <Button className="min-h-11 flex-1" to={RETURNS_LIST}>
          กลับรายการคืน
        </Button>
      </div>
    </>
  )
}
