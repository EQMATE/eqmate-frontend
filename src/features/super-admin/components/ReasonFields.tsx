import { OTHER_REASON } from '../rules'
import { chipClass, textAreaClass } from './styles'
import type { useReason } from './useReason'

type ReasonFieldsProps = ReturnType<typeof useReason>['fields'] & {
  /** The choices before "อื่น ๆ". */
  reasons: string[]
}

export default function ReasonFields({
  reasons,
  choice,
  setChoice,
  details,
  setDetails,
}: ReasonFieldsProps) {
  const detailsRequired = choice === OTHER_REASON
  return (
    <>
      <div role="group" aria-label="เหตุผล" className="flex flex-wrap gap-2">
        {[...reasons, OTHER_REASON].map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={choice === option}
            onClick={() => setChoice(option)}
            className={`${chipClass(choice === option)} px-3.5`}
          >
            {option}
          </button>
        ))}
      </div>
      <textarea
        rows={3}
        value={details}
        required={detailsRequired}
        onChange={(event) => setDetails(event.target.value)}
        aria-label={detailsRequired ? 'รายละเอียด (ต้องกรอก)' : 'รายละเอียดเพิ่มเติม'}
        placeholder={detailsRequired ? 'พิมพ์เหตุผล' : 'รายละเอียดเพิ่มเติม'}
        className={textAreaClass}
      />
    </>
  )
}
