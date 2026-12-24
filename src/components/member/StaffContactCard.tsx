import { useId, useRef } from 'react'
import { Phone } from 'lucide-react'

const photographyStaff = {
  nickname: 'มิ้นท์',
  name: 'พี่มิ้นท์ · ณัฐธิดา ก.',
  role: 'Staff ชมรมถ่ายภาพ',
}

const contacts: Record<string, typeof photographyStaff> = {
  ชมรมดนตรี: { nickname: 'แบงค์', name: 'พี่แบงค์ · ธนกร ส.', role: 'Staff ชมรมดนตรี' },
  ชมรมเดินป่า: { nickname: 'ต้น', name: 'พี่ต้น · กิตติพงษ์ ร.', role: 'Staff ชมรมเดินป่า' },
}

export default function StaffContactCard({
  club = 'ชมรมถ่ายภาพ',
  dialogRef,
}: {
  club?: string
  dialogRef?: React.RefObject<HTMLDialogElement | null>
}) {
  const staff = contacts[club] ?? photographyStaff
  const ownDialog = useRef<HTMLDialogElement>(null)
  const dialog = dialogRef ?? ownDialog
  const titleId = useId()

  return (
    <section
      aria-label="ติดต่อ Staff"
      className="flex items-center gap-3 rounded-[24px] bg-white py-3 pr-3 pl-3.5 font-thai text-ink"
    >
      <span className="relative grid size-12 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#c7ccff] to-[#eef0ff] text-base font-semibold text-accent-strong">
        {staff.nickname}
        <span
          aria-hidden
          className="absolute right-0 bottom-0 size-3 rounded-full border-2 border-white bg-[#22c55e]"
        />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-ink-muted">ติดต่อ Staff</p>
        <p className="text-[15px] leading-[21px] font-semibold">{staff.name}</p>
        <p className="text-xs text-ink-muted">{staff.role}</p>
      </div>
      <button
        type="button"
        aria-label="โทรหา Staff"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
        className="tap grid size-11 shrink-0 place-items-center rounded-full bg-accent text-white"
      >
        <Phone size={19} aria-hidden />
      </button>
      <dialog ref={dialog} className="member-request-dialog" aria-labelledby={titleId}>
        <h2 id={titleId}>โทรหา Staff</h2>
        <p>{staff.name}</p>
        <p>ข้อมูลติดต่อจำลองสำหรับทดสอบหน้าจอ</p>
        <form method="dialog" className="member-flow-actions">
          <button type="submit">ปิด</button>
        </form>
      </dialog>
    </section>
  )
}
