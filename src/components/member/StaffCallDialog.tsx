import { useId, useState, type RefObject } from 'react'
import { Copy, Phone, X } from 'lucide-react'

export default function StaffCallDialog({
  dialogRef,
  club,
  staffName,
}: {
  dialogRef: RefObject<HTMLDialogElement | null>
  club: string
  staffName?: string
}) {
  const titleId = useId()
  const [contactMessage, setContactMessage] = useState('')
  const contactNumber = '08X-XXX-XXXX'

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={() => setContactMessage('')}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close()
      }}
      className="fixed inset-x-0 top-auto bottom-[max(16px,env(safe-area-inset-bottom))] mx-auto max-h-[calc(100dvh-32px)] w-[calc(100%-32px)] max-w-[420px] overflow-y-auto rounded-[32px] bg-white p-0 font-thai text-ink backdrop:bg-black/50"
    >
      <div className="grid gap-[18px] px-4 py-5 text-center">
        <header className="grid justify-items-center gap-1.5">
          <span
            aria-hidden
            className="grid size-16 place-items-center rounded-full bg-accent-soft text-[25px] font-semibold text-accent"
          >
            {staffName ? staffName[0] : <Phone size={23} />}
          </span>
          <h2 id={titleId} className="text-lg font-semibold">
            {staffName ? `${staffName} · Staff` : 'Staff'}
          </h2>
          <p className="text-[13px] text-ink-muted">{club}</p>
          <p className="text-[22px] font-semibold tracking-[.02em]">{contactNumber}</p>
        </header>
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => setContactMessage('เบอร์ตัวอย่างสำหรับแสดงผล โทรออกไม่ได้')}
            className="tap grid justify-items-center gap-1.5 text-[13px] font-semibold"
          >
            <span className="grid size-[60px] place-items-center rounded-full bg-accent text-white">
              <Phone aria-hidden size={19} />
            </span>
            โทร
          </button>
          <button
            type="button"
            className="tap grid justify-items-center gap-1.5 text-[13px] font-semibold"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(contactNumber)
                setContactMessage('คัดลอกแล้ว')
              } catch {
                setContactMessage('คัดลอกไม่ได้')
              }
            }}
          >
            <span className="grid size-[60px] place-items-center rounded-full bg-accent-soft text-accent">
              <Copy aria-hidden size={19} />
            </span>
            คัดลอก
          </button>
          <form method="dialog">
            <button
              type="submit"
              className="tap grid w-full justify-items-center gap-1.5 text-[13px] font-semibold"
            >
              <span className="grid size-[60px] place-items-center rounded-full bg-accent-soft text-accent">
                <X aria-hidden size={21} />
              </span>
              ปิด
            </button>
          </form>
        </div>
        {contactMessage && (
          <p role="status" className="text-xs text-ink-muted">
            {contactMessage}
          </p>
        )}
      </div>
    </dialog>
  )
}
