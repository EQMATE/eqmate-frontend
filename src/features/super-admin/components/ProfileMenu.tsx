import { ChevronDown, History, LogOut, User } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { showToast } from '../../../components/ui/toastStore'
import { cn } from '../../../utils/cn'
import { signOut } from '../../auth/session'
import { useResetDemo } from '../api'
import { searchPath } from '../navigation'
import ConfirmDialog from './ConfirmDialog'
import { menuItemClass, popoverClass } from './styles'
import { usePopover } from './usePopover'

export default function ProfileMenu() {
  const { open, setOpen, boxRef, triggerRef } = usePopover()
  const [confirming, setConfirming] = useState(false)
  const reset = useResetDemo()

  return (
    <div ref={boxRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex h-10 items-center gap-2 rounded-[10px] border border-sa-control bg-white pr-3 pl-[5px] text-[14px] font-semibold whitespace-nowrap hover:bg-sa-hover"
      >
        <span
          aria-hidden="true"
          className="flex size-[30px] items-center justify-center rounded-[10px] bg-sa-violet-bg text-[11px] text-sa-violet"
        >
          บี
        </span>
        พี่บี
        <ChevronDown aria-hidden="true" size={16} />
      </button>
      {open && (
        <div className={cn(popoverClass, 'w-[230px]')}>
          <Link
            to={searchPath('users', 'me')}
            onClick={() => setOpen(false)}
            className={menuItemClass}
          >
            <User aria-hidden="true" size={18} />
            บัญชีของฉัน
          </Link>
          <button
            type="button"
            className={menuItemClass}
            onClick={() => {
              // Focus the trigger first, so the dialog gives the focus back to it on close.
              triggerRef.current?.focus()
              setOpen(false)
              setConfirming(true)
            }}
          >
            <History aria-hidden="true" size={18} />
            เริ่มข้อมูลตัวอย่างใหม่
          </button>
          <Link to="/member/login" replace onClick={signOut} className={menuItemClass}>
            <LogOut aria-hidden="true" size={18} />
            ออกจากระบบ
          </Link>
        </div>
      )}
      <ConfirmDialog
        open={confirming}
        title="เริ่มข้อมูลตัวอย่างใหม่?"
        confirmLabel="เริ่มใหม่"
        danger
        pending={reset.isPending}
        error={reset.isError ? 'เริ่มใหม่ไม่ได้ กรุณาลองอีกครั้ง' : undefined}
        onClose={() => setConfirming(false)}
        onConfirm={() =>
          reset.mutate(undefined, {
            onSuccess: () => {
              setConfirming(false)
              showToast('เริ่มข้อมูลตัวอย่างใหม่แล้ว', 5000)
            },
          })
        }
      >
        <p className="text-[14px] text-sa-muted">
          สิ่งที่แก้ไว้ในหน้า Super Admin จะหายไป คำขอเปิดชมรมที่ Member ส่งมายังอยู่
        </p>
      </ConfirmDialog>
    </div>
  )
}
