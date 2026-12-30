import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import {
  getStaffNotices,
  operationReadIds,
  staffNoticesKey,
} from '../../features/notifications/operations'
import Avatar from '../ui/Avatar'
import Icon from '../ui/Icon'

export type StaffHeaderUser = {
  name: string
  role: string
  club: string
}

type StaffHeaderProps = {
  subtitle: string
  user?: StaffHeaderUser
}

export default function StaffHeader({ subtitle, user }: StaffHeaderProps) {
  const { data } = useQuery({ queryKey: staffNoticesKey(), queryFn: () => getStaffNotices() })
  const read = operationReadIds('staff')
  const hasUnreadNotifications = data?.some(({ id }) => !read.has(id))
  return (
    <header className="page-box relative pt-[calc(env(safe-area-inset-top)+23px)] pb-[34px]">
      <div className="flex h-6 items-center justify-center gap-1.5 text-caption font-medium text-text-secondary">
        <span className="flex h-6 min-w-[62px] items-center justify-center rounded-sm bg-surface-glass px-2.5 inset-shadow-pill backdrop-blur-pill">
          {user?.role ?? <span className="h-3 w-8 animate-pulse rounded-full bg-white/60" />}
        </span>
        <span aria-hidden="true" className="font-bold">
          ·
        </span>
        <span className="pl-0.5">
          {user?.club ?? (
            <span className="inline-block h-3 w-16 animate-pulse rounded-full bg-white/60" />
          )}
        </span>
      </div>

      <Link
        to="/staff/notifications"
        aria-label={hasUnreadNotifications ? 'การแจ้งเตือน (มีรายการใหม่)' : 'การแจ้งเตือน'}
        className="absolute top-[calc(env(safe-area-inset-top)+31px)] right-[26px] flex size-11 items-center justify-center rounded-full bg-surface-bell shadow-bell focus-visible:outline-2 focus-visible:outline-brand-primary"
      >
        <Icon name="bell" className="size-5 text-brand-primary" />
        {hasUnreadNotifications && (
          <span className="absolute top-2 right-1.5 size-2.5 rounded-full bg-notify-dot" />
        )}
      </Link>

      <div className="mt-1.5 flex items-start gap-[15px] pl-[9px]">
        {user ? (
          <Avatar name={user.name} size="lg" />
        ) : (
          <span className="size-[63px] shrink-0 animate-pulse rounded-full bg-white/60" />
        )}
        <div className="mt-[9px] flex min-w-0 flex-col gap-1">
          <p className="text-caption leading-[15px] text-text-secondary">สวัสดี</p>
          <p className="truncate text-title-user leading-6 text-text-primary">
            {user?.name ?? (
              <span className="inline-block h-5 w-40 animate-pulse rounded-full bg-white/60" />
            )}
          </p>
          <p className="text-caption leading-[15px] font-normal text-text-secondary">{subtitle}</p>
        </div>
      </div>
    </header>
  )
}
