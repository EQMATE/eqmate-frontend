import { ArrowRight, Phone, TriangleAlert } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  useApproveTransfer,
  useRejectTransfer,
  useTransfers,
  type TransferView,
} from '../../features/super-admin/api'
import ConfirmDialog from '../../features/super-admin/components/ConfirmDialog'
import { DocumentDialog, PhoneDialog } from '../../features/super-admin/components/InfoDialogs'
import { PageError, PageLoading } from '../../features/super-admin/components/PageState'
import ReasonDialog from '../../features/super-admin/components/ReasonDialog'
import ReviewLayout, { ReviewCard } from '../../features/super-admin/components/ReviewLayout'
import {
  Columns,
  DecisionBar,
  DetailRow,
  DocumentRow,
  PersonAvatar,
  StatusTag,
} from '../../features/super-admin/components/ReviewParts'
import { outlineButtonClass, smallHeadingClass } from '../../features/super-admin/components/styles'
import { useReview } from '../../features/super-admin/components/useReview'
import { searchPath } from '../../features/super-admin/navigation'
import {
  FORMER_PRESIDENT_ROLE,
  formatDay,
  formatDayTime,
  transferDeadline,
} from '../../features/super-admin/rules'

const NOT_GIVEN = 'ไม่ได้ระบุ'
const NO_PRESIDENT = 'ไม่มีประธาน'
const RESULT = { approved: 'อนุมัติแล้ว', rejected: 'ไม่อนุมัติ' }

const firstName = (name = NOT_GIVEN) => name.split(' ')[0]
const statusLabel = (transfer: TransferView) => {
  if (transfer.status !== 'waiting') return RESULT[transfer.status]
  return transfer.daysLeft ? `เหลือ ${transfer.daysLeft} วัน` : 'หมดอายุ'
}

export default function OwnershipTransfersPage() {
  const { data, isError, refetch } = useTransfers()
  const { tab, counts, visible, current, finish } = useReview(data)
  const approve = useApproveTransfer()
  const reject = useRejectTransfer()
  // The dialog keeps its own copy, so it does not jump to the next request while it closes.
  const [dialog, setDialog] = useState<{
    kind: 'approve' | 'reject' | 'phone' | 'document'
    transfer: TransferView
  } | null>(null)

  if (isError) return <PageError onRetry={() => void refetch()} />
  if (!data) return <PageLoading />

  const close = () => {
    setDialog(null)
    approve.reset()
    reject.reset()
  }
  const open = (kind: 'approve' | 'reject' | 'phone' | 'document') =>
    current && setDialog({ kind, transfer: current })
  const done = (message: string) => {
    close()
    finish(message)
  }
  const transfer = dialog?.transfer
  const newPresident = transfer?.to?.name ?? NOT_GIVEN

  return (
    <>
      <ReviewLayout
        tab={tab}
        counts={counts}
        currentId={current?.id}
        entries={visible.map((entry) => ({
          id: entry.id,
          title: entry.club,
          detail: `${entry.fromId ? firstName(entry.from?.name) : NO_PRESIDENT} → ${firstName(entry.to?.name)}`,
          note: statusLabel(entry),
        }))}
      >
        {current && (
          <ReviewCard
            code={current.id}
            title={current.club}
            tag={
              <StatusTag
                tone={
                  current.status === 'approved'
                    ? 'green'
                    : current.status === 'rejected' || !current.daysLeft
                      ? 'red'
                      : 'amber'
                }
              >
                {statusLabel(current)}
                {current.rejectReason && ` · ${current.rejectReason}`}
              </StatusTag>
            }
            intro={
              <div className="mt-[18px] flex items-center gap-4">
                <div className="min-w-0 flex-1 rounded-[12px] border border-sa-line p-3.5">
                  <p className="mb-2.5 text-[13px] text-sa-muted">คนเดิม</p>
                  <div className="flex items-center gap-3">
                    <PersonAvatar name={current.from?.name ?? null} muted />
                    <p className="min-w-0">
                      <span className="block text-[16px] leading-6 font-semibold">
                        {current.fromId ? (current.from?.name ?? NOT_GIVEN) : NO_PRESIDENT}
                      </span>
                      <span className="text-[13px] text-sa-muted">
                        {current.fromId ? current.from?.studentId : 'ตำแหน่งว่าง'}
                      </span>
                    </p>
                  </div>
                </div>
                <ArrowRight aria-hidden="true" size={24} className="shrink-0 text-sa-primary" />
                <div className="min-w-0 flex-1 rounded-[12px] border-2 border-sa-primary p-[13px]">
                  <p className="mb-2.5 flex text-[13px] text-sa-muted">
                    <span className="flex-1">คนใหม่</span>
                    {current.to?.score != null && <span>คะแนน {current.to.score.toFixed(1)}</span>}
                  </p>
                  <div className="flex items-center gap-3">
                    <PersonAvatar name={current.to?.name ?? null} />
                    <p className="min-w-0">
                      <span className="block text-[16px] leading-6 font-semibold">
                        {current.to?.name ?? NOT_GIVEN}
                      </span>
                      <span className="text-[13px] text-sa-muted">{current.to?.studentId}</span>
                    </p>
                  </div>
                </div>
              </div>
            }
          >
            <Columns
              left={
                <>
                  <h3 className={smallHeadingClass}>เหตุผล</h3>
                  <p className="mb-3.5 text-[18px] leading-[26px] font-semibold">
                    {current.reason}
                  </p>
                  {current.votes && (
                    <>
                      <p className="mb-2 text-[15px] font-semibold">
                        มติที่ประชุม {current.votes.inFavour} จาก {current.votes.total} เสียง
                      </p>
                      <div
                        aria-hidden="true"
                        className="mb-[18px] h-2 overflow-hidden rounded-[4px] bg-sa-gray-bg"
                      >
                        <div
                          className="h-full rounded-[4px] bg-sa-primary"
                          style={{
                            width: `${(current.votes.inFavour / current.votes.total) * 100}%`,
                          }}
                        />
                      </div>
                    </>
                  )}
                  <DocumentRow name={current.document} onOpen={() => open('document')} />
                </>
              }
              right={
                <>
                  <h3 className={smallHeadingClass}>ความคืบหน้า</h3>
                  <dl>
                    <DetailRow label="ส่งคำขอ">{formatDayTime(current.submittedAt)}</DetailRow>
                    <DetailRow label="ผู้รับยืนยัน">{formatDayTime(current.confirmedAt)}</DetailRow>
                    <DetailRow label="Super Admin">
                      {current.status === 'waiting'
                        ? `ภายใน ${formatDay(transferDeadline(current))}`
                        : RESULT[current.status]}
                    </DetailRow>
                  </dl>
                  {current.to && (
                    <div className="mt-3.5 flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={() => open('phone')}
                        className={outlineButtonClass}
                      >
                        <Phone aria-hidden="true" size={18} />
                        โทรหาคนใหม่
                      </button>
                      <Link to={searchPath('users', current.to.id)} className={outlineButtonClass}>
                        ดูประวัติ
                      </Link>
                    </div>
                  )}
                </>
              }
            />
            {current.status === 'waiting' && (
              <DecisionBar
                onReject={() => open('reject')}
                onApprove={() => open('approve')}
                blocked={current.daysLeft ? undefined : 'คำขอหมดอายุแล้ว จึงอนุมัติไม่ได้'}
              />
            )}
          </ReviewCard>
        )}
      </ReviewLayout>

      {dialog?.kind === 'approve' && transfer && (
        <ConfirmDialog
          open
          title={`อนุมัติประธาน${transfer.club}?`}
          confirmLabel="อนุมัติ"
          pending={approve.isPending}
          error={approve.error?.message}
          onClose={close}
          onConfirm={() =>
            approve.mutate(transfer.id, {
              onSuccess: () => done(`${newPresident} เป็นประธาน${transfer.club}แล้ว`),
            })
          }
        >
          <dl>
            <DetailRow label="Group Admin ใหม่">{newPresident}</DetailRow>
            {transfer.from && (
              <DetailRow label={`กลับเป็น ${FORMER_PRESIDENT_ROLE}`}>{transfer.from.name}</DetailRow>
            )}
          </dl>
          {transfer.leavesNoStaff && (
            <p className="flex gap-2.5 rounded-[10px] bg-sa-amber-bg px-3.5 py-3 text-[14px] leading-[22px] font-medium text-sa-amber">
              <TriangleAlert aria-hidden="true" size={18} className="mt-0.5 shrink-0" />
              หลังอนุมัติ {transfer.club} จะไม่มี Staff เหลืออยู่ ประธานคนใหม่ต้องแต่งตั้ง Staff ใหม่
            </p>
          )}
        </ConfirmDialog>
      )}
      {dialog?.kind === 'reject' && transfer && (
        <ReasonDialog
          title={`ไม่อนุมัติโอนประธาน${transfer.club}`}
          confirmLabel="ส่งผลให้ชมรม"
          reasons={['เอกสารไม่ครบ', 'ข้อมูลไม่ตรงเอกสาร', 'ผู้รับไม่เหมาะสม']}
          danger
          pending={reject.isPending}
          error={reject.error?.message}
          onClose={close}
          onConfirm={(reason) =>
            reject.mutate({ id: transfer.id, reason }, { onSuccess: () => done('ส่งผลให้ชมรมแล้ว') })
          }
        />
      )}
      {dialog?.kind === 'phone' && transfer?.to && (
        <PhoneDialog person={transfer.to} onClose={close} />
      )}
      {dialog?.kind === 'document' && transfer && (
        <DocumentDialog
          document={{
            file: transfer.document,
            heading: transfer.votes ? 'รายงานการประชุมชมรม' : 'คำสั่งแต่งตั้งประธานชมรม',
            club: transfer.club,
            body: transfer.votes
              ? `ที่ประชุมลงมติเสนอชื่อประธานคนใหม่ ${transfer.votes.inFavour} จาก ${transfer.votes.total} เสียง`
              : `ให้บุคคลต่อไปนี้เป็นประธานชมรมคนใหม่ เนื่องจาก${transfer.reason}`,
            person: transfer.to,
            date: transfer.submittedAt,
          }}
          onClose={close}
        />
      )}
    </>
  )
}
