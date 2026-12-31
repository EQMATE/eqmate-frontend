import ConfirmDialog from './ConfirmDialog'
import { DetailRow } from './ReviewParts'
import ReasonFields from './ReasonFields'
import { useReason } from './useReason'

type ReasonDialogProps = {
  title: string
  confirmLabel: string
  /** The choices before "อื่น ๆ". */
  reasons: string[]
  lines?: [label: string, value: string][]
  danger?: boolean
  pending: boolean
  error?: string
  onClose: () => void
  onConfirm: (reason: string) => void
}

/** Confirmation box that cannot be sent without a reason (screen 17). Mount it to open it. */
export default function ReasonDialog({
  reasons,
  lines = [],
  onConfirm,
  ...dialog
}: ReasonDialogProps) {
  const { reason, fields } = useReason()

  return (
    <ConfirmDialog open {...dialog} incomplete={!reason} onConfirm={() => onConfirm(reason)}>
      {lines.length > 0 && (
        <dl>
          {lines.map(([label, value]) => (
            <DetailRow key={label} label={label}>
              {value}
            </DetailRow>
          ))}
        </dl>
      )}
      <ReasonFields {...fields} reasons={reasons} />
    </ConfirmDialog>
  )
}
