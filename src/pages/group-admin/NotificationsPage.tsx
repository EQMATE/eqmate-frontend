import OperationsInbox from '../../features/notifications/OperationsInbox'
import { getGroupAdminNotices } from '../../features/notifications/operations'

export default function NotificationsPage() {
  return <OperationsInbox role="group-admin" notices={getGroupAdminNotices()} />
}
