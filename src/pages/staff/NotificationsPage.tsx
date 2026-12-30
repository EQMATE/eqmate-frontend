import { useQuery } from '@tanstack/react-query'
import OperationsInbox from '../../features/notifications/OperationsInbox'
import { getStaffNotices, staffNoticesKey } from '../../features/notifications/operations'

export default function NotificationsPage() {
  const inbox = useQuery({
    queryKey: staffNoticesKey(),
    queryFn: () => getStaffNotices(),
  })

  return (
    <div className="page-box pb-6">
      {inbox.isPending ? (
        <p role="status">กำลังโหลดการแจ้งเตือน…</p>
      ) : inbox.isError ? (
        <button type="button" onClick={() => inbox.refetch()}>
          โหลดการแจ้งเตือนอีกครั้ง
        </button>
      ) : (
        <OperationsInbox role="staff" notices={inbox.data} />
      )}
    </div>
  )
}
