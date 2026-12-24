import Button from '../../../components/ui/Button'
import Icon from '../../../components/ui/Icon'
import { formatThaiDate } from '../../../utils/date'
import {
  categoryLabel,
  formatBaht,
  parsePrice,
  type CreateDraft,
  type ResolvedDraft,
} from '../intake'
import { Perforation } from './EquipmentTicket'
import { FieldError } from './FormFields'
import { ItemImage } from './WizardParts'

type CreateStepPreviewProps = {
  draft: CreateDraft
  resolved: ResolvedDraft
  actor: string
  saving: boolean
  disabled: boolean
  error?: string
  onEdit: () => void
  onSave: () => void
}

function facts(
  draft: CreateDraft,
  resolved: ResolvedDraft,
  actor: string,
): Array<[string, string]> {
  const pool = resolved.type === 'pool'
  const unit = pool ? 'ตัว' : 'ชิ้น'
  const total = pool ? draft.quantity : draft.count
  const damaged = pool
    ? draft.damaged
    : resolved.rows.filter((row) => row.condition === 'damaged').length
  const shared: Array<[string, string]> = [
    ['CONDITION', `ดี ${total - damaged}${damaged > 0 ? ` · ชำรุด ${damaged}` : ''}`],
    ['RULES', `${draft.maxPerRequest} ${unit} · ${draft.maxDays} วัน`],
    ['SOURCE', draft.source],
    ['CREATED BY', actor],
  ]
  if (!pool) {
    const { ids } = resolved
    const prefixLength = resolved.assetPrefix.trim().length
    const range =
      ids.length > 1 ? `${ids[0]} → ${ids.at(-1)?.slice(prefixLength)}` : (ids[0] ?? '-')
    return [['UNITS', `${total} ${unit}`], ['ASSET ID', range], ...shared]
  }
  const price = parsePrice(draft.price)
  return [
    ['UNITS', `${total} ${unit}`],
    ['LOT', resolved.lotName.trim()],
    ...shared,
    ['PRICE / UNIT', price === null ? 'ไม่มีราคา' : formatBaht(price)],
    ['RECEIVED', draft.date ? formatThaiDate(draft.date) : '-'],
  ]
}

/** Step 3 (`1:5016`): the ticket of the item (or units) about to be saved. */
export default function CreateStepPreview(props: CreateStepPreviewProps) {
  const { draft, resolved, actor, saving, disabled, error, onEdit, onSave } = props

  return (
    <>
      <section aria-label="ตัวอย่างบัตรอุปกรณ์" className="flex w-full flex-col drop-shadow-ticket">
        <div className="flex flex-col gap-2.5 rounded-t-ticket bg-(image:--gradient-ticket-new) p-5">
          <div className="flex items-center justify-between">
            <p className="text-micro font-bold tracking-[2px] text-text-on-brand-soft">
              NEW EQUIPMENT
            </p>
            <span className="rounded-pill bg-white px-[9px] py-[3px] text-micro text-brand-primary uppercase">
              {resolved.type}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <ItemImage src={draft.imageUrl} className="size-24" />
            <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
              <h2 className="text-headline break-words text-text-on-brand">{draft.name.trim()}</h2>
              <p className="text-meta font-medium text-text-on-brand-soft">
                {resolved.code} · {categoryLabel(draft.category)}
              </p>
            </div>
          </div>
        </div>
        <Perforation />
        <dl className="grid grid-cols-2 gap-3 bg-white px-[18px] pt-1 pb-[18px]">
          {facts(draft, resolved, actor).map(([label, value]) => (
            <div key={label} className="flex min-w-0 flex-col gap-[3px]">
              <dt className="text-micro-xs font-bold tracking-[0.72px] text-text-muted">{label}</dt>
              <dd className="text-card-title break-words text-text-card-title">{value}</dd>
            </div>
          ))}
        </dl>
        <Perforation />
        <div className="flex gap-2 rounded-b-ticket bg-white px-4 pt-0.5 pb-4">
          <Button
            variant="outline"
            className="flex-1"
            disabled={saving}
            onClick={onEdit}
            icon={<Icon name="edit" className="size-3.5" />}
          >
            แก้ไข
          </Button>
          <Button
            variant="success"
            className="flex-1"
            loading={saving}
            disabled={disabled}
            onClick={onSave}
            icon={<Icon name="check" className="size-3.5" />}
          >
            บันทึกเข้าคลัง
          </Button>
        </div>
      </section>
      <FieldError message={error} />
    </>
  )
}
