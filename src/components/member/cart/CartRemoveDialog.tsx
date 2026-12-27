import type { RefObject } from 'react'

export default function CartRemoveDialog({
  dialogRef,
  count,
  removalError,
  confirmRemoval,
}: {
  count: number
  dialogRef: RefObject<HTMLDialogElement | null>
  removalError: string
  confirmRemoval: () => void
}) {
  return (
    <dialog ref={dialogRef} className="member-request-dialog" aria-labelledby="cart-remove-title">
      <h2 id="cart-remove-title">ลบรายการที่เลือก?</h2>
      <p>ต้องการนำ {count} รายการออกจากตะกร้าใช่ไหม?</p>
      {removalError && <p role="alert">{removalError}</p>}
      <form method="dialog" className="member-flow-actions">
        <button>ยกเลิก</button>
        <button type="button" className="member-danger-button" onClick={confirmRemoval}>
          ยืนยันลบ
        </button>
      </form>
    </dialog>
  )
}
