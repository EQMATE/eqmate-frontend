import { getEquipment } from '../../features/equipment/catalog'
import RequestCard from '../../features/borrowing/components/RequestCard'
import { getActivities } from '../../features/borrowing/tracking'
import { currentLoans } from '../../features/returns/return-history'

export default function MyBorrowingsPage() {
  const activities = getActivities()
  const current = currentLoans(activities)
  const waiting = activities.flatMap(activity => activity.requests)
    .filter(request => !request.pickup && request.status !== 'คืนบางส่วน')

  return (
    <section className="member-booking-content member-current-loans">
      <h1 className="member-request-id">การยืมปัจจุบัน</h1>
      {current.map(({ request, loan, overdue, outstanding }) => <RequestCard key={request.id} request={request} loan={loan}
        thumbnail={getEquipment(outstanding[0]?.id)?.image}
        summary={[request.detail, ...outstanding.map(item => `${item.name} × ${item.remaining}`)].filter(Boolean).join(' · ')}
        statusLabel={overdue ? 'เกินกำหนด' : request.status} />)}
      {!current.length && <p className="member-catalog-empty">ยังไม่มีอุปกรณ์ที่กำลังยืม</p>}
      <h2>ติดตามคำขอ</h2>
      {waiting.map(request => <RequestCard key={request.id} request={request} />)}
      {!waiting.length && <p className="member-catalog-empty">ยังไม่มีคำขอ</p>}
    </section>
  )
}
