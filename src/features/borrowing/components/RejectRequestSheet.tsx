import { useEffect, useId, useRef, useState } from 'react'
import BottomSheet from '../../../components/ui/BottomSheet'
import Button from '../../../components/ui/Button'
import Chip from '../../../components/ui/Chip'
import Icon from '../../../components/ui/Icon'
import { cn } from '../../../utils/cn'
import {
  getRejectReasonSuggestions,
  REJECT_OTHER,
  toggleRejectSuggestion,
  validateReject,
  type RejectDraft,
} from '../approval'
import type { RejectPayload } from '../types'

type RejectRequestSheetProps = {
  open: boolean
  /** e.g. "#REQ-0142 · ส้มโอ · กล้อง DSLR Canon EOS ×2" */
  summary: string
  onClose: () => void
  onSubmit: (payload: RejectPayload) => void
  submitting: boolean
  error: string | null
  disabled?: boolean
}

/**
 * "ปฏิเสธคำขอ" bottom sheet (`1:2580`): suggested-reason chips + required details. A chip fills the
 * details text (see `toggleRejectSuggestion`), which the user can then edit.
 */
export default function RejectRequestSheet({
  open,
  onClose,
  ...formProps
}: RejectRequestSheetProps) {
  const titleId = useId()
  return (
    <BottomSheet open={open} onClose={onClose} labelledBy={titleId}>
      <RejectForm titleId={titleId} onCancel={onClose} {...formProps} />
    </BottomSheet>
  )
}

type RejectFormProps = Omit<RejectRequestSheetProps, 'open' | 'onClose'> & {
  titleId: string
  onCancel: () => void
}

/** Mounted only while the sheet is open, so the draft resets each time. */
function RejectForm({
  titleId,
  summary,
  onCancel,
  onSubmit,
  submitting,
  error,
  disabled = false,
}: RejectFormProps) {
  const detailsId = useId()
  const errorId = useId()
  const reasonsId = useId()
  const detailsRef = useRef<HTMLTextAreaElement>(null)
  const suggestions = getRejectReasonSuggestions()
  const [draft, setDraft] = useState<RejectDraft>({ reason: null, details: '' })
  const { reason, details } = draft
  const [touched, setTouched] = useState(false)
  const errors = validateReject({ reason, details })
  const showError = touched && errors.details
  // A double tap fires two submits before `submitting` re-renders the button as disabled: only the
  // first one may reach the mutation. Re-armed once the request settles (e.g. to retry after an error).
  const inFlight = useRef(false)
  useEffect(() => {
    if (!submitting) inFlight.current = false
  }, [submitting])

  return (
    <form
      noValidate
      className="flex w-full flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        setTouched(true)
        if (errors.details || disabled || submitting || inFlight.current) return
        inFlight.current = true
        onSubmit({ reason, details: details.trim() })
      }}
    >
      <div className="flex w-full items-center justify-between">
        <h2 id={titleId} className="text-sheet-title text-text-primary">
          ปฏิเสธคำขอ
        </h2>
        <button
          type="button"
          onClick={onCancel}
          aria-label="ปิด"
          className="hit-area rounded-full focus-visible:outline-2 focus-visible:outline-brand-primary"
        >
          <Icon name="close" className="size-5 text-text-muted" />
        </button>
      </div>
      <p className="text-meta font-normal text-text-muted">{summary}</p>

      <p id={reasonsId} className="text-caption font-bold text-text-label">
        เลือกเหตุผล
      </p>
      <div role="group" aria-labelledby={reasonsId} className="flex flex-wrap gap-2">
        {suggestions.map((option) => (
          <Chip
            key={option}
            label={option}
            selected={reason === option}
            onClick={() => {
              setDraft((current) => toggleRejectSuggestion(current, option))
              // "อื่น ๆ" means the user types the reason (focus within the tap, so the keyboard opens).
              if (option === REJECT_OTHER && reason !== option) detailsRef.current?.focus()
            }}
          />
        ))}
      </div>

      <label htmlFor={detailsId} className="flex items-center gap-1">
        <span className="text-caption font-bold text-text-label">รายละเอียดเพิ่มเติม</span>
        <span className="text-micro text-status-danger-text">* จำเป็น</span>
      </label>
      <div
        className={cn(
          'relative h-[90px] w-full overflow-hidden rounded-md border bg-surface-field focus-within:outline-2 focus-within:outline-brand-primary',
          showError ? 'border-status-danger-text' : 'border-border-chip',
        )}
      >
        <textarea
          id={detailsId}
          ref={detailsRef}
          value={details}
          onChange={(event) => setDraft((current) => ({ ...current, details: event.target.value }))}
          onBlur={() => setTouched(true)}
          required
          aria-invalid={showError ? true : undefined}
          aria-describedby={showError ? errorId : undefined}
          enterKeyHint="done"
          placeholder="ระบุรายละเอียด เช่น ช่วงเวลาที่ว่าง หรืออุปกรณ์ทดแทน"
          className="absolute top-0 left-0 resize-none bg-transparent p-4 leading-[1.22] font-normal text-text-card-title outline-none input-scale-75 placeholder:text-text-placeholder"
        />
      </div>
      {showError && (
        <p id={errorId} role="alert" className="-mt-1 text-meta text-status-danger-text">
          {errors.details}
        </p>
      )}

      <p className="flex items-center gap-1.5 rounded-[8px] bg-brand-tint px-2.5 py-2 text-micro font-medium text-brand-primary">
        <Icon name="bell" className="size-3.5" />
        ผู้ยืมจะได้รับแจ้งเตือนพร้อมเหตุผลนี้ และบันทึกใน audit log
      </p>

      {error && (
        <p role="alert" className="text-meta text-status-danger-text">
          {error}
        </p>
      )}

      <div className="flex w-full gap-2.5">
        <Button variant="outline" className="flex-1" onClick={onCancel}>
          ยกเลิก
        </Button>
        <Button
          type="submit"
          variant="danger"
          className="flex-1"
          loading={submitting}
          disabled={disabled}
          icon={<Icon name="x" className="size-3.5" />}
        >
          ยืนยันปฏิเสธ
        </Button>
      </div>
    </form>
  )
}
