import { hasAppBackEntry } from '../../../utils/useMemberBack'
import { useRef, useState, type FormEvent } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import BackHeader from '../../../components/common/BackHeader'
import DiscardDialog from '../../../components/common/DiscardDialog'
import { EmptyState, ErrorState, LoadingState } from '../../../components/common/States'
import UnsavedNotice from '../../../components/common/UnsavedNotice'
import Button from '../../../components/ui/Button'
import { cardClass } from '../../../components/ui/card'
import Icon from '../../../components/ui/Icon'
import QuantityStepper from '../../../components/ui/QuantityStepper'
import { showToast } from '../../../components/ui/toastStore'
import { useOnlineStatus } from '../../../hooks/useOnlineStatus'
import { useUnsavedWarning } from '../../../hooks/useUnsavedWarning'
import { MOCK_TODAY } from '../../../services/mockToday'
import { useEquipmentList, useReceiveLot } from '../api'
import {
  formatBaht,
  INTAKE_ERRORS,
  MAX_POOL_QUANTITY,
  nextLotName,
  parsePrice,
  SOURCE_OPTIONS,
  validateLot,
} from '../intake'
import type { EquipmentDetail } from '../types'
import { equipmentDetailPath } from '../utils'
import { DateField, FieldError, SelectField, TextField } from './FormFields'

const STOCK_HOME = '/staff/stock'

/** "รับของเพิ่มเข้าคลัง" (`1:4543`): appends a lot to a pool item; `?item=` preselects it. */
export default function ReceiveStockView({ actor = 'Staff' }: { actor?: string }) {
  const equipment = useEquipmentList()
  const pools = equipment.data?.filter((item) => item.trackingType === 'pool')

  if (pools && pools.length > 0) return <ReceiveForm pools={pools} actor={actor} />
  return (
    <>
      <BackHeader title="รับของเพิ่มเข้าคลัง" fallback={STOCK_HOME} subtitle="เพิ่มจำนวนให้อุปกรณ์ที่มีอยู่แล้ว" />
      <main className="page-box flex flex-col pt-4 pb-6">
        {equipment.isPending ? (
          <LoadingState count={2} itemClassName="h-[240px] w-full" />
        ) : equipment.isError ? (
          <ErrorState onRetry={() => equipment.refetch()} />
        ) : (
          <EmptyState message="ยังไม่มีอุปกรณ์แบบ Pool ในคลัง" />
        )}
      </main>
    </>
  )
}

const EMPTY_FIELDS = {
  /** null → the suggested next name of the selected item. */
  lotName: null as string | null,
  quantity: 1,
  /** The quantity field is empty or not a number. */
  quantityBlank: false,
  price: '',
  date: MOCK_TODAY,
  source: SOURCE_OPTIONS[0],
  note: '',
}

function ReceiveForm({ pools, actor }: { pools: EquipmentDetail[]; actor: string }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [params, setParams] = useSearchParams()
  const online = useOnlineStatus()
  const receive = useReceiveLot()

  const item = pools.find((entry) => entry.id === params.get('item'))
  // Kept from the first render: choosing an item replaces the history entry.
  const [entry] = useState(() => ({ itemId: item?.id, hasHistory: hasAppBackEntry() }))
  const [fields, setFields] = useState(EMPTY_FIELDS)
  const [touched, setTouched] = useState({ item: false, lotName: false, price: false, date: false })
  const [confirmLeave, setConfirmLeave] = useState(false)
  const [saved, setSaved] = useState(false)
  const submitting = useRef(false)

  const dirty =
    !saved && (item?.id !== entry.itemId || JSON.stringify(fields) !== JSON.stringify(EMPTY_FIELDS))
  useUnsavedWarning(dirty)

  const lots = item?.lots ?? []
  const lotName = fields.lotName ?? (item ? nextLotName(lots) : '')
  const lot = {
    name: lotName,
    quantity: fields.quantity,
    price: fields.price,
    date: fields.date,
    quantityBlank: fields.quantityBlank,
  }
  const lotErrors = validateLot(lot, lots)
  const errors = {
    item: item ? undefined : INTAKE_ERRORS.item,
    ...lotErrors,
    // The name is only suggested once an item is chosen.
    lotName: item ? lotErrors.lotName : undefined,
  }
  const price = parsePrice(fields.price)

  const set = <K extends keyof typeof fields>(key: K, value: (typeof fields)[K]) =>
    setFields((current) => ({ ...current, [key]: value }))
  const touch = (key: keyof typeof touched) =>
    setTouched((current) => ({ ...current, [key]: true }))
  const shown = (key: keyof typeof touched) => (touched[key] && !saved ? errors[key] : undefined)

  const fallback = item ? equipmentDetailPath(item) : STOCK_HOME
  const leave = () => (entry.hasHistory ? navigate(-1) : navigate(fallback, { replace: true }))

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setTouched({ item: true, lotName: true, price: true, date: true })
    const invalid = (['item', 'lotName', 'quantity', 'price', 'date'] as const).find(
      (key) => errors[key],
    )
    if (invalid) {
      const field = event.currentTarget.elements.namedItem(invalid)
      if (field instanceof HTMLElement) field.focus()
      return
    }
    if (!item || !online || submitting.current) return
    submitting.current = true
    receive.mutate(
      { id: item.id, lot, source: fields.source, note: fields.note, actor },
      {
        onSuccess: (result) => {
          setSaved(true)
          showToast('บันทึกรับเข้าแล้ว')
          // Back to the detail page this form was opened from, without a second copy of it.
          const fromDetail = (location.state as { fromDetail?: boolean } | null)?.fromDetail
          if (fromDetail && result.id === entry.itemId) navigate(-1)
          else navigate(equipmentDetailPath(result), { replace: true })
        },
        onError: () => {
          submitting.current = false
        },
      },
    )
  }

  return (
    <>
      <BackHeader
        title="รับของเพิ่มเข้าคลัง"
        fallback={fallback}
        subtitle="เพิ่มจำนวนให้อุปกรณ์ที่มีอยู่แล้ว"
        onBack={dirty ? () => setConfirmLeave(true) : leave}
      />
      <main className="page-box flex flex-col pt-4 pb-6">
        <form noValidate onSubmit={submit} className="flex flex-col gap-3.5">
          {dirty && <UnsavedNotice />}
          <div className={cardClass('frosted', 'flex flex-col p-3.5')}>
            <SelectField
              name="item"
              label="เลือกอุปกรณ์"
              required
              placeholder="เลือกอุปกรณ์ (Pool)"
              value={item?.id ?? ''}
              options={pools.map((pool) => ({
                value: pool.id,
                label: `${pool.name} ${pool.code}`,
              }))}
              onChange={(id) => setParams({ item: id }, { replace: true, state: location.state })}
              onBlur={() => touch('item')}
              error={shown('item')}
            />
          </div>

          <h2 className="text-caption font-bold text-text-label">ข้อมูล Lot ที่รับเข้า</h2>
          <div className={cardClass('frosted', 'flex flex-col gap-2 p-3.5')}>
            <TextField
              name="lotName"
              label="ชื่อ Lot"
              required
              value={lotName}
              onChange={(value) => set('lotName', value)}
              onBlur={() => touch('lotName')}
              error={shown('lotName')}
            />
            <div className="flex min-h-[26px] items-center justify-between">
              <span className="text-meta text-text-card-title">
                จำนวนที่รับเข้า{' '}
                <span aria-hidden="true" className="text-micro text-status-danger-text">
                  *
                </span>
              </span>
              <QuantityStepper
                editable
                label="จำนวนที่รับเข้า"
                min={1}
                max={MAX_POOL_QUANTITY}
                limitUnit={item?.unitLabel ?? 'ตัว'}
                name="quantity"
                value={fields.quantity}
                onChange={(value) => set('quantity', value)}
                blank={fields.quantityBlank}
                onBlankChange={(blank) => set('quantityBlank', blank)}
                errorId="quantity-error"
              />
            </div>
            <FieldError id="quantity-error" message={saved ? undefined : errors.quantity} />
            <div className="flex items-start gap-2.5">
              <TextField
                name="price"
                label="ราคาต่อหน่วย (บาท)"
                className="flex-1"
                inputMode="decimal"
                value={fields.price}
                onChange={(value) => set('price', value)}
                onBlur={() => touch('price')}
                error={shown('price')}
              />
              <DateField
                name="date"
                label="วันที่รับเข้า"
                className="flex-1"
                max={MOCK_TODAY}
                value={fields.date}
                onChange={(value) => set('date', value)}
                onBlur={() => touch('date')}
                error={shown('date') ?? (fields.date > MOCK_TODAY ? errors.date : undefined)}
              />
            </div>
            <SelectField
              label="แหล่งที่มา"
              value={fields.source}
              options={SOURCE_OPTIONS.map((value) => ({ value, label: value }))}
              onChange={(value) => set('source', value)}
            />
            <TextField
              label="หมายเหตุ"
              placeholder="เช่น ใบเสร็จเลขที่..."
              value={fields.note}
              onChange={(value) => set('note', value)}
            />
          </div>

          <h2 className="text-caption font-bold text-text-label">ตัวอย่างผลหลังบันทึก</h2>
          <section
            aria-label="ตัวอย่างผลหลังบันทึก"
            className={cardClass('frosted', 'flex flex-col gap-2 p-3.5')}
          >
            {item ? (
              <>
                <PreviewRow
                  label="จำนวนทั้งหมด"
                  before={item.totalUnits}
                  after={item.totalUnits + (fields.quantityBlank ? 0 : fields.quantity)}
                  className="text-brand-primary"
                />
                <PreviewRow
                  label="ว่าง"
                  before={item.availableUnits}
                  after={item.availableUnits + (fields.quantityBlank ? 0 : fields.quantity)}
                  className="text-status-success-deep"
                />
                <PreviewRow
                  label="ชำรุด (ไม่เปลี่ยน)"
                  before={item.damagedUnits}
                  after={item.damagedUnits}
                  className="text-status-danger-text"
                />
                {item.repairUnits > 0 && (
                  <PreviewRow
                    label="ส่งซ่อม (ไม่เปลี่ยน)"
                    before={item.repairUnits}
                    after={item.repairUnits}
                    className="text-status-warning-deep"
                  />
                )}
                <p className="flex items-center justify-between text-meta">
                  <span className="font-normal text-text-muted">มูลค่า Lot นี้</span>
                  <span className="text-text-card-title">
                    {price === null || Number.isNaN(price)
                      ? '—'
                      : formatBaht(price * (fields.quantityBlank ? 0 : fields.quantity))}
                  </span>
                </p>
              </>
            ) : (
              <p className="text-meta font-medium text-text-muted">เลือกอุปกรณ์เพื่อดูตัวอย่าง</p>
            )}
          </section>

          <FieldError message={receive.isError ? receive.error.message : undefined} />
          <FieldError message={online ? undefined : 'ออฟไลน์อยู่ — ต้องเชื่อมต่ออินเทอร์เน็ตเพื่อบันทึก'} />
          <Button
            type="submit"
            variant="success"
            className="w-full"
            loading={receive.isPending}
            disabled={!online || saved}
            icon={<Icon name="plus" className="size-3.5" />}
          >
            บันทึกรับเข้า
          </Button>
        </form>
      </main>
      <DiscardDialog
        open={confirmLeave}
        onKeep={() => setConfirmLeave(false)}
        onDiscard={() => {
          setConfirmLeave(false)
          leave()
        }}
      />
    </>
  )
}

type PreviewRowProps = { label: string; before: number; after: number; className: string }

function PreviewRow({ label, before, after, className }: PreviewRowProps) {
  return (
    <p className="flex items-center justify-between">
      <span className="text-meta font-medium text-text-muted">{label}</span>
      <span className="flex items-center gap-1.5">
        <span className="text-caption text-text-muted">{before}</span>
        <Icon name="arrowRight" className="size-3 text-text-muted" />
        <span className={`text-card-title ${className}`}>{after}</span>
      </span>
    </p>
  )
}
