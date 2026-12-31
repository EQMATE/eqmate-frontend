import { useState } from 'react'
import {
  useApproveClubRequest,
  useClubRequests,
  useRejectClubRequest,
  type ClubRequestView,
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
  PersonRow,
  StatusTag,
} from '../../features/super-admin/components/ReviewParts'
import { smallHeadingClass } from '../../features/super-admin/components/styles'
import { useReview } from '../../features/super-admin/components/useReview'
import { formatDay, formatDayTime } from '../../features/super-admin/rules'

const NOT_GIVEN = 'ไม่ได้ระบุ'
const RESULT = { approved: 'อนุมัติแล้ว', rejected: 'ไม่อนุมัติ' }
const ACCESS = { members: 'เฉพาะสมาชิกชมรม', faculty: 'นักศึกษาทุกคนในคณะ' }

function Allowed({ value }: { value: boolean }) {
  return <StatusTag tone={value ? 'green' : 'gray'}>{value ? 'ยืมได้' : 'ไม่ได้'}</StatusTag>
}

export default function ClubRequestsPage() {
  const { data, isError, refetch } = useClubRequests()
  const { tab, counts, visible, current, finish } = useReview(data)
  const approve = useApproveClubRequest()
  const reject = useRejectClubRequest()
  // The dialog keeps its own copy, so it does not jump to the next request while it closes.
  const [dialog, setDialog] = useState<{
    kind: 'approve' | 'reject' | 'phone' | 'document'
    request: ClubRequestView
  } | null>(null)

  if (isError) return <PageError onRetry={() => void refetch()} />
  if (!data) return <PageLoading />

  const close = () => {
    setDialog(null)
    approve.reset()
    reject.reset()
  }
  const open = (kind: 'approve' | 'reject' | 'phone' | 'document') =>
    current && setDialog({ kind, request: current })
  const done = (message: string) => {
    close()
    finish(message)
  }
  const request = dialog?.request

  return (
    <>
      <ReviewLayout
        tab={tab}
        counts={counts}
        currentId={current?.id}
        entries={visible.map((entry) => ({
          id: entry.id,
          title: entry.name,
          detail: entry.requester?.name ?? NOT_GIVEN,
          note:
            entry.status !== 'waiting'
              ? RESULT[entry.status]
              : entry.submittedAt === null
                ? 'จาก Member'
                : formatDay(entry.submittedAt),
        }))}
      >
        {current && (
          <ReviewCard
            code={
              current.code === null
                ? 'คำขอจาก Member'
                : `${current.code} · ${formatDayTime(current.submittedAt)}`
            }
            title={current.name}
            subtitle={current.nameEn === null ? undefined : `${current.nameEn} · ${current.type}`}
            tag={
              current.status !== 'waiting' && (
                <StatusTag tone={current.status === 'approved' ? 'green' : 'red'}>
                  {RESULT[current.status]}
                  {current.reason && ` · ${current.reason}`}
                </StatusTag>
              )
            }
            intro={
              <p className="mt-3.5 max-w-[620px] text-[15px] leading-6 break-words">
                {current.purpose}
              </p>
            }
          >
            <Columns
              left={
                <>
                  <h3 className={smallHeadingClass}>ผู้ขอ</h3>
                  <PersonRow person={current.requester} onCall={() => open('phone')} />
                  <dl className="mb-3.5">
                    <DetailRow label="คะแนน">
                      {current.requester?.score?.toFixed(1) ?? NOT_GIVEN}
                    </DetailRow>
                    {current.status === 'waiting' && (
                      <DetailRow label="ตรวจชื่อชมรม">
                        {current.nameTaken ? <span className="text-sa-red">ชื่อซ้ำ</span> : 'ชื่อไม่ซ้ำ'}
                      </DetailRow>
                    )}
                  </dl>
                  <DocumentRow name={current.document} onOpen={() => open('document')} />
                </>
              }
              right={
                <>
                  <h3 className={smallHeadingClass}>นโยบายที่ขอ</h3>
                  <dl>
                    <DetailRow label="ยืมสูงสุดต่อคน">
                      {current.maxItems === null ? NOT_GIVEN : `${current.maxItems} ชิ้น`}
                    </DetailRow>
                    <DetailRow label="ยืมได้นานสุด">{current.maxTime ?? NOT_GIVEN}</DetailRow>
                    {current.code === null ? (
                      // The Member form asks one question about access, not two.
                      <DetailRow label="ใครยืมได้">
                        {current.access ? ACCESS[current.access] : NOT_GIVEN}
                      </DetailRow>
                    ) : (
                      <>
                        <DetailRow label="คนนอกชมรม">
                          <Allowed value={current.guestAllowed} />
                        </DetailRow>
                        <DetailRow label="ข้ามชมรม">
                          <Allowed value={current.crossClubAllowed} />
                        </DetailRow>
                      </>
                    )}
                  </dl>
                </>
              }
            />
            {current.status === 'waiting' && (
              <DecisionBar
                onReject={() => open('reject')}
                onApprove={() => open('approve')}
                blocked={current.nameTaken ? 'มีชมรมชื่อนี้แล้ว จึงอนุมัติไม่ได้' : undefined}
              />
            )}
          </ReviewCard>
        )}
      </ReviewLayout>

      {dialog?.kind === 'approve' && request && (
        <ConfirmDialog
          open
          title={`อนุมัติ${request.name}?`}
          confirmLabel="อนุมัติ"
          pending={approve.isPending}
          error={approve.error?.message}
          onClose={close}
          onConfirm={() =>
            approve.mutate(request.id, { onSuccess: () => done(`เปิด${request.name}แล้ว`) })
          }
        >
          <dl>
            <DetailRow label="Group Admin">{request.requester?.name ?? NOT_GIVEN}</DetailRow>
            <DetailRow label="ชมรมจะขึ้นในรายชื่อ">ทันที</DetailRow>
          </dl>
        </ConfirmDialog>
      )}
      {dialog?.kind === 'reject' && request && (
        <ReasonDialog
          title={`ไม่อนุมัติ${request.name}`}
          confirmLabel="ส่งผลให้ผู้ขอ"
          reasons={['เอกสารไม่ครบ', 'ข้อมูลไม่ตรงเอกสาร', 'ชื่อชมรมซ้ำ']}
          danger
          pending={reject.isPending}
          error={reject.error?.message}
          onClose={close}
          onConfirm={(reason) =>
            reject.mutate({ id: request.id, reason }, { onSuccess: () => done('ส่งผลให้ผู้ขอแล้ว') })
          }
        />
      )}
      {dialog?.kind === 'phone' && request?.requester && (
        <PhoneDialog person={request.requester} onClose={close} />
      )}
      {dialog?.kind === 'document' && request && request.code !== null && (
        <DocumentDialog
          document={{
            file: request.document,
            heading: 'คำสั่งแต่งตั้งกรรมการชมรม',
            club: request.name,
            body: 'ให้บุคคลต่อไปนี้เป็นประธานผู้ก่อตั้งชมรม',
            person: request.requester,
            date: request.submittedAt,
          }}
          onClose={close}
        />
      )}
    </>
  )
}
