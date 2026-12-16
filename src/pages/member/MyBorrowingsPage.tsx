import RequestCard from '../../features/borrowing/components/RequestCard'
import { getActivities, isOverdue } from '../../features/borrowing/tracking'

export default function MyBorrowingsPage() {
  const requests = getActivities().flatMap(({ title, requests }) => requests.map(request => ({ request, title })))
  const current = requests.flatMap(({ title, request }) => {
    const first = request.items[0]
    if (!first || request.status === 'คืนแล้ว' || (!request.pickup && request.status !== 'คืนบางส่วน')) return []
    const due = `${request.returnDay ?? first.day} พ.ย. 2569 · ${first.end} น.`
    const to = `/member/borrowings/${request.id}/return`
    return [{ request, overdue: request.status !== 'รอตรวจสอบปัญหา' && isOverdue(request), loan: { title, due, to } }]
  }).sort((a, b) => Number(b.overdue) - Number(a.overdue))
  const waiting = requests.filter(({ request }) => !request.pickup && request.status !== 'คืนบางส่วน')

  return (
    <section className="member-booking-content member-current-loans">
      <h1 className="member-request-id">การยืมปัจจุบัน</h1>
      {current.map(({ request, loan, overdue }) => <RequestCard key={request.id} request={request} loan={loan}
        statusLabel={overdue ? 'เกินกำหนด' : request.status} />)}
      {!current.length && <p className="member-catalog-empty">ยังไม่มีอุปกรณ์ที่กำลังยืม</p>}
      <h2>ติดตามคำขอ</h2>
      {waiting.map(({ request }) => <RequestCard key={request.id} request={request} />)}
      {!waiting.length && <p className="member-catalog-empty">ยังไม่มีคำขอ</p>}
    </section>
  )
}
