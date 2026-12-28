import type { RefObject } from 'react'

export default function BorrowTermsDialog({
  dialogRef,
}: {
  dialogRef: RefObject<HTMLDialogElement | null>
}) {
  return (
    <dialog ref={dialogRef} className="member-request-dialog" aria-labelledby="cart-borrow-terms">
      <h2 id="cart-borrow-terms" className="text-xl font-bold">
        เงื่อนไขการยืม–คืน
      </h2>
      <ul className="my-3 list-disc space-y-2 pl-5 text-sm">
        <li>รับและคืนอุปกรณ์ตามวัน เวลา และจุดที่ชมรมกำหนด</li>
        <li>ตรวจสอบสภาพและจำนวนอุปกรณ์ตอนรับ และดูแลอุปกรณ์ตลอดระยะเวลาที่ยืม</li>
        <li>หากอุปกรณ์ชำรุดหรือสูญหาย ให้แจ้งเจ้าหน้าที่ของชมรม</li>
      </ul>
      <button
        type="button"
        className="tap min-h-11 rounded-full bg-accent px-5 text-white"
        onClick={() => dialogRef.current?.close()}
      >
        ปิด
      </button>
    </dialog>
  )
}
