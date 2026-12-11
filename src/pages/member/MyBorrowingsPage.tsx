import RequestCard from '../../features/borrowing/components/RequestCard'
import { approvedQuantity, getActivities } from '../../features/borrowing/tracking'
import { returnHistory } from '../../features/returns/return-history'

export default function MyBorrowingsPage() {
  const current = getActivities().flatMap(({ title, requests }) => requests.flatMap((request) => {
    const first = request.items[0]
    const overdueExample = request.id === 'TX-PH-003' && request.status === 'อนุมัติบางส่วน' && !request.reduction
    if (!first || (!overdueExample && request.status !== 'คืนบางส่วน' && request.status !== 'กำลังยืม')) return []
    const due = `${request.returnDay ?? first.day} พ.ย. 2569 · ${first.end} น.`
    const record = returnHistory.find(({ requestId }) => requestId === request.id)
    const to = `/member/borrowings/${request.id}/return${overdueExample ? '?state=overdue' : request.pickup ? '?state=current' : ''}`
    return [{
      request: overdueExample ? { ...request, status: 'เกินกำหนด' as const, detail: `ค้างคืน ${approvedQuantity(request)} ชิ้น` } : request,
      loan: { title, due: overdueExample ? record?.due ?? due : due, to },
    }]
  })).sort((a, b) => Number(b.request.status === 'เกินกำหนด') - Number(a.request.status === 'เกินกำหนด'))

  return (
    <section className="member-booking-content member-current-loans">
      <h1 className="member-request-id">การยืมปัจจุบัน</h1>
      {current.map(({ request, loan }) => <RequestCard key={request.id} request={request} loan={loan} />)}
      {!current.length && <p className="member-catalog-empty">ยังไม่มีอุปกรณ์ที่กำลังยืม</p>}
    </section>
  )
}
