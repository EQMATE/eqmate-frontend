import type { ReactNode } from 'react'
import { MOCK_TODAY } from '../../../services/mockToday'
import { cn } from '../../../utils/cn'
import {
  MAX_POOL_QUANTITY,
  withBlank,
  type CreateDraft,
  type DetailStepErrors,
  type ResolvedDraft,
} from '../intake'
import { DateField, FieldError, TextField } from './FormFields'
import { DraftSummary, Note, SectionTitle, StepButtons, StepperRow } from './WizardParts'
import { wizardCard } from './wizardStyles'

type CreateStepLotProps = {
  draft: CreateDraft
  resolved: ResolvedDraft
  errors: DetailStepErrors
  /** Field errors are shown after "ถัดไป". */
  attempted: boolean
  onChange: (change: Partial<CreateDraft>) => void
  onBack: () => void
}

/** Step 2 for pools (`1:4895`): first lot and starting condition. */
export default function CreateStepLot({
  draft,
  resolved,
  errors,
  attempted,
  onChange,
  onBack,
}: CreateStepLotProps) {
  const { good } = resolved
  const { quantity, damaged } = draft
  const counts: Array<[number, string, string]> = [
    [quantity, 'ทั้งหมด', 'text-brand-primary'],
    [good, 'ว่าง', 'text-status-success-deep'],
    [0, 'จองไว้', 'text-status-warning-deep'],
    [damaged, 'ชำรุด', 'text-status-danger-text'],
  ]

  return (
    <>
      <DraftSummary draft={draft} type="pool" />

      <SectionTitle>ข้อมูล Lot แรก</SectionTitle>
      <div className={wizardCard}>
        <TextField
          name="lotName"
          label="ชื่อ Lot"
          required
          value={resolved.lotName}
          onChange={(lotName) => onChange({ lotName })}
          error={attempted ? errors.lotName : undefined}
        />
        <StepperRow
          label="จำนวนตั้งต้น"
          required
          min={1}
          max={MAX_POOL_QUANTITY}
          limitUnit="ตัว"
          value={quantity}
          onChange={(value) => onChange({ quantity: value })}
          name="quantity"
          blank={draft.blank.quantity}
          onBlankChange={(blank) => onChange(withBlank(draft, 'quantity', blank))}
          error={errors.quantity}
        />
        <div className="flex items-start gap-2.5">
          <TextField
            name="price"
            label="ราคาต่อหน่วย (บาท)"
            className="flex-1"
            inputMode="decimal"
            value={draft.price}
            onChange={(price) => onChange({ price })}
            error={attempted ? errors.price : undefined}
          />
          <DateField
            name="date"
            label="วันที่รับเข้า"
            className="flex-1"
            max={MOCK_TODAY}
            value={draft.date}
            onChange={(date) => onChange({ date })}
            error={attempted || draft.date > MOCK_TODAY ? errors.date : undefined}
          />
        </div>
        <FieldError message={errors.rules} />
      </div>

      <SectionTitle>{`สภาพตั้งต้น (รวมต้องเท่ากับ ${quantity})`}</SectionTitle>
      <div className={wizardCard}>
        <ConditionRow dot="bg-status-success">
          <StepperRow
            label="สภาพดี · พร้อมให้ยืม"
            min={0}
            max={quantity}
            limitUnit="ตัว"
            value={good}
            onChange={(value) => onChange({ good: value })}
            name="good"
            blank={draft.blank.good}
            onBlankChange={(blank) => onChange(withBlank(draft, 'good', blank))}
            error={errors.good}
          />
        </ConditionRow>
        <ConditionRow dot="bg-status-danger-text">
          <StepperRow
            label="ชำรุด · ไม่นับเป็นยอดพร้อมใช้"
            min={0}
            max={quantity}
            limitUnit="ตัว"
            value={damaged}
            onChange={(value) => onChange({ damaged: value })}
            name="damaged"
            blank={draft.blank.damaged}
            onBlankChange={(blank) => onChange(withBlank(draft, 'damaged', blank))}
            error={errors.damaged}
          />
        </ConditionRow>
        {errors.split ? (
          <Note tone="error">{errors.split}</Note>
        ) : (
          <Note tone="ok">{`${good} + ${damaged} = ${quantity} ตรงกับจำนวนตั้งต้น`}</Note>
        )}
      </div>

      <SectionTitle>ผลลัพธ์ในคลัง</SectionTitle>
      <div className={cn(wizardCard, 'p-3')}>
        <div className="flex items-center rounded-stat bg-surface-stat px-1 py-2.5">
          {counts.map(([value, label, color], index) => (
            <p
              key={label}
              className={cn(
                'flex min-w-0 flex-1 flex-col items-center',
                index > 0 && 'border-l border-border-chip',
              )}
            >
              <span className={cn('text-stat-number font-semibold', color)}>{value}</span>
              <span className="text-micro-xs text-text-muted">{label}</span>
            </p>
          ))}
        </div>
        <div aria-hidden="true" className="flex h-2 gap-0.5 overflow-hidden rounded-[4px]">
          {good > 0 && <span className="bg-status-success" style={{ flex: good }} />}
          {damaged > 0 && <span className="bg-status-danger-text" style={{ flex: damaged }} />}
        </div>
      </div>

      <Note tone="info">ได้ของรุ่นเดิมเพิ่มภายหลัง ให้ใช้ “รับของเพิ่ม” เพื่อสร้าง Lot ใหม่</Note>
      <StepButtons onBack={onBack} />
    </>
  )
}

function ConditionRow({ dot, children }: { dot: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-1.5">
      <span aria-hidden="true" className={cn('size-2.5 shrink-0 rounded-full', dot)} />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  )
}
