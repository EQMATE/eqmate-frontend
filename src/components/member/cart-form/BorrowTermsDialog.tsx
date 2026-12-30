import { Clock, ClipboardCheck, ShieldCheck, X } from 'lucide-react'
import { useId, type RefObject } from 'react'

const terms = [
  {
    Icon: Clock,
    title: 'รับ–คืนตรงวัน เวลา จุดนัด',
    exception: 'ไปไม่ได้',
    action: 'ติดต่อชมรมก่อนเวลานัด',
  },
  {
    Icon: ClipboardCheck,
    title: 'เช็กจำนวนและสภาพตอนรับ',
    exception: 'ไม่ครบ / เสียหาย',
    action: 'แจ้งเจ้าหน้าที่ทันที',
  },
  {
    Icon: ShieldCheck,
    title: 'ดูแลตลอดการยืม',
    exception: 'ชำรุด / สูญหาย',
    action: 'ติดต่อชมรมเจ้าของทันที',
  },
]

export default function BorrowTermsDialog({
  dialogRef,
  onAccept,
}: {
  dialogRef: RefObject<HTMLDialogElement | null>
  onAccept: () => void
}) {
  const titleId = useId()
  const close = () => dialogRef.current?.close()

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="fixed inset-x-0 top-auto bottom-0 mx-auto mt-0 mb-0 max-h-[calc(100dvh-env(safe-area-inset-top)-16px)] w-full max-w-column overflow-y-auto overscroll-contain rounded-t-sheet bg-white px-4 pt-2.5 pb-[calc(20px+env(safe-area-inset-bottom))] font-thai text-ink backdrop:bg-slate-800/40 open:motion-safe:animate-[sheet-in_240ms_ease-out]"
    >
      <span aria-hidden className="mx-auto mb-2 block h-1 w-10 rounded-full bg-[#d5dae8]" />
      <div className="mb-2 flex items-center justify-between gap-3">
        <h2 id={titleId} className="text-lg leading-7 font-bold">เงื่อนไขการยืม–คืน</h2>
        <button
          type="button"
          aria-label="ปิด"
          onClick={close}
          className="tap grid size-11 shrink-0 place-items-center rounded-full bg-sunken"
        >
          <X aria-hidden size={20} />
        </button>
      </div>
      <ul className="divide-y divide-[#e3e7f1]">
        {terms.map(({ Icon, title, exception, action }) => (
          <li key={title} className="flex gap-3 py-3.5">
            <span className="grid size-11 shrink-0 place-items-center rounded-[14px] bg-accent-soft text-accent">
              <Icon aria-hidden size={22} />
            </span>
            <div className="grid min-w-0 gap-1.5">
              <p className="text-[15px] leading-[22px] font-semibold">{title}</p>
              <p className="flex flex-wrap items-center gap-1.5 text-[13px] leading-5 text-ink-muted">
                <span className="inline-flex min-h-6 items-center rounded-full bg-[#fff0d4] px-2.5 text-xs font-semibold text-[#8a5300]">
                  {exception}
                </span>
                <span>{action}</span>
              </p>
            </div>
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="tap mt-4 min-h-[52px] w-full rounded-full bg-accent px-5 text-[15px] font-semibold text-white"
        onClick={() => {
          onAccept()
          close()
        }}
      >
        ยอมรับเงื่อนไข
      </button>
    </dialog>
  )
}
