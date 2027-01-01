import {
  ArrowRight,
  Ban,
  Check,
  ChevronRight,
  Clock,
  Minus,
  PackageMinus,
  Plus,
  X,
} from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import StatusBadge from '../../../components/member/StatusBadge'
import BottomSheet from '../../../components/ui/BottomSheet'
import { getEquipment } from '../../equipment/catalog'
import { cancelPendingRequest, saveRequestChange } from '../request-changes'
import { approvedQuantity, formatChoiceDeadline, type TrackedRequest } from '../tracking'
import PendingRequestCancelSheet from './PendingRequestCancelSheet'
import { PickupTicket } from './PickupTicket'

const card = 'rounded-[26px] bg-white'
const pill =
  'inline-flex min-h-[26px] shrink-0 items-center gap-1 rounded-full px-2.5 text-xs font-semibold'
const green = 'bg-[#e2f3e6] text-[#1c6b36]'
const amber = 'bg-[#fff0d4] text-[#8a5300]'
const grey = 'bg-[#f0f2f8] text-ink-muted'
const cancelReasons = ['ได้ของไม่ครบ', 'ไม่ได้ใช้แล้ว', 'ยืมที่อื่นแล้ว', 'อื่น ๆ']
const saveError = 'บันทึกไม่ได้ กรุณาเปิดข้อมูลล่าสุดแล้วลองอีกครั้ง'

function ItemRow({ equipmentId, children }: { equipmentId: string; children: ReactNode }) {
  const equipment = getEquipment(equipmentId)
  return (
    <li className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
      <span className="grid size-[52px] shrink-0 place-items-center rounded-[16px] bg-[#f0f2f8]">
        {equipment && <img src={equipment.image} alt="" className="size-10 object-contain" />}
      </span>
      <span className="min-w-0 flex-1 font-semibold">{equipment?.name ?? equipmentId}</span>
      {children}
    </li>
  )
}

/** What the club approved per item; after a reduction, what the borrower still takes. */
export function ApprovalResult({ request }: { request: TrackedRequest }) {
  const reduced = Boolean(request.reduction)
  return (
    <section aria-label={reduced ? 'ลดจำนวนแล้ว' : 'ผลอนุมัติ'} className={`${card} grid gap-3 p-3.5`}>
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-[15px] font-semibold">{reduced ? 'ลดจำนวนแล้ว' : 'ผลอนุมัติ'}</h3>
        {reduced ? (
          <span className={`${pill} ${green}`}>
            <Check size={13} aria-hidden />
            บันทึกแล้ว
          </span>
        ) : (
          <StatusBadge label="อนุมัติบางส่วน" size="md" />
        )}
      </div>
      <ul className="grid divide-y divide-[#edf0f7]">
        {request.items.map(({ equipmentId, quantity }) => {
          const approved = request.approved?.[equipmentId] ?? 0
          return (
            <ItemRow key={equipmentId} equipmentId={equipmentId}>
              {reduced ? (
                <span className={`${pill} ${approved ? green : grey}`}>
                  {approved ? `รับ ${approved} ชิ้น` : 'ไม่รับ'}
                </span>
              ) : (
                <span className={`${pill} ${approved === quantity ? green : amber}`}>
                  ได้ {approved} จาก {quantity}
                </span>
              )}
            </ItemRow>
          )
        })}
      </ul>
      {!reduced && request.approvalNote && (
        <div className="rounded-[18px] bg-[#fff8ea] px-3.5 py-3">
          <p className="text-xs font-semibold text-[#8a5300]">หมายเหตุจากชมรม</p>
          <p className="mt-1 text-sm">{request.approvalNote}</p>
        </div>
      )}
    </section>
  )
}

/**
 * The club approved fewer pieces than requested: the borrower takes them, takes fewer, or cancels.
 * Without a choice before `deadline` the request counts as accepted (see `partialChoiceDeadline`).
 */
export default function PartialApproval({
  request,
  activityTitle,
  backTo,
  deadline,
  sheet,
}: {
  request: TrackedRequest
  activityTitle: string
  backTo: string
  deadline: number
  sheet?: 'reduce' | 'cancel'
}) {
  const navigate = useNavigate()
  const { state } = useLocation()
  const [error, setError] = useState('')
  const base = `/member/borrowings/${request.id}`
  const revision = request.revision ?? 0
  const approved = approvedQuantity(request)
  const requested = request.items.reduce((sum, item) => sum + item.quantity, 0)
  const options = [
    ...(approved > 1
      ? [
          {
            to: `${base}/reduce`,
            icon: PackageMinus,
            label: 'รับน้อยกว่านี้',
            text: 'เลือกเฉพาะชิ้นที่ยังใช้',
          },
        ]
      : []),
    { to: `${base}/cancel`, icon: Ban, label: 'ไม่รับแล้ว ยกเลิกคำขอ', text: 'ไม่มีผลต่อคะแนน' },
  ]

  function save(change: () => void, to: string) {
    try {
      change()
      navigate(to, { replace: true, state })
    } catch {
      setError(saveError)
    }
  }
  const closeSheet = () => navigate(base, { replace: true, state })
  const slip = `${base}/pickup?step=arrival`

  return (
    <PickupTicket
      request={request}
      activityTitle={activityTitle}
      backTo={backTo}
      title="ผลอนุมัติ"
      footer={
        <>
          {error && !sheet && (
            <p role="alert" className="text-center text-sm text-tone-danger">
              {error}
            </p>
          )}
          <p className="flex items-center justify-center gap-1.5 text-[13px] text-ink-muted">
            <Clock size={14} aria-hidden />
            เลือกภายใน {formatChoiceDeadline(deadline)}
          </p>
          <button
            type="button"
            onClick={() =>
              save(
                () => saveRequestChange(request.id, { kind: 'accept', at: Date.now() }, revision),
                slip,
              )
            }
            className="tap flex h-[60px] w-full items-center rounded-full bg-accent px-1.5 font-semibold text-white shadow-[0_10px_22px_#4f46e54d]"
          >
            <span className="flex-1 pl-12 text-center">รับ {approved} ชิ้นนี้</span>
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-white text-accent">
              <ArrowRight size={18} aria-hidden />
            </span>
          </button>
        </>
      }
    >
      <section className="grid gap-3">
        <div className="px-1 pt-0.5">
          <h2 className="text-[26px] leading-[34px] font-semibold tracking-[-.01em]">
            ได้ {approved} ชิ้น
            <span className="font-normal text-[#7b8499]"> จากที่ขอ {requested} ชิ้น</span>
          </h2>
          <p className="mt-1 text-sm leading-[21px] text-ink-muted">
            ชมรมกันของไว้ให้แล้ว ถ้าไม่เลือก จะถือว่ารับ {approved} ชิ้นนี้
          </p>
        </div>
        <ApprovalResult request={request} />
        <section aria-label="หรือเลือกแบบอื่น" className={`${card} px-3.5 pt-3.5 pb-1`}>
          <h3 className="pb-1.5 text-[15px] font-semibold">หรือเลือกแบบอื่น</h3>
          {options.map(({ to, icon: Icon, label, text }) => (
            <Link
              key={to}
              to={to}
              replace
              state={state}
              aria-haspopup="dialog"
              className="tap flex w-full items-center gap-3 border-t border-[#e9edf5] py-3 text-left"
            >
              <span className="grid size-11 shrink-0 place-items-center rounded-[14px] bg-[#edf0ff] text-accent">
                <Icon size={17} aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] leading-[22px] font-semibold">{label}</span>
                <span className="block text-xs text-ink-muted">{text}</span>
              </span>
              <ChevronRight size={16} className="shrink-0 text-[#8e9ab0]" aria-hidden />
            </Link>
          ))}
        </section>
      </section>
      {sheet === 'reduce' && approved > 1 && (
        <ReduceSheet
          request={request}
          error={error}
          onClose={closeSheet}
          onConfirm={(quantities) =>
            save(
              () => saveRequestChange(request.id, { kind: 'reduce', quantities }, revision),
              slip,
            )
          }
        />
      )}
      {sheet === 'cancel' && (
        <PendingRequestCancelSheet
          request={request}
          activityTitle={activityTitle}
          reasons={cancelReasons}
          note={`ของทั้ง ${approved} ชิ้นจะเปิดให้คนอื่นยืมทันที`}
          error={error}
          onClose={closeSheet}
          onConfirm={(reason) =>
            save(() => cancelPendingRequest(request.id, revision, reason), base)
          }
        />
      )}
    </PickupTicket>
  )
}

const stepButton =
  'tap grid size-10 place-items-center rounded-full bg-white disabled:cursor-not-allowed disabled:bg-transparent disabled:text-[#b6bdcc]'

function ReduceSheet({
  request,
  error,
  onClose,
  onConfirm,
}: {
  request: TrackedRequest
  error: string
  onClose: () => void
  onConfirm: (quantities: Record<string, number>) => void
}) {
  const titleId = useId()
  const limits = request.approved ?? {}
  const [quantities, setQuantities] = useState(limits)
  const total = Object.values(quantities).reduce((sum, count) => sum + count, 0)
  const changed = total < approvedQuantity(request)

  return (
    <BottomSheet open labelledBy={titleId} onClose={onClose}>
      <div className="grid w-full shrink-0 grid-cols-1 gap-3.5 font-thai text-ink">
        <div className="flex items-center justify-between gap-2">
          <h2 id={titleId} className="text-[22px] leading-8 font-bold">
            รับกี่ชิ้นดี
          </h2>
          <button
            type="button"
            aria-label="ปิด"
            onClick={onClose}
            className="tap grid size-11 shrink-0 place-items-center rounded-full bg-sunken text-ink-muted"
          >
            <X aria-hidden size={20} />
          </button>
        </div>
        <p className="text-sm text-ink-muted">ชิ้นที่ไม่รับจะเปิดให้คนอื่นยืมทันที</p>
        <ul className="grid divide-y divide-[#edf0f7]">
          {request.items
            .filter(({ equipmentId }) => limits[equipmentId] > 0)
            .map(({ equipmentId }) => {
              const name = getEquipment(equipmentId)?.name ?? equipmentId
              const count = quantities[equipmentId] ?? 0
              const change = (next: number) =>
                setQuantities((current) => ({ ...current, [equipmentId]: next }))
              return (
                <ItemRow key={equipmentId} equipmentId={equipmentId}>
                  <span className="flex shrink-0 items-center gap-1 rounded-full bg-sunken p-1">
                    <button
                      type="button"
                      aria-label={`ลด${name}`}
                      disabled={count === 0 || total === 1}
                      onClick={() => change(count - 1)}
                      className={stepButton}
                    >
                      <Minus size={16} aria-hidden />
                    </button>
                    <output
                      aria-label={`จำนวน${name}`}
                      className="w-7 text-center text-base font-bold"
                    >
                      {count}
                    </output>
                    <button
                      type="button"
                      aria-label={`เพิ่ม${name}`}
                      disabled={count >= limits[equipmentId]}
                      onClick={() => change(count + 1)}
                      className={stepButton}
                    >
                      <Plus size={16} aria-hidden />
                    </button>
                  </span>
                </ItemRow>
              )
            })}
        </ul>
        {error && (
          <p role="alert" className="text-sm text-tone-danger">
            {error}
          </p>
        )}
        <button
          type="button"
          disabled={!changed}
          onClick={() => onConfirm(quantities)}
          className="tap min-h-[54px] w-full rounded-full bg-accent px-3 font-semibold text-white disabled:cursor-not-allowed disabled:bg-[#e3e7f0] disabled:text-ink-muted"
        >
          {changed ? `ยืนยัน รับ ${total} ชิ้น` : 'ลดอย่างน้อย 1 ชิ้นก่อน'}
        </button>
      </div>
    </BottomSheet>
  )
}
