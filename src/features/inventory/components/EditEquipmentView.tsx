import { hasAppBackEntry } from '../../../utils/useMemberBack'
import { useState, type FormEvent } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import BackHeader from '../../../components/common/BackHeader'
import { EmptyState, ErrorState, LoadingState } from '../../../components/common/States'
import Button from '../../../components/ui/Button'
import { cardClass } from '../../../components/ui/card'
import { useOnlineStatus } from '../../../hooks/useOnlineStatus'
import { useEquipmentDetail, useEquipmentList, useSaveEquipment } from '../api'
import { CONDITION_ERRORS, countOf, sourcesFor, validateInfo } from '../condition'
import { CATEGORY_OPTIONS } from '../filters'
import type {
  Condition,
  ConditionSource,
  EquipmentCategory,
  EquipmentDetail,
  EquipmentInfo,
  TrackingType,
} from '../types'
import { equipmentDetailPath } from '../utils'
import ConditionCard from './ConditionCard'
import { FieldError, SelectField, TextField } from './FormFields'

const STOCK_HOME = '/staff/stock'

type EditEquipmentViewProps = { id: string; trackingType: TrackingType; actor?: string }

/** "แก้ไขข้อมูลอุปกรณ์" for pools (`1:5704`) and single trackable units (`1:6199`). */
export default function EditEquipmentView({ id, trackingType, actor }: EditEquipmentViewProps) {
  const navigate = useNavigate()
  const detail = useEquipmentDetail(id, trackingType)
  const item = detail.data
  const kind = trackingType === 'pool' ? 'pools' : 'trackables'

  return (
    <>
      <BackHeader
        title="แก้ไขข้อมูลอุปกรณ์"
        fallback={`${STOCK_HOME}/${kind}/${id}`}
        subtitle={
          item
            ? `${item.name} · ${item.code} · ${trackingType === 'pool' ? 'Pool' : 'Trackable'}`
            : undefined
        }
      />
      <main className="page-box flex flex-col pt-4 pb-6">
        {detail.isPending ? (
          <LoadingState count={2} itemClassName="h-[240px] w-full" />
        ) : detail.isError ? (
          <ErrorState onRetry={() => detail.refetch()} />
        ) : !item ? (
          <EmptyState
            message="ไม่พบอุปกรณ์นี้ อาจถูกลบไปแล้ว"
            action={{ label: 'กลับไปหน้าคลัง', onClick: () => navigate(STOCK_HOME) }}
          />
        ) : (
          <EditForm key={item.id} item={item} actor={actor} />
        )}
      </main>
    </>
  )
}

function EditForm({ item, actor = 'Staff' }: { item: EquipmentDetail; actor?: string }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [params, setParams] = useSearchParams()
  const online = useOnlineStatus()
  const equipment = useEquipmentList()
  const save = useSaveEquipment()
  const isPool = item.trackingType === 'pool'
  const unit = item.units?.find((entry) => entry.id === params.get('unit'))

  const [info, setInfo] = useState<EquipmentInfo>({
    name: item.name,
    code: item.code,
    category: item.category,
    description: item.description ?? '',
    lendingEnabled: item.lendingEnabled ?? true,
  })
  const [condition, setCondition] = useState<Condition | null>(null)
  const [chosenSource, setChosenSource] = useState<ConditionSource | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [reason, setReason] = useState('')
  const [photos, setPhotos] = useState<string[]>([])
  const [touched, setTouched] = useState({ name: false, code: false, reason: false })

  // A condition only counts while it still has a source (the unit or the stock may have changed).
  const sources = condition ? sourcesFor(item, condition, unit?.id) : []
  const from = chosenSource && sources.includes(chosenSource) ? chosenSource : sources.at(0)
  const max = from ? countOf(item, from) : 0
  const amount = isPool ? Math.min(quantity, max) : 1
  const change =
    condition && from ? { condition, from, quantity: amount, reason, unitId: unit?.id } : undefined

  const errors = validateInfo(info, equipment.data ?? [], item.id)
  const reasonError = change && !reason.trim() ? CONDITION_ERRORS.reason : undefined

  const set = <K extends keyof EquipmentInfo>(key: K, value: EquipmentInfo[K]) =>
    setInfo((current) => ({ ...current, [key]: value }))
  const touch = (key: keyof typeof touched) =>
    setTouched((current) => ({ ...current, [key]: true }))

  const resetCondition = () => {
    setCondition(null)
    setChosenSource(null)
    setQuantity(1)
    setReason('')
    setPhotos([])
    setTouched((current) => ({ ...current, reason: false }))
  }

  const selectUnit = (unitId: string | null) => {
    resetCondition()
    setParams(unitId ? { unit: unitId } : {}, { replace: true, state: location.state })
  }

  const selectCondition = (next: Condition) => {
    // Tapping the selected condition again clears it (info-only save).
    if (next === condition) {
      resetCondition()
      return
    }
    setCondition(next)
    setChosenSource(null)
    setQuantity(1)
  }

  const cancel = () => {
    if (hasAppBackEntry()) navigate(-1)
    else navigate(equipmentDetailPath(item), { replace: true })
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setTouched({ name: true, code: true, reason: true })
    const invalid = errors.name ? 'name' : errors.code ? 'code' : reasonError ? 'reason' : null
    if (invalid) {
      const field = (event.currentTarget as HTMLFormElement).elements.namedItem(invalid)
      ;(field as HTMLInputElement | null)?.focus()
      return
    }
    if (!online || save.isPending) return
    save.mutate(
      { id: item.id, info, change, actor },
      {
        onSuccess: (saved) => {
          if ((location.state as { fromDetail?: boolean } | null)?.fromDetail) navigate(-1)
          else navigate(equipmentDetailPath(saved), { replace: true })
        },
      },
    )
  }

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-3.5">
      <h2 className="text-caption font-bold text-text-label">ข้อมูลทั่วไป</h2>
      <div className={cardClass('frosted', 'flex flex-col gap-2 p-3.5')}>
        <TextField
          name="name"
          label="ชื่ออุปกรณ์"
          required
          value={info.name}
          onChange={(name) => set('name', name)}
          onBlur={() => touch('name')}
          error={touched.name ? errors.name : undefined}
        />
        <div className="flex items-start gap-2.5">
          <TextField
            name="code"
            label="รหัส"
            className="flex-1"
            value={info.code}
            onChange={(code) => set('code', code)}
            onBlur={() => touch('code')}
            error={touched.code ? errors.code : undefined}
          />
          <SelectField
            label="หมวดหมู่"
            className="flex-1"
            value={info.category}
            onChange={(value) => set('category', value as EquipmentCategory)}
            options={CATEGORY_OPTIONS}
          />
        </div>
        {isPool && (
          <TextField
            label="รายละเอียด"
            value={info.description}
            onChange={(value) => set('description', value)}
          />
        )}
        <div className="flex items-center justify-between">
          <span className="text-meta text-text-card-title">เปิดให้ยืม</span>
          <button
            type="button"
            role="switch"
            aria-checked={info.lendingEnabled}
            aria-label="เปิดให้ยืม"
            onClick={() => set('lendingEnabled', !info.lendingEnabled)}
            className={`hit-area h-6 w-[42px] shrink-0 rounded-full p-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary ${info.lendingEnabled ? 'bg-status-success' : 'bg-status-neutral'}`}
          >
            <span
              aria-hidden="true"
              className={`block size-5 rounded-full bg-white transition-transform ${info.lendingEnabled ? 'translate-x-[18px]' : ''}`}
            />
          </button>
        </div>
      </div>

      <h2 className="text-caption font-bold text-text-label">สภาพอุปกรณ์</h2>
      <ConditionCard
        item={item}
        unit={unit}
        onSelectUnit={selectUnit}
        condition={change ? condition : null}
        onConditionChange={selectCondition}
        sources={sources}
        from={from}
        onFromChange={(source) => {
          setChosenSource(source)
          setQuantity(1)
        }}
        quantity={amount}
        max={max}
        onQuantityChange={setQuantity}
        reason={reason}
        onReasonChange={setReason}
        onReasonBlur={() => touch('reason')}
        reasonError={touched.reason ? reasonError : undefined}
        photos={photos}
        onPhotosChange={setPhotos}
      />

      <FieldError message={save.isError ? save.error.message : undefined} />
      <FieldError message={online ? undefined : 'ออฟไลน์อยู่ — ต้องเชื่อมต่ออินเทอร์เน็ตเพื่อบันทึก'} />

      <div className="flex w-full gap-2.5">
        <Button variant="outline" className="flex-1" onClick={cancel}>
          ยกเลิก
        </Button>
        <Button
          type="submit"
          variant="success"
          className="flex-1"
          loading={save.isPending}
          disabled={!online}
        >
          บันทึกการแก้ไข
        </Button>
      </div>
    </form>
  )
}
