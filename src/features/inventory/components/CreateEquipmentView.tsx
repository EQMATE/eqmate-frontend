import { hasAppBackEntry } from '../../../utils/useMemberBack'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  Navigate,
  useLocation,
  useNavigate,
  useNavigationType,
  useSearchParams,
} from 'react-router-dom'
import BackHeader from '../../../components/common/BackHeader'
import DiscardDialog from '../../../components/common/DiscardDialog'
import { EmptyState, ErrorState, LoadingState } from '../../../components/common/States'
import UnsavedNotice from '../../../components/common/UnsavedNotice'
import { showToast } from '../../../components/ui/toastStore'
import { useOnlineStatus } from '../../../hooks/useOnlineStatus'
import { useUnsavedWarning } from '../../../hooks/useUnsavedWarning'
import { useAddUnits, useCreateEquipment, useEquipmentList } from '../api'
import {
  EMPTY_DRAFT,
  hasErrors,
  resolveDraft,
  validateDetailStep,
  validateInfoStep,
  type CreateDraft,
} from '../intake'
import { ASSET_PREFIXES, CODE_PREFIXES } from '../store'
import type { EquipmentDetail, TrackingType } from '../types'
import { equipmentDetailPath } from '../utils'
import { clearKeptWizard, keepWizard, keptWizard } from '../wizardDraft'
import CreateStepInfo from './CreateStepInfo'
import CreateStepLot from './CreateStepLot'
import CreateStepPreview from './CreateStepPreview'
import CreateStepUnits from './CreateStepUnits'
import { StepIndicator } from './WizardParts'

const STOCK_HOME = '/staff/stock'

type CreateEquipmentViewProps = { actor?: string; clubName?: string }

/**
 * Create wizard (`1:4640`, `1:4747`, `1:4895`, `1:5016`). Step and type live in the URL, the draft
 * only in memory. `?item=` adds units to that trackable item instead of creating one.
 */
export default function CreateEquipmentView({
  actor = 'Staff',
  clubName = '',
}: CreateEquipmentViewProps) {
  const [params] = useSearchParams()
  const equipment = useEquipmentList()
  const targetId = params.get('item')
  const items = equipment.data
  const target = items?.find((item) => item.id === targetId && item.trackingType === 'trackable')

  if (items && (!targetId || target)) {
    return (
      <Wizard
        key={targetId ?? 'new'}
        items={items}
        target={target}
        actor={actor}
        clubName={clubName}
      />
    )
  }
  return (
    <>
      <BackHeader title="เพิ่มอุปกรณ์ใหม่" fallback={STOCK_HOME} />
      <main className="page-box flex flex-col pt-4 pb-6">
        {equipment.isPending ? (
          <LoadingState count={2} itemClassName="h-[240px] w-full" />
        ) : equipment.isError ? (
          <ErrorState onRetry={() => equipment.refetch()} />
        ) : (
          <EmptyState message="ไม่พบอุปกรณ์นี้ อาจถูกลบไปแล้ว" />
        )}
      </main>
    </>
  )
}

type WizardProps = {
  items: EquipmentDetail[]
  target?: EquipmentDetail
  actor: string
  clubName: string
}

type WizardState = { wizardDepth?: number; fromDetail?: boolean } | null

function initialDraft(target?: EquipmentDetail): CreateDraft {
  if (!target) return EMPTY_DRAFT
  return {
    ...EMPTY_DRAFT,
    name: target.name,
    category: target.category,
    source: target.sourceLabel,
    description: target.description ?? '',
    imageUrl: target.imageUrl ?? null,
    maxPerRequest: target.maxPerRequest,
    maxDays: target.maxDays,
  }
}

function Wizard({ items, target, actor, clubName }: WizardProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const [params] = useSearchParams()
  const online = useOnlineStatus()
  const create = useCreateEquipment()
  const add = useAddUnits()

  const step = params.get('step') === '3' ? 3 : params.get('step') === '2' ? 2 : 1
  const type: TrackingType = !target && params.get('type') === 'pool' ? 'pool' : 'trackable'
  const state = location.state as WizardState
  /** History entries this wizard has pushed, so it can unwind to step 1. */
  const depth = state?.wizardDepth ?? 0

  const navigationType = useNavigationType()
  const key = target?.id ?? 'new'
  // Coming back (POP) from the receive form restores the data entered; a fresh open starts empty.
  const [restored] = useState(() => {
    if (navigationType === 'POP') return keptWizard(key)
    clearKeptWizard()
    return null
  })
  const [first] = useState(() => initialDraft(target))
  const [draft, setDraft] = useState(restored?.draft ?? first)
  const [attempted, setAttempted] = useState(restored?.attempted ?? { 1: false, 2: false })
  const [nameTouched, setNameTouched] = useState(restored?.nameTouched ?? false)
  const [pendingLeave, setPendingLeave] = useState<(() => void) | null>(null)
  const [savedPath, setSavedPath] = useState<string | null>(null)
  const [hasHistory] = useState(() => hasAppBackEntry())
  // A reload or deep link past step 1 has no draft: start again.
  const [restart, setRestart] = useState(() => step > 1 && !restored)
  if (restart && step === 1) setRestart(false)
  const submitting = useRef(false)

  const resolved = resolveDraft(draft, type, items, CODE_PREFIXES, ASSET_PREFIXES, target)
  const infoErrors = validateInfoStep(draft, resolved)
  const detailErrors = validateDetailStep(draft, resolved, items, !target)
  const saving = create.isPending || add.isPending
  const dirty = !savedPath && JSON.stringify(draft) !== JSON.stringify(first)
  useUnsavedWarning(dirty)

  const url = (nextStep: number, nextType: TrackingType = type) => {
    const next = new URLSearchParams()
    if (target) next.set('item', target.id)
    else if (nextType === 'pool') next.set('type', 'pool')
    if (nextStep > 1) next.set('step', String(nextStep))
    const query = next.toString()
    return query ? `/staff/stock/new?${query}` : '/staff/stock/new'
  }
  const toStep = (nextStep: number) => navigate(url(nextStep), { replace: true, state })
  /** Goes back through the wizard's own history entries when there are enough of them. */
  const unwind = (entries: number, nextStep: number) =>
    entries > 0 && depth >= entries ? navigate(-entries) : toStep(nextStep)

  // After a restart or a save, first return to the wizard's first history entry.
  const handled = useRef('')
  useEffect(() => {
    if (!savedPath && !(restart && step > 1)) return
    const key = `${savedPath}:${location.key}:${step}`
    if (handled.current === key) return
    handled.current = key
    if (depth > 0) navigate(-depth)
    else if (!savedPath) navigate(url(1), { replace: true, state })
    // Adding from the item's page: return to it instead of stacking a copy.
    else if (target && state?.fromDetail) navigate(-1)
    else navigate(savedPath, { replace: true })
  })

  const change = (patch: Partial<CreateDraft>) => setDraft((current) => ({ ...current, ...patch }))
  const guard = (action: () => void) => (dirty ? setPendingLeave(() => action) : action())

  const fallback = target ? equipmentDetailPath(target) : STOCK_HOME
  const leave = () => (hasHistory ? navigate(-1) : navigate(fallback, { replace: true }))
  const back = () => (step === 1 ? guard(leave) : unwind(1, step - 1))

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (step === 3) return
    const errors: object = step === 1 ? infoErrors : detailErrors
    setAttempted((current) => ({ ...current, [step]: true }))
    const invalid = Object.entries(errors).find(([, message]) => message)?.[0]
    if (invalid) {
      // The duplicate-ID error belongs to the start number, which is the field to fix.
      const field = event.currentTarget.elements.namedItem(
        invalid === 'ids' ? 'startNumber' : invalid,
      )
      if (field instanceof HTMLElement) field.focus()
      return
    }
    navigate(url(step + 1), { state: { ...state, wizardDepth: depth + 1 } })
  }

  const save = () => {
    if (!online || submitting.current || hasErrors(infoErrors) || hasErrors(detailErrors)) return
    submitting.current = true
    const callbacks = {
      onSuccess: (item: EquipmentDetail) => {
        clearKeptWizard()
        setSavedPath(equipmentDetailPath(item))
        showToast(target ? 'เพิ่มชิ้นแล้ว' : 'บันทึกเข้าคลังแล้ว')
      },
      onError: () => {
        submitting.current = false
      },
    }
    if (target) {
      add.mutate({ id: target.id, ids: resolved.ids, rows: resolved.rows, actor }, callbacks)
      return
    }
    if (!draft.category) return
    const info = {
      name: draft.name,
      code: resolved.code,
      category: draft.category,
      source: draft.source,
      description: draft.description,
      imageUrl: draft.imageUrl ?? undefined,
      maxPerRequest: draft.maxPerRequest,
      maxDays: draft.maxDays,
      clubName,
      actor,
    }
    create.mutate(
      type === 'pool'
        ? {
            ...info,
            trackingType: 'pool',
            damaged: draft.damaged,
            lot: {
              name: resolved.lotName,
              quantity: draft.quantity,
              price: draft.price,
              date: draft.date,
            },
          }
        : {
            ...info,
            trackingType: 'trackable',
            assetPrefix: resolved.assetPrefix.trim(),
            ids: resolved.ids,
            rows: resolved.rows,
          },
      callbacks,
    )
  }

  if (restart) return null
  // A later step is only reachable (e.g. by browser forward) while the earlier ones are valid.
  if (!savedPath && !saving && step > 1) {
    if (hasErrors(infoErrors)) return <Navigate to={url(1)} replace state={state} />
    if (step === 3 && hasErrors(detailErrors)) return <Navigate to={url(2)} replace state={state} />
  }

  const [title, subtitle] =
    step === 3
      ? ['ตรวจสอบก่อนบันทึก', 'หน้าตาบัตรอุปกรณ์ที่จะถูกสร้าง']
      : step === 2
        ? type === 'pool'
          ? ['Lot แรกและจำนวนตั้งต้น', 'Pool นับจำนวนรวม แยกที่มาเป็น Lot']
          : ['กำหนด ID รายชิ้น', 'ทุกชิ้นจะได้ Asset ID ไม่ซ้ำกัน']
        : target
          ? ['เพิ่มชิ้นอุปกรณ์', 'เพิ่ม Asset ID ให้รายการเดิม']
          : ['เพิ่มอุปกรณ์ใหม่', 'สร้างรายการใหม่ในคลัง']

  const name = draft.name.trim().toLowerCase()
  const duplicate =
    target || savedPath ? undefined : items.find((item) => item.name.trim().toLowerCase() === name)

  return (
    <>
      <BackHeader title={title} subtitle={subtitle} fallback={fallback} onBack={back} />
      <main className="page-box pt-4 pb-6">
        <form noValidate onSubmit={submit} className="flex flex-col gap-3.5">
          <StepIndicator step={step} />
          {dirty && <UnsavedNotice />}

          {step === 1 && (
            <CreateStepInfo
              draft={draft}
              type={type}
              errors={{
                name: nameTouched || attempted[1] ? infoErrors.name : undefined,
                // The missing code prefix is told as soon as the category is chosen.
                category: attempted[1] || draft.category ? infoErrors.category : undefined,
                maxPerRequest: infoErrors.maxPerRequest,
                maxDays: infoErrors.maxDays,
              }}
              locked={Boolean(target)}
              duplicate={duplicate}
              onType={(next) => navigate(url(1, next), { replace: true, state })}
              onChange={change}
              onNameBlur={() => setNameTouched(true)}
              onOpenDuplicate={() =>
                duplicate && guard(() => navigate(equipmentDetailPath(duplicate)))
              }
              onReceive={() => {
                // The data stays in memory: back from the receive form returns here.
                keepWizard({ key, draft, attempted, nameTouched })
                navigate(`${STOCK_HOME}/receive`)
              }}
            />
          )}
          {step === 2 &&
            (type === 'pool' ? (
              <CreateStepLot
                draft={draft}
                resolved={resolved}
                errors={detailErrors}
                attempted={attempted[2]}
                onChange={change}
                onBack={back}
              />
            ) : (
              <CreateStepUnits
                draft={draft}
                resolved={resolved}
                errors={savedPath ? {} : detailErrors}
                attempted={attempted[2]}
                locked={Boolean(target)}
                onChange={change}
                onBack={back}
              />
            ))}
          {step === 3 && (
            <CreateStepPreview
              draft={draft}
              resolved={resolved}
              actor={actor}
              saving={saving || savedPath !== null}
              disabled={!online}
              error={
                online
                  ? (create.error ?? add.error)?.message
                  : 'ออฟไลน์อยู่ — ต้องเชื่อมต่ออินเทอร์เน็ตเพื่อบันทึก'
              }
              onEdit={() => unwind(depth, 1)}
              onSave={save}
            />
          )}
        </form>
      </main>
      <DiscardDialog
        open={pendingLeave !== null}
        onKeep={() => setPendingLeave(null)}
        onDiscard={() => {
          clearKeptWizard()
          setPendingLeave(null)
          pendingLeave?.()
        }}
      />
    </>
  )
}
