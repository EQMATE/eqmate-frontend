import { useState } from 'react'
import { cn } from '../../../utils/cn'
import type { LoanView } from '../api'
import {
  bangkok,
  correctScore,
  formatDayTime,
  formatPoints,
  isValidReturn,
  LOAN_STATUS_LABELS,
  rulesAt,
  scoreDelta,
  toDateInputs,
} from '../rules'
import type { LoanCorrection } from '../store'
import type { Loan, RuleBook } from '../types'
import AdminDialog from './AdminDialog'
import ReasonFields from './ReasonFields'
import { chipClass, outlineButtonClass, primaryButtonClass, smallHeadingClass } from './styles'
import { useReason } from './useReason'

const STATUSES: Loan['status'][] = ['returned', 'out', 'cancelled']
const inputClass =
  'h-11 w-full rounded-[10px] border border-sa-field bg-white px-3 text-[15px] font-normal'

type LoanEditDialogProps = {
  loan: LoanView
  ruleBook: RuleBook
  pending: boolean
  error?: string
  onClose: () => void
  onSave: (correction: LoanCorrection) => void
}

/** Screen 10: corrects a loan that was recorded wrongly and shows the new score before saving. */
export default function LoanEditDialog({
  loan,
  ruleBook,
  pending,
  error,
  onClose,
  onSave,
}: LoanEditDialogProps) {
  const [status, setStatus] = useState<Loan['status']>(
    loan.status === 'out' ? 'returned' : loan.status,
  )
  // An open loan starts empty: a filled-in time would look like a recorded one.
  const recorded = loan.returnedAt === null ? null : toDateInputs(loan.returnedAt)
  const [date, setDate] = useState(recorded?.date ?? '')
  const [time, setTime] = useState(recorded?.time ?? '')
  const { reason, fields } = useReason()

  const returning = status === 'returned'
  const returnedAt = returning && date && time ? bangkok(`${date}T${time}`) : null
  const valid = !returning || (returnedAt !== null && isValidReturn(loan, returnedAt))
  const unchanged = status === loan.status && returnedAt === loan.returnedAt
  const points =
    returnedAt === null ? 0 : scoreDelta(loan.dueAt, returnedAt, rulesAt(ruleBook, returnedAt))
  const score = loan.borrower?.score ?? null
  const next = score === null ? null : correctScore(score, points, loan.scoreDelta)
  const showScore = valid && !unchanged && (returning || loan.scoreDelta !== 0)

  return (
    <AdminDialog
      title="แก้สถานะ"
      subtitle={`${loan.equipmentName} ×${loan.quantity} · ${loan.id} · ${loan.borrower?.name ?? 'ไม่ได้ระบุ'}`}
      widthClass="max-w-[500px]"
      onClose={onClose}
    >
      <div role="group" aria-label="สถานะ" className="flex flex-wrap gap-2">
        {STATUSES.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={status === option}
            onClick={() => setStatus(option)}
            className={`${chipClass(status === option)} px-3.5`}
          >
            {LOAN_STATUS_LABELS[option]}
          </button>
        ))}
      </div>
      {returning && (
        <div className="grid grid-cols-2 gap-2.5">
          <label className="flex flex-col gap-1.5 text-[14px] font-semibold">
            วันที่คืนจริง
            <input
              type="date"
              required
              value={date}
              onChange={(event) => setDate(event.target.value)}
              className={inputClass}
            />
          </label>
          <label className="flex flex-col gap-1.5 text-[14px] font-semibold">
            เวลา
            <input
              type="time"
              required
              value={time}
              onChange={(event) => setTime(event.target.value)}
              className={inputClass}
            />
          </label>
        </div>
      )}
      {returnedAt !== null && !valid && (
        <p role="alert" className="text-[14px] font-semibold text-sa-red">
          เวลาคืนต้องอยู่หลังรับของ และไม่เกินตอนนี้
        </p>
      )}
      {showScore && (
        <div role="status" className="flex items-center gap-3 rounded-[12px] bg-sa-page px-4 py-3">
          <p className="flex-1">
            <span className="block text-[14px] font-semibold">
              {score === null || !next
                ? 'บัญชีนี้ไม่มีคะแนน'
                : `คะแนนผู้ยืม ${score.toFixed(1)} → ${next.score.toFixed(1)}`}
            </span>
            <span className="text-[13px] text-sa-muted">กำหนดคืน {formatDayTime(loan.dueAt)}</span>
          </p>
          {returning && next && (
            <p
              className={cn(
                'text-[28px] leading-[34px] font-semibold',
                points < 0 ? 'text-sa-red' : points > 0 && 'text-sa-green',
              )}
            >
              {formatPoints(points)}
            </p>
          )}
        </div>
      )}
      <div>
        <h3 className={smallHeadingClass}>เหตุผลที่แก้</h3>
        <div className="flex flex-col gap-4">
          <ReasonFields {...fields} reasons={['Staff ลืมกดรับคืน', 'บันทึกเวลาผิด']} />
        </div>
      </div>
      {error && (
        <p role="alert" className="text-[14px] font-medium text-sa-red">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-2.5">
        <button type="button" onClick={onClose} className={outlineButtonClass}>
          ยกเลิก
        </button>
        <button
          type="button"
          disabled={pending || !valid || unchanged || !reason}
          onClick={() => onSave({ id: loan.id, status, returnedAt, reason })}
          className={primaryButtonClass}
        >
          บันทึก
        </button>
      </div>
    </AdminDialog>
  )
}
