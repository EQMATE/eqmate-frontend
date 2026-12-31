import { useEffect, useId, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import LeaveGuard from '../../../components/common/LeaveGuard'
import Button from '../../../components/ui/Button'
import Dialog from '../../../components/ui/Dialog'
import Icon from '../../../components/ui/Icon'
import PhotoUpload from '../../../components/ui/PhotoUpload'
import QuantityStepper from '../../../components/ui/QuantityStepper'
import { useOnlineStatus } from '../../../hooks/useOnlineStatus'
import { cn } from '../../../utils/cn'
import { useRecordReturn } from '../handoverApi'
import type { Handover, HandoverItem, ReturnCondition } from '../handoverTypes'
import {
  buildReturnInput,
  draftCount,
  draftCountOfLine,
  EMPTY_DRAFT,
  lostLines,
  lotRowTotal,
  validateReturnDraft,
  type ReturnDraft,
} from '../returnForm'
import {
  CONDITION_LABEL,
  lineProgress,
  lotKey,
  outstandingOf,
  POOL_CONDITIONS,
  returnDonePath,
  RETURNS_LIST,
  UNIT_CONDITIONS,
  type Outstanding,
} from '../returns'
import { conditionSelected } from '../returnDisplay'
import { AUTO_RELEASE_TEXT } from '../../../services/pickupRule'
import { StatusNotice } from './HandoverScreen'
import {
  conditionChip,
  conditionIdle,
  FullyReturned,
  itemCard,
  ProgressFigures,
  ReturnBorrowerCard,
  ReturnScreen,
  sectionTitle,
  TallyLines,
} from './ReturnParts'

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary'

/**
 * Return detail (`1:1611` trackable, `1:1722` / `1:1472` second visit, `1:1365` pool with the approved
 * per-condition steppers, design-specification §8.1). Trackable and pool lines work in one screen.
 */
export default function ReturnDetailView({ id }: { id: string }) {
  return (
    <ReturnScreen id={id} subtitle="รายละเอียดการคืนอุปกรณ์">
      {(handover) => <DetailContent handover={handover} />}
    </ReturnScreen>
  )
}

function DetailContent({ handover }: { handover: Handover }) {
  if (handover.status === 'returned') {
    // PROPOSAL (new UI text): a closed loan opened from the calendar or a stale link.
    return (
      <StatusNotice
        message="รายการนี้รับคืนครบแล้ว"
        action="ดูสรุปการคืน"
        to={returnDonePath(handover.id)}
      />
    )
  }
  if (handover.status !== 'completed') {
    // PROPOSAL (new UI text): waiting / no-show / cancelled records have nothing to return.
    const message = handover.autoReleased ? AUTO_RELEASE_TEXT : 'รายการนี้ไม่ได้อยู่ระหว่างการยืม'
    return <StatusNotice message={message} action="กลับรายการคืน" to={RETURNS_LIST} />
  }
  return <ReturnForm handover={handover} />
}

function ReturnForm({ handover }: { handover: Handover }) {
  const navigate = useNavigate()
  const online = useOnlineStatus()
  const record = useRecordReturn(handover.id)
  const [draft, setDraft] = useState<ReturnDraft>(EMPTY_DRAFT)
  const [note, setNote] = useState('')
  const [photos, setPhotos] = useState<string[]>([])
  const [confirming, setConfirming] = useState(false)

  // Release the local previews when leaving without recording (the record keeps them once saved).
  const unsent = useRef<string[]>([])
  useEffect(() => () => unsent.current.forEach((photo) => URL.revokeObjectURL(photo)), [])

  const open = outstandingOf(handover)
  const invalid = validateReturnDraft(handover, draft)
  const lost = lostLines(handover, draft)
  const changed = draftCount(draft) > 0 || note.trim() !== '' || photos.length > 0

  const setUnit = (unitId: string, condition: ReturnCondition | null) =>
    setDraft((current) => {
      const units = { ...current.units }
      if (condition) units[unitId] = condition
      else delete units[unitId]
      return { ...current, units }
    })
  const setLot = (code: string, lotId: string, condition: ReturnCondition, value: number) =>
    setDraft((current) => {
      const key = lotKey(code, lotId)
      return {
        ...current,
        lots: { ...current.lots, [key]: { ...current.lots[key], [condition]: value } },
      }
    })

  const save = () => {
    setConfirming(false)
    if (invalid || !online || record.isPending) return
    unsent.current = []
    record.mutate(buildReturnInput(handover, draft, { note, photos }), {
      onSuccess: () => navigate(returnDonePath(handover.id), { replace: true }),
      onError: () => {
        unsent.current = photos
      },
    })
  }

  return (
    <>
      <LeaveGuard when={changed && !record.isPending} />
      <h2 className={sectionTitle}>ข้อมูลผู้ยืม</h2>
      <ReturnBorrowerCard handover={handover} />

      <h2 className={sectionTitle}>ตรวจสอบอุปกรณ์</h2>
      {handover.items.map((item) =>
        item.trackingType === 'trackable' ? (
          <TrackableReturnCard
            key={item.code}
            handover={handover}
            item={item}
            open={open}
            draft={draft}
            onChange={setUnit}
          />
        ) : (
          <PoolReturnCard
            key={item.code}
            handover={handover}
            item={item}
            open={open}
            draft={draft}
            onChange={setLot}
          />
        ),
      )}

      <label htmlFor="return-note" className={sectionTitle}>
        หมายเหตุ
      </label>
      {/* 16 px text so iOS does not zoom on focus; scroll margin keeps it above the bottom nav. */}
      <textarea
        id="return-note"
        value={note}
        onChange={(event) => setNote(event.target.value)}
        placeholder="เช่น ฝาปิดเลนส์หาย ขาตั้งหัก"
        rows={3}
        maxLength={500}
        className="min-h-[91px] w-full scroll-mb-32 resize-none rounded-lg bg-white/75 px-[15px] py-3 text-[16px] leading-snug text-text-card-title placeholder:text-text-card-title/70 focus-visible:outline-2 focus-visible:outline-brand-primary"
      />

      <h2 className={sectionTitle}>ถ่ายภาพประกอบ</h2>
      <div className="flex w-full flex-col gap-2 rounded-lg border-[1.5px] border-dashed border-text-card-title/40 bg-white/40 p-3.5">
        <p className="text-body font-normal text-text-card-title/70">แนบรูปภาพอุปกรณ์ที่คืน</p>
        <PhotoUpload
          label="แนบรูปภาพอุปกรณ์ที่คืน"
          photos={photos}
          onChange={(next) => {
            unsent.current = next
            setPhotos(next)
          }}
        />
      </div>

      {record.isError && (
        <p role="alert" className="text-meta text-status-danger-text">
          {record.error?.message}
        </p>
      )}
      {invalid && !record.isError && (
        <p aria-live="polite" className="text-meta text-text-muted">
          {invalid}
        </p>
      )}
      {!online && (
        <p className="text-meta text-status-danger-text">
          ออฟไลน์อยู่ — ต้องเชื่อมต่ออินเทอร์เน็ตเพื่อบันทึกการรับคืน
        </p>
      )}
      <Button
        variant="success"
        className="w-full"
        disabled={!!invalid || !online}
        loading={record.isPending}
        onClick={() => (lost.length > 0 ? setConfirming(true) : save())}
      >
        ยืนยันรับคืน
      </Button>

      <LostConfirmDialog
        open={confirming}
        lines={lost}
        onClose={() => setConfirming(false)}
        onConfirm={save}
        submitting={record.isPending}
      />
    </>
  )
}

type TrackableLine = Extract<HandoverItem, { trackingType: 'trackable' }>
type PoolLine = Extract<HandoverItem, { trackingType: 'pool' }>

type CardBaseProps = { handover: Handover; open: Outstanding; draft: ReturnDraft }

function ItemHeader({ item }: { item: HandoverItem }) {
  return (
    <div className="flex flex-col gap-1">
      <h3 className="text-body font-semibold text-text-card-title">{item.name}</h3>
      <p className="text-meta font-normal text-text-muted">รหัส: {item.code}</p>
    </div>
  )
}

/** Earlier visits of this line (`1:1472`): ยืมไป / รับคืนแล้ว / คงเหลือ and "• ปกติ x1". */
function EarlierVisits({ handover, item }: { handover: Handover; item: HandoverItem }) {
  const progress = lineProgress(handover, item)
  if (progress.recorded === 0) return null
  return (
    <>
      <ProgressFigures progress={progress} />
      <TallyLines tally={progress.tally} label={`บันทึกก่อนหน้าของ${item.name}`} />
      <span aria-hidden="true" className="h-px w-full bg-border-chip" />
    </>
  )
}

/** "รับคืนครั้งนี้ / จำนวนที่รับคืน" (`1:1777`): on a later visit, the count this visit records. */
function ThisVisitCount({ count }: { count: number }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex flex-col gap-0.5">
        <p className="text-body font-semibold text-text-card-title">รับคืนครั้งนี้</p>
        <p className="text-meta font-normal text-text-muted">จำนวนที่รับคืน</p>
      </div>
      <output className="text-stepper text-text-card-title">{count}</output>
    </div>
  )
}

/**
 * One trackable line: a ปกติ / ชำรุด / สูญหาย chip row per unit still out (`1:1611`, E-Q6). Tapping the
 * selected chip clears it (the unit stays outstanding). Units returned on earlier visits are not listed.
 */
function TrackableReturnCard({
  handover,
  item,
  open,
  draft,
  onChange,
}: CardBaseProps & {
  item: TrackableLine
  onChange: (unitId: string, condition: ReturnCondition | null) => void
}) {
  const units = open.units[item.code] ?? []
  const later = (handover.returns?.length ?? 0) > 0 && lineProgress(handover, item).recorded > 0
  return (
    <section aria-label={item.name} className={itemCard}>
      <ItemHeader item={item} />
      <EarlierVisits handover={handover} item={item} />
      {units.length === 0 ? (
        <FullyReturned />
      ) : (
        <>
          {later && <ThisVisitCount count={draftCountOfLine(handover, draft, item.code)} />}
          {later && <p className="text-body font-semibold text-text-card-title">สภาพอุปกรณ์ที่รับคืน</p>}
          {units.map((unitId, index) => (
            <div key={unitId} className="flex flex-col gap-1">
              {index > 0 && (
                <span aria-hidden="true" className="mb-1.5 h-px w-full bg-border-chip" />
              )}
              <p className="text-meta font-normal text-text-muted">รหัส: {unitId}</p>
              <div
                role="group"
                aria-label={`สภาพ ${unitId}`}
                className="grid grid-cols-3 gap-[5px]"
              >
                {UNIT_CONDITIONS.map((condition) => {
                  const selected = draft.units[unitId] === condition
                  return (
                    <button
                      key={condition}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => onChange(unitId, selected ? null : condition)}
                      className={cn('flex h-11 items-center rounded-[10px]', focusRing)}
                    >
                      <span
                        className={cn(
                          conditionChip,
                          selected ? conditionSelected[condition] : conditionIdle,
                        )}
                      >
                        {CONDITION_LABEL[condition]}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </>
      )}
    </section>
  )
}

/**
 * One pool line: per source lot, one stepper per condition ปกติ / ชำรุด / สูญหาย / หมด, all starting at 0
 * (approved revision of `1:1365`). A row's total never exceeds what that lot still has out (E-Q7).
 */
function PoolReturnCard({
  handover,
  item,
  open,
  draft,
  onChange,
}: CardBaseProps & {
  item: PoolLine
  onChange: (code: string, lotId: string, condition: ReturnCondition, value: number) => void
}) {
  const lots = item.lots.filter((lot) => lot.quantity > 0)
  const remaining = Object.values(open.lots[item.code] ?? {}).reduce((sum, value) => sum + value, 0)
  return (
    <section aria-label={item.name} className={itemCard}>
      <ItemHeader item={item} />
      <EarlierVisits handover={handover} item={item} />
      {remaining === 0 ? (
        <FullyReturned />
      ) : (
        lots.map((lot, index) => {
          const outstanding = open.lots[item.code]?.[lot.id] ?? 0
          const total = lotRowTotal(draft, item.code, lot.id)
          const row = draft.lots[lotKey(item.code, lot.id)] ?? {}
          return (
            <div key={lot.id} className="flex flex-col gap-1">
              {index > 0 && (
                <span aria-hidden="true" className="mb-1.5 h-px w-full bg-border-chip" />
              )}
              <div className="flex items-center justify-between gap-2">
                <p className="text-meta font-normal text-text-muted">ลอต: {lot.name}</p>
                {/* PROPOSAL (new UI text): what this lot still has out, and this visit's share. */}
                <p className="text-meta font-semibold text-text-card-title">
                  {outstanding === 0 ? 'รับคืนครบแล้ว' : `ค้างคืน ${outstanding} · ครั้งนี้ ${total}`}
                </p>
              </div>
              {outstanding > 0 &&
                POOL_CONDITIONS.map((condition) => {
                  const value = row[condition] ?? 0
                  return (
                    <div
                      key={condition}
                      className="flex min-h-11 items-center justify-between gap-2"
                    >
                      <span
                        className={cn(
                          conditionChip,
                          'w-[88px]',
                          value > 0 ? conditionSelected[condition] : conditionIdle,
                        )}
                      >
                        {CONDITION_LABEL[condition]}
                      </span>
                      <QuantityStepper
                        value={value}
                        max={outstanding - (total - value)}
                        onChange={(next) => onChange(item.code, lot.id, condition, next)}
                        label={`${CONDITION_LABEL[condition]} ${item.name} ${lot.name}`}
                      />
                    </div>
                  )
                })}
            </div>
          )
        })
      )}
    </section>
  )
}

type LostConfirmDialogProps = {
  open: boolean
  lines: Array<{ label: string; quantity: number }>
  onClose: () => void
  onConfirm: () => void
  submitting: boolean
}

/** สูญหาย asks for confirmation (AC-E3). PROPOSAL (new UI text): title, note and button labels. */
function LostConfirmDialog({
  open,
  lines,
  onClose,
  onConfirm,
  submitting,
}: LostConfirmDialogProps) {
  const titleId = useId()
  const descriptionId = useId()
  return (
    <Dialog open={open} onClose={onClose} labelledBy={titleId} describedBy={descriptionId}>
      <span className="flex size-14 shrink-0 items-center justify-center rounded-[28px] bg-status-danger-tint">
        <Icon name="alert" className="size-[26px] text-status-danger-text" />
      </span>
      <h2 id={titleId} className="text-sheet-title text-text-primary">
        ยืนยันอุปกรณ์สูญหาย?
      </h2>
      <ul aria-label="รายการที่สูญหาย" className="flex w-full flex-col gap-1">
        {lines.map((line) => (
          <li
            key={line.label}
            className="flex items-center justify-between gap-2 text-meta text-text-card-title"
          >
            <span className="min-w-0 truncate">{line.label}</span>
            <span className="shrink-0 font-bold text-status-danger-text">×{line.quantity}</span>
          </li>
        ))}
      </ul>
      <p
        id={descriptionId}
        className="w-full rounded-[8px] bg-status-danger-tint px-2.5 py-2 text-meta font-medium text-status-danger-text"
      >
        อุปกรณ์ที่สูญหายจะถูกตัดออกจากคลังและยอดรวม และรายการนี้จะปิดเป็น “เสร็จสิ้น” เมื่อรับคืนครบ
      </p>
      <div className="flex w-full gap-2.5">
        <Button variant="outline" className="flex-1" onClick={onClose} disabled={submitting}>
          ยกเลิก
        </Button>
        <Button variant="danger" className="flex-1" onClick={onConfirm} loading={submitting}>
          ยืนยันสูญหาย
        </Button>
      </div>
    </Dialog>
  )
}
