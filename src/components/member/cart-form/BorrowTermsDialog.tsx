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
        <li>
          รับและคืนอุปกรณ์ตามวัน เวลา และจุดนัดหมายของแต่ละชมรม หากไปตามนัดไม่ได้
          ให้ติดต่อชมรมเจ้าของอุปกรณ์ก่อนถึงเวลานัด
        </li>
        <li>
          ตรวจสอบจำนวนและสภาพอุปกรณ์ตอนรับ หากได้รับไม่ครบหรือพบความเสียหาย
          ให้แจ้งเจ้าหน้าที่ทันที
        </li>
        <li>
          ดูแลอุปกรณ์ตลอดระยะเวลาที่ยืม หากชำรุดหรือสูญหายระหว่างยืม
          ให้ติดต่อชมรมเจ้าของอุปกรณ์ทันที
        </li>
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
