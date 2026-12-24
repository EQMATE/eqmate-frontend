import { useId, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '../../../components/ui/Button'
import Dialog from '../../../components/ui/Dialog'
import Icon from '../../../components/ui/Icon'
import { useOnlineStatus } from '../../../hooks/useOnlineStatus'
import { useDeleteEquipment } from '../api'
import type { EquipmentDetail } from '../types'
import { getDeleteChecks, matchesConfirmCode } from '../utils'

type DeleteEquipmentDialogProps = {
  item: EquipmentDetail
  open: boolean
  onClose: () => void
}

/** Delete confirmation (`1:5669`) shared by the pool and trackable detail pages. */
export default function DeleteEquipmentDialog({ item, open, onClose }: DeleteEquipmentDialogProps) {
  const titleId = useId()
  return (
    <Dialog open={open} onClose={onClose} labelledBy={titleId}>
      <DeleteForm titleId={titleId} item={item} onCancel={onClose} />
    </Dialog>
  )
}

type DeleteFormProps = { titleId: string; item: EquipmentDetail; onCancel: () => void }

/** Mounted only while the dialog is open, so the typed code resets each time. */
function DeleteForm({ titleId, item, onCancel }: DeleteFormProps) {
  const navigate = useNavigate()
  const online = useOnlineStatus()
  const inputId = useId()
  const [typed, setTyped] = useState('')
  const deletion = useDeleteEquipment()

  const checks = getDeleteChecks(item)
  const blocked = checks.some((check) => !check.ok)
  const canDelete = !blocked && matchesConfirmCode(typed, item.code) && online

  const submit = () => {
    if (!canDelete) return
    deletion.mutate(item.id, {
      onSuccess: () => navigate('/staff/stock', { replace: true }),
    })
  }

  return (
    <>
      <span className="flex size-14 items-center justify-center rounded-[28px] bg-status-danger-tint">
        <Icon name="trash" className="size-[26px] text-status-danger-text" />
      </span>
      <h2 id={titleId} className="text-sheet-title text-text-primary">
        ลบอุปกรณ์นี้?
      </h2>
      <p className="w-full text-center text-caption font-medium text-text-muted">
        {item.name} · {item.code}
      </p>

      <ul
        aria-label="เงื่อนไขการลบ"
        className="flex w-full flex-col gap-2 rounded-md bg-surface-field p-3"
      >
        {checks.map((check) => (
          <li
            key={check.label}
            className={`flex items-center gap-1.5 text-meta font-medium ${check.ok ? 'text-text-card-title' : 'text-status-danger-text'}`}
          >
            <Icon
              name={check.ok ? 'checkBold' : 'xBold'}
              className={`size-3.5 ${check.ok ? 'text-status-success-deep' : 'text-status-danger-text'}`}
            />
            <span className="sr-only">{check.ok ? 'ผ่าน:' : 'ไม่ผ่าน:'}</span>
            {check.label}
          </li>
        ))}
      </ul>

      {blocked && (
        <p className="flex w-full items-center gap-1.5 rounded-[8px] bg-status-warning-tint px-2.5 py-2 text-meta font-medium text-status-warning-deep">
          <Icon name="alert" className="size-3.5" />
          <span className="min-w-0 flex-1">
            {item.reservedUnits > 0
              ? 'ต้องปฏิเสธ/ยกเลิกคำขอที่จองไว้ก่อน จึงจะลบได้'
              : 'ต้องจัดการรายการด้านบนให้เรียบร้อยก่อน จึงจะลบได้'}
          </span>
        </p>
      )}

      <form
        className="flex w-full flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault()
          submit()
        }}
      >
        <label htmlFor={inputId} className="text-meta text-text-card-title">
          พิมพ์ “{item.code}” เพื่อยืนยัน
        </label>
        <div className="relative h-[37px] w-full overflow-hidden rounded-sm border border-border-chip bg-white focus-within:outline-2 focus-within:outline-brand-primary">
          <input
            id={inputId}
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            enterKeyHint="done"
            placeholder={item.code}
            className="absolute top-0 left-0 bg-transparent px-4 font-medium text-text-card-title outline-none input-scale-75 placeholder:text-text-placeholder"
          />
        </div>

        {deletion.isError && (
          <p role="alert" className="text-meta text-status-danger-text">
            {deletion.error.message}
          </p>
        )}
        {!online && (
          <p className="text-meta text-status-danger-text">ออฟไลน์อยู่ — ต้องเชื่อมต่ออินเทอร์เน็ตเพื่อลบ</p>
        )}

        <div className="flex w-full gap-2.5">
          <Button variant="outline" className="flex-1" onClick={onCancel}>
            ยกเลิก
          </Button>
          <Button
            type="submit"
            variant="danger"
            className="flex-1"
            disabled={!canDelete}
            loading={deletion.isPending}
            icon={<Icon name="trashSm" className="size-3.5" />}
          >
            ลบอุปกรณ์
          </Button>
        </div>
      </form>
    </>
  )
}
