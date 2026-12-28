import { cn } from '../../../utils/cn'
import {
  MAX_UNIT_COUNT,
  withBlank,
  type CreateDraft,
  type DetailStepErrors,
  type ResolvedDraft,
  type UnitRow,
} from '../intake'
import { FieldError, TextField } from './FormFields'
import { DraftSummary, Note, SectionTitle, StepButtons, StepperRow } from './WizardParts'
import { wizardCard } from './wizardStyles'

type CreateStepUnitsProps = {
  draft: CreateDraft
  resolved: ResolvedDraft
  errors: DetailStepErrors
  /** Prefix and start-number errors are shown after "ถัดไป". */
  attempted: boolean
  /** Adding units to an existing item: its prefix is fixed. */
  locked: boolean
  onChange: (change: Partial<CreateDraft>) => void
  onBack: () => void
}

/** Step 2 for trackables (`1:4747`): asset IDs, serial numbers and starting condition. */
export default function CreateStepUnits(props: CreateStepUnitsProps) {
  const { draft, resolved, errors, attempted, locked, onChange, onBack } = props
  const { ids, rows } = resolved
  const range = ids.length > 1 ? `${ids[0]} ถึง ${ids.at(-1)}` : ids[0]

  const setRow = (index: number, change: Partial<UnitRow>) =>
    onChange({ rows: { ...draft.rows, [index]: { ...rows[index], ...change } } })

  return (
    <>
      <DraftSummary draft={draft} type="trackable" />

      <div className={wizardCard}>
        <div className="flex items-start gap-2.5">
          <fieldset disabled={locked} className="flex min-w-0 flex-1 disabled:opacity-60">
            <TextField
              name="assetPrefix"
              label="รหัสนำหน้า (Prefix)"
              className="flex-1"
              value={resolved.assetPrefix}
              onChange={(assetPrefix) => onChange({ assetPrefix })}
              error={attempted ? errors.assetPrefix : undefined}
            />
          </fieldset>
          <TextField
            name="startNumber"
            label="เริ่มที่เลข"
            className="flex-1"
            inputMode="numeric"
            value={resolved.startText}
            onChange={(text) => onChange({ startNumber: text.replace(/\D/g, '').slice(0, 5) })}
            error={attempted ? errors.startNumber : undefined}
          />
        </div>
        <StepperRow
          label="จำนวนชิ้น"
          hint="สร้าง ID อัตโนมัติตามจำนวน"
          limitUnit="ชิ้น"
          min={1}
          max={MAX_UNIT_COUNT}
          value={draft.count}
          onChange={(count) => onChange({ count })}
          name="count"
          blank={draft.blank.count}
          onBlankChange={(blank) => onChange(withBlank(draft, 'count', blank))}
          error={errors.count}
        />
        {errors.ids ? (
          <Note tone="error">{errors.ids}</Note>
        ) : (
          range && <Note tone="ok">{`ตรวจแล้ว: ${range} ยังไม่มีในชมรม`}</Note>
        )}
        <FieldError message={errors.rules} />
      </div>

      <SectionTitle>ตัวอย่าง ID ที่จะสร้าง</SectionTitle>
      <ul className="flex flex-col gap-3.5">
        {ids.map((id, index) => (
          <li
            key={id}
            className="flex w-full overflow-hidden rounded-stat bg-surface-stub-body shadow-neu-card"
          >
            <div className="flex w-[88px] shrink-0 flex-col items-center justify-center gap-px bg-brand-primary px-1 py-2.5 text-text-on-brand">
              <span className="max-w-full truncate text-card-title">{id}</span>
              <span className="text-micro-xs">#{id.slice(resolved.assetPrefix.trim().length)}</span>
            </div>
            <span aria-hidden="true" className="my-1.5 w-[1.5px] shrink-0 dashes-y" />
            <label className="flex min-w-0 flex-1 flex-col justify-center gap-[3px] p-3">
              <span className="flex h-4 gap-1">
                <span
                  aria-hidden="true"
                  className="shrink-0 text-xs leading-4 font-bold text-text-card-title"
                >
                  S/N
                </span>
                <span className="relative min-w-0 flex-1 overflow-hidden">
                  <input
                    aria-label={`Serial number ของ ${id}`}
                    value={rows[index].serial}
                    onChange={(event) => setRow(index, { serial: event.target.value })}
                    placeholder="ระบุภายหลัง"
                    autoComplete="off"
                    enterKeyHint="done"
                    className="absolute top-0 left-0 bg-transparent font-bold text-text-card-title outline-none input-scale-75 placeholder:text-text-card-title focus:placeholder:text-text-field-placeholder"
                  />
                </span>
              </span>
              <span className="text-micro font-normal text-text-muted">สภาพเริ่มต้น</span>
            </label>
            <span
              className={cn(
                'mr-5 self-center rounded-pill px-[9px] py-[3px] text-micro whitespace-nowrap hit-area has-focus-visible:outline-2 has-focus-visible:outline-brand-primary',
                rows[index].condition === 'damaged'
                  ? 'bg-status-danger-tint text-status-danger-text'
                  : 'bg-status-success-tint text-status-success-deep',
              )}
            >
              {rows[index].condition === 'damaged' ? 'ชำรุด' : 'ดี'} ▾
              <select
                aria-label={`สภาพเริ่มต้นของ ${id}`}
                value={rows[index].condition}
                onChange={(event) =>
                  setRow(index, { condition: event.target.value as UnitRow['condition'] })
                }
                className="absolute -inset-x-1 -inset-y-3 appearance-none text-[16px] opacity-0"
              >
                <option value="available">ดี</option>
                <option value="damaged">ชำรุด</option>
              </select>
            </span>
          </li>
        ))}
      </ul>

      <StepButtons onBack={onBack} />
    </>
  )
}
