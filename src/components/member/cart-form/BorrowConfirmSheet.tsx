import { useId, type RefObject } from 'react'
import type { Booking } from '../../../features/borrowing/booking'
import { getEquipment } from '../../../features/equipment/catalog'
import { dateLabel, sameWindow } from './shared'

export default function BorrowConfirmSheet({
  dialogRef,
  groups,
  error,
  onConfirm,
}: {
  dialogRef: RefObject<HTMLDialogElement | null>
  groups: Map<string, Booking[]>
  error: string
  onConfirm: () => void
}) {
  const titleId = useId()
  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="fixed inset-x-0 top-auto bottom-0 mx-auto mt-0 mb-0 max-h-[calc(100dvh-env(safe-area-inset-top)-16px)] w-full max-w-column overflow-y-auto overscroll-contain rounded-t-sheet bg-white px-4 pt-2.5 pb-[calc(20px+env(safe-area-inset-bottom))] font-thai text-ink backdrop:bg-slate-800/40 open:motion-safe:animate-[sheet-in_240ms_ease-out]"
    >
      <span aria-hidden className="mx-auto mb-3 block h-1 w-10 rounded-full bg-[#d5dae8]" />
      <h2 id={titleId} className="mb-3.5 text-lg font-bold">ส่ง {groups.size} คำขอ?</h2>
      <ul className="grid gap-3">
        {Array.from(groups, ([club, items]) => {
          const windows = items.filter(
            (item, index) => items.findIndex((entry) => sameWindow(entry, item)) === index,
          )
          return (
            <li key={club} className="grid gap-2.5 rounded-[18px] border border-[#dce2f1] px-3 py-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold">{club}</h3>
                {windows.length === 1 && <Duration item={windows[0]} />}
              </div>
              {windows.map((window, index) => {
                const due = window.returnDay ?? window.day
                return (
                  <div key={index} className="relative grid gap-1.5">
                    <p className="text-[13px] text-ink-muted">
                      {items.filter((item) => sameWindow(item, window)).map((item) =>
                        `${getEquipment(item.equipmentId)?.name ?? item.equipmentId} ×${item.quantity}`,
                      ).join(' · ')}
                    </p>
                    <div className="flex flex-wrap justify-between gap-x-2 text-[13px] text-ink-muted">
                      <span>รับ <strong className="text-ink">{dateLabel(window.day)} · {window.start}</strong></span>
                      <span>คืน <strong className="text-ink">{dateLabel(due)} · {window.end}</strong></span>
                      {windows.length > 1 && <Duration item={window} />}
                    </div>
                  </div>
                )
              })}
            </li>
          )
        })}
      </ul>
      {error && <p role="alert" className="mt-3 text-sm text-tone-danger">{error}</p>}
      <div className="mt-4 grid grid-cols-[1fr_1.9fr] gap-2 text-[15px] font-semibold">
        <button
          type="button"
          className="tap min-h-[52px] rounded-full bg-sunken"
          onClick={() => dialogRef.current?.close()}
        >
          แก้ไข
        </button>
        <button type="button" className="tap min-h-[52px] rounded-full bg-accent text-white" onClick={onConfirm}>
          ยืนยันส่ง
        </button>
      </div>
    </dialog>
  )
}

function Duration({ item }: { item: Booking }) {
  const days = (item.returnDay ?? item.day) - item.day + 1
  return (
    <span className="shrink-0 rounded-full bg-accent-soft px-2.5 text-xs leading-6 text-accent-strong">
      {days === 1 ? 'วันเดียว' : `${days} วัน`}
    </span>
  )
}
