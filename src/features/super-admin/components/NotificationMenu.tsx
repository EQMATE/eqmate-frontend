import { Bell } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '../../../utils/cn'
import { useMarkNotificationsRead, useNotifications } from '../api'
import { searchPath } from '../navigation'
import { menuItemClass, popoverClass, textLinkClass } from './styles'
import { usePopover } from './usePopover'

export default function NotificationMenu() {
  const { open, setOpen, boxRef, triggerRef } = usePopover()
  const { data: notifications, isError } = useNotifications()
  const markRead = useMarkNotificationsRead()
  const unread = notifications?.filter((entry) => !entry.read) ?? []

  return (
    <div ref={boxRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-label={unread.length ? `การแจ้งเตือน ยังไม่อ่าน ${unread.length}` : 'การแจ้งเตือน'}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex size-10 items-center justify-center rounded-[10px] border border-sa-control bg-white hover:bg-sa-hover"
      >
        <Bell aria-hidden="true" size={19} />
      </button>
      {unread.length > 0 && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-[5px] -right-[5px] flex h-[18px] min-w-[18px] items-center justify-center rounded-[6px] bg-sa-count px-1 text-[11px] font-bold"
        >
          {unread.length}
        </span>
      )}
      {open && (
        <section aria-label="การแจ้งเตือน" className={cn(popoverClass, 'w-[340px]')}>
          <div className="flex items-center px-2.5 pt-1.5 pb-2">
            <h2 className="flex-1 text-[15px] font-semibold">การแจ้งเตือน</h2>
            {unread.length > 0 && (
              <button
                type="button"
                className={textLinkClass}
                onClick={() => {
                  // The button disappears once everything is read; keep the focus in the menu.
                  triggerRef.current?.focus()
                  markRead.mutate(unread.map((entry) => entry.id))
                }}
              >
                อ่านทั้งหมด
              </button>
            )}
          </div>
          {notifications?.map((entry) => (
            <Link
              key={entry.id}
              to={searchPath(entry.page, entry.id)}
              className={menuItemClass}
              onClick={() => {
                markRead.mutate([entry.id])
                setOpen(false)
              }}
            >
              <span
                aria-hidden="true"
                className={cn('size-2 shrink-0 rounded-full', !entry.read && 'bg-sa-primary')}
              />
              <span className="flex-1">
                <span className="block font-semibold">
                  {!entry.read && <span className="sr-only">ยังไม่อ่าน </span>}
                  {entry.title}
                </span>
                <span className="block text-[12px] text-sa-muted">{entry.detail}</span>
              </span>
            </Link>
          ))}
          {!notifications && (
            <p role="status" className="px-2.5 py-3 text-[14px] text-sa-muted">
              {isError ? 'โหลดการแจ้งเตือนไม่สำเร็จ' : 'กำลังโหลด…'}
            </p>
          )}
          {notifications?.length === 0 && (
            <p className="px-2.5 py-3 text-[14px] text-sa-muted">ไม่มีการแจ้งเตือน</p>
          )}
        </section>
      )}
    </div>
  )
}
