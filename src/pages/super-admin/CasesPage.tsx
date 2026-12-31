import { ChevronRight, ZoomIn } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  useCases,
  useClearCase,
  useLiftSuspension,
  useSuspendUser,
  type CaseView,
} from '../../features/super-admin/api'
import ConfirmDialog from '../../features/super-admin/components/ConfirmDialog'
import {
  EvidenceImage,
  PhoneDialog,
  PhotoDialog,
} from '../../features/super-admin/components/InfoDialogs'
import { PageError, PageLoading } from '../../features/super-admin/components/PageState'
import ReasonDialog from '../../features/super-admin/components/ReasonDialog'
import ReviewLayout, { ReviewCard } from '../../features/super-admin/components/ReviewLayout'
import {
  Columns,
  DetailRow,
  PersonRow,
  StatusTag,
  type Tone,
} from '../../features/super-admin/components/ReviewParts'
import {
  chipClass,
  dangerButtonClass,
  outlineButtonClass,
  primaryButtonClass,
  smallHeadingClass,
  textAreaClass,
  textLinkClass,
} from '../../features/super-admin/components/styles'
import { useReview } from '../../features/super-admin/components/useReview'
import { searchPath } from '../../features/super-admin/navigation'
import {
  DEFAULT_SUSPENSION_DAYS,
  formatDate,
  formatDay,
  formatDayTime,
  SUSPENSION_DAYS,
  suspensionEnd,
} from '../../features/super-admin/rules'
import { cn } from '../../utils/cn'

const RESULT: Record<Exclude<CaseView['status'], 'waiting'>, [string, Tone]> = {
  suspended: ['ระงับอยู่', 'red'],
  cleared: ['ไม่ผิด', 'green'],
  lifted: ['ปลดแล้ว', 'gray'],
}

type Verdict = { guilty: boolean; days: number; reason: string }

function VerdictForm({ onDecide }: { onDecide: (verdict: Verdict) => void }) {
  const [guilty, setGuilty] = useState<boolean | null>(null)
  const [days, setDays] = useState<number>(DEFAULT_SUSPENSION_DAYS)
  const [reason, setReason] = useState('')
  const optionClass = 'min-h-16 flex-1 rounded-[10px] text-[15px] font-semibold'
  const idleClass = 'border border-sa-control hover:border-sa-primary'

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        if (guilty !== null && reason.trim()) onDecide({ guilty, days, reason: reason.trim() })
      }}
    >
      <h3 className="text-[16px] leading-6 font-semibold">ผลตัดสิน</h3>
      <div role="group" aria-label="ผลตัดสิน" className="flex gap-2.5">
        <button
          type="button"
          aria-pressed={guilty === false}
          onClick={() => setGuilty(false)}
          className={cn(
            optionClass,
            guilty === false ? 'border-2 border-sa-green bg-sa-green-bg text-sa-green' : idleClass,
          )}
        >
          ไม่ผิด
        </button>
        <button
          type="button"
          aria-pressed={guilty === true}
          onClick={() => setGuilty(true)}
          className={cn(
            optionClass,
            guilty === true ? 'border-2 border-sa-danger bg-sa-red-bg text-sa-red' : idleClass,
          )}
        >
          ผิด · ระงับสิทธิ์
        </button>
      </div>
      {guilty && (
        <div className="flex flex-wrap items-center gap-3">
          <div role="group" aria-label="ระยะเวลาที่ระงับ" className="flex flex-wrap gap-2">
            {SUSPENSION_DAYS.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={days === option}
                onClick={() => setDays(option)}
                className={`${chipClass(days === option)} px-3.5`}
              >
                {option} วัน
              </button>
            ))}
          </div>
          <span className="text-[13px] text-sa-muted">ถึง {formatDate(suspensionEnd(days))}</span>
        </div>
      )}
      <textarea
        rows={3}
        required
        value={reason}
        onChange={(event) => setReason(event.target.value)}
        aria-label="เหตุผล"
        placeholder="เหตุผล ผู้ยืมจะเห็นข้อความนี้"
        className={textAreaClass}
      />
      <button
        disabled={guilty === null || !reason.trim()}
        className={guilty ? dangerButtonClass : primaryButtonClass}
      >
        {guilty === null ? 'เลือกผลตัดสิน' : guilty ? `ระงับ ${days} วัน` : 'ปิดเคส ไม่ผิด'}
      </button>
    </form>
  )
}

type CaseDialog = { entry: CaseView } & (
  | { kind: 'verdict'; verdict: Verdict }
  | { kind: 'photo'; index: number }
  | { kind: 'lift' | 'phone' }
)

export default function CasesPage() {
  const { data, isError, refetch } = useCases()
  const { tab, counts, visible, current, finish, announce } = useReview(data)
  const clear = useClearCase()
  const suspend = useSuspendUser()
  const lift = useLiftSuspension()
  // The dialog keeps its own copy, so it does not jump to the next case while it closes.
  const [dialog, setDialog] = useState<CaseDialog | null>(null)

  if (isError) return <PageError onRetry={() => void refetch()} />
  if (!data) return <PageLoading />

  const close = () => {
    setDialog(null)
    clear.reset()
    suspend.reset()
    lift.reset()
  }
  const done = (message: string) => {
    close()
    finish(message)
  }
  const name = dialog?.entry.borrower?.name ?? 'ไม่ได้ระบุ'

  function decide({ id }: CaseView, { guilty, days, reason }: Verdict) {
    if (guilty) {
      suspend.mutate({ id, days, reason }, { onSuccess: () => done(`ระงับ ${name} ${days} วันแล้ว`) })
    } else {
      clear.mutate({ id, reason }, { onSuccess: () => done(`ปิดเคส ${id} แล้ว`) })
    }
  }

  return (
    <>
      <ReviewLayout
        tab={tab}
        counts={counts}
        currentId={current?.id}
        entries={visible.map((entry) => ({
          id: entry.id,
          title: entry.kind,
          detail: `${entry.borrower?.name ?? 'ไม่ได้ระบุ'} · ${entry.club}`,
          note: entry.status === 'waiting' ? formatDay(entry.submittedAt) : RESULT[entry.status][0],
        }))}
      >
        {current && (
          <ReviewCard
            code={`${current.id} · ${current.club} · ${formatDayTime(current.submittedAt)}`}
            title={current.kind}
            tag={
              current.status !== 'waiting' && (
                <StatusTag tone={RESULT[current.status][1]}>
                  {current.status === 'suspended' && current.suspendedUntil
                    ? `ระงับถึง ${formatDate(current.suspendedUntil)}`
                    : RESULT[current.status][0]}
                </StatusTag>
              )
            }
          >
            <Columns
              left={
                <>
                  <div className="mb-2.5 flex items-center">
                    <h3 className="flex-1 text-[13px] font-semibold text-sa-muted">เทียบรูป</h3>
                    <span className="text-[13px] font-semibold text-sa-red">{current.flag}</span>
                  </div>
                  <div className="mb-4 grid grid-cols-2 gap-3">
                    {current.photos.map((photo, index) => (
                      <figure key={photo.label} className="min-w-0">
                        <button
                          type="button"
                          aria-label={`ขยาย${photo.label}`}
                          onClick={() => setDialog({ kind: 'photo', entry: current, index })}
                          className="relative flex h-[190px] w-full items-center justify-center rounded-[12px] border border-sa-line bg-sa-photo hover:border-sa-primary"
                        >
                          <EvidenceImage
                            entry={current}
                            index={index}
                            className="size-[150px] max-w-full"
                          />
                          <span
                            aria-hidden="true"
                            className="absolute right-2.5 bottom-2.5 flex size-[34px] items-center justify-center rounded-[8px] bg-white"
                          >
                            <ZoomIn size={18} />
                          </span>
                        </button>
                        <figcaption>
                          <span className="mt-2 block text-[14px] font-semibold">
                            {photo.label}
                          </span>
                          <span className="text-[13px] text-sa-muted">{photo.takenAt}</span>
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                  <dl>
                    <DetailRow label="อุปกรณ์">
                      <Link
                        to={searchPath('equipment', current.equipmentId)}
                        className={textLinkClass}
                      >
                        {current.equipmentName}
                        <ChevronRight aria-hidden="true" size={15} />
                      </Link>
                    </DetailRow>
                    {(
                      [
                        ['Staff', current.staffStatement],
                        ['ผู้ยืม', current.borrowerStatement],
                      ] as const
                    ).map(([who, statement]) => (
                      <div key={who} className="border-t border-sa-row py-3">
                        <dt className="text-[13px] text-sa-muted">{who}</dt>
                        <dd className="text-[15px] leading-6">{statement}</dd>
                      </div>
                    ))}
                  </dl>
                </>
              }
              right={
                <>
                  <h3 className={smallHeadingClass}>ผู้ยืม</h3>
                  <PersonRow
                    person={current.borrower}
                    onCall={() => setDialog({ kind: 'phone', entry: current })}
                  />
                  <dl className="mb-[18px] grid grid-cols-4 gap-2">
                    {(
                      [
                        ['คะแนน', current.borrower?.score?.toFixed(1) ?? '–'],
                        ['ยืม', current.loanCount],
                        ['เกินกำหนด', current.overdueCount],
                        ['เคสอื่น', current.otherCases],
                      ] as const
                    ).map(([label, value]) => (
                      <div key={label} className="flex flex-col-reverse justify-end">
                        <dt className="text-[12px] text-sa-muted">{label}</dt>
                        <dd className="text-[22px] leading-7 font-semibold">{value}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="border-t border-sa-row pt-4">
                    {current.status === 'waiting' ? (
                      <VerdictForm
                        key={current.id}
                        onDecide={(verdict) =>
                          setDialog({ kind: 'verdict', entry: current, verdict })
                        }
                      />
                    ) : (
                      <>
                        <h3 className={smallHeadingClass}>เหตุผลที่ตัดสิน</h3>
                        <p className="mb-3.5 text-[15px] leading-6 break-words">{current.reason}</p>
                        {current.liftReason && (
                          <>
                            <h3 className={smallHeadingClass}>เหตุผลที่ปลดระงับ</h3>
                            <p className="text-[15px] leading-6 break-words">
                              {current.liftReason}
                            </p>
                          </>
                        )}
                        {current.status === 'suspended' && (
                          <button
                            type="button"
                            onClick={() => setDialog({ kind: 'lift', entry: current })}
                            className={outlineButtonClass}
                          >
                            ปลดระงับก่อนกำหนด
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </>
              }
            />
          </ReviewCard>
        )}
      </ReviewLayout>

      {dialog?.kind === 'verdict' && (
        <ConfirmDialog
          open
          title={dialog.verdict.guilty ? `ระงับสิทธิ์ ${name}?` : `ปิดเคส ${dialog.entry.id} ว่าไม่ผิด?`}
          confirmLabel={dialog.verdict.guilty ? `ยืนยันระงับ ${dialog.verdict.days} วัน` : 'ยืนยันปิดเคส'}
          danger={dialog.verdict.guilty}
          pending={suspend.isPending || clear.isPending}
          error={(suspend.error ?? clear.error)?.message}
          onClose={close}
          onConfirm={() => decide(dialog.entry, dialog.verdict)}
        >
          <dl>
            {dialog.verdict.guilty ? (
              <DetailRow label="ยืมไม่ได้จนถึง">
                {formatDate(suspensionEnd(dialog.verdict.days))}
              </DetailRow>
            ) : (
              <DetailRow label="ผู้ยืม">{name}</DetailRow>
            )}
            <DetailRow label="เหตุผล">
              <span className="break-words">{dialog.verdict.reason}</span>
            </DetailRow>
          </dl>
        </ConfirmDialog>
      )}
      {dialog?.kind === 'lift' && (
        <ReasonDialog
          title={`ปลดระงับ ${name}?`}
          confirmLabel="ปลดระงับ"
          reasons={['อุทธรณ์สำเร็จ', 'ชดใช้แล้ว']}
          lines={[['ระงับถึง', formatDate(dialog.entry.suspendedUntil ?? 0)]]}
          pending={lift.isPending}
          error={lift.error?.message}
          onClose={close}
          onConfirm={(reason) =>
            lift.mutate(
              { id: dialog.entry.id, reason },
              {
                onSuccess: () => {
                  close()
                  announce(`ปลดระงับ ${name} แล้ว`)
                },
              },
            )
          }
        />
      )}
      {dialog?.kind === 'phone' && dialog.entry.borrower && (
        <PhoneDialog person={dialog.entry.borrower} onClose={close} />
      )}
      {dialog?.kind === 'photo' && (
        <PhotoDialog
          entry={dialog.entry}
          index={dialog.index}
          onSwitch={(index) => setDialog({ ...dialog, index })}
          onClose={close}
        />
      )}
    </>
  )
}
