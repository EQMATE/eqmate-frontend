import { Link } from 'react-router-dom'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { currentClub } from '../../features/auth/session'
import { staffDecision } from '../../features/borrowing/staff-decision'
import { getActivities } from '../../features/borrowing/tracking'
import type { TrackedRequest } from '../../features/borrowing/tracking'
import { readPickupPhoto } from '../../features/borrowing/pickup'
import { getEquipment, photographyClub } from '../../features/equipment/catalog'

function clubRequests() {
  return getActivities().flatMap(activity => activity.requests
    .filter(request => request.club === currentClub())
    .map(request => ({ request, title: activity.title, reason: request.purpose ?? activity.reason })))
}

export default function SharedQueuePage() {
  const [requests, setRequests] = useState(clubRequests)
  const [query, setQuery] = useState('')
  const shown = requests.filter(({ request, title }) =>
    [request.id, request.status, title].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
  return <>
    <h1>คิวการยืมและคืน</h1>
    {currentClub() === photographyClub && <Link to="/staff/dashboard">เปิดแดชบอร์ดและคลังอุปกรณ์ · ข้อมูลทดสอบของ Staff</Link>}
    <label>ค้นหาคำขอ<input type="search" value={query} placeholder="เลขคำขอ กิจกรรม หรือสถานะ" onChange={event => setQuery(event.target.value)} /></label>
    {!shown.length && <article>ไม่พบคำขอในชมรมนี้</article>}
    {shown.map(({ request, title, reason }) => <article key={request.id}>
      <h2>{request.id} · {request.status}</h2>
      <p>{title} · สมชาย ใจดี</p>
      {reason && <p>{reason}</p>}
      {request.guarantor && <p>ผู้รับรอง · {request.guarantor}</p>}
      {request.detail && <p>{request.detail}</p>}
      {request.inspection && <p>ผลตรวจ · {request.inspection}</p>}
      <RequestForm key={request.revision} request={request} refresh={() => setRequests(clubRequests())} />
    </article>)}
  </>
}

function RequestForm({ request, refresh }: { request: TrackedRequest; refresh: () => void }) {
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const pending = request.status === 'รออนุมัติ' || request.status === 'รอพิจารณาการแก้ไข'
  const handover = request.status === 'รอรับอุปกรณ์' || request.status === 'อนุมัติบางส่วน'
  const remaining = (id: string) => (request.pickup?.quantities[id] ?? 0) - (request.returned?.[id] ?? 0)
  const returning = request.items.some(item => remaining(item.equipmentId) > 0)
  const photos = request.pickup?.photos ?? request.evidence?.photos ?? []

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget, (event.nativeEvent as SubmitEvent).submitter)
    const quantities = Object.fromEntries(request.items.map(({ equipmentId }) => [equipmentId, Number(data.get(equipmentId))]))
    const note = String(data.get('note') ?? '').trim()
    setSaving(true)
    try {
      if (request.club !== currentClub()) throw Error('กรุณาเลือกชมรมของคำขอ')
      if (pending && data.get('action') === 'reject') {
        if (!note) throw Error('กรุณาระบุเหตุผลที่ปฏิเสธ')
        staffDecision(request, { kind: 'reject', reason: note })
      } else if (pending) {
        if (!note) throw Error('กรุณาระบุสถานที่นัดรับ')
        staffDecision(request, { kind: 'approve', quantities, location: note })
      } else if (handover) {
        const file = data.get('photo')
        if (file instanceof File && file.size > 2_000_000) throw Error('ขนาดรูปต้องไม่เกิน 2 MB')
        const evidence = file instanceof File && file.size ? [await readPickupPhoto(file)] : []
        staffDecision(request, { kind: 'handover', photos: evidence })
      } else if (returning) {
        if (!note) throw Error('กรุณาระบุผลตรวจ')
        staffDecision(request, { kind: 'return', quantities, inspection: note, issue: data.has('issue') })
      }
      refresh()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'บันทึกไม่ได้ กรุณาลองอีกครั้ง')
    } finally {
      setSaving(false)
    }
  }

  return <form onSubmit={submit}>
    {request.items.map(item => {
      const id = item.equipmentId
      const period = request.proposedPeriod ?? item
      const max = pending ? item.quantity : remaining(id)
      return <section key={id}>
        <strong>{getEquipment(id)?.name} · {id}</strong>
        <p>{period.day}–{request.proposedPeriod?.returnDay ?? request.returnDay ?? item.day} พ.ย. 2569 · {period.start}–{period.end}</p>
        <p>ขอ {item.quantity} {request.approved && `· อนุมัติ ${request.approved[id] ?? 0}`}
          {request.pickup && ` · คืนแล้ว ${request.returned?.[id] ?? 0} · ค้าง ${remaining(id)}`}</p>
        {(pending || returning) && <label>{pending ? 'จำนวนอนุมัติ' : 'รับคืนครั้งนี้'}
          <input type="number" name={id} min="0" max={max} defaultValue={max} required />
        </label>}
      </section>
    })}
    {photos.map(photo => <a key={photo} href={photo} download={request.id}><img src={photo} alt="หลักฐานการส่งมอบ" /></a>)}
    {pending && <>
      <label>สถานที่นัดรับ หรือเหตุผลที่ปฏิเสธ<input required name="note" /></label>
      <div><button disabled={saving}>อนุมัติ</button><button disabled={saving} name="action" value="reject">ปฏิเสธ</button></div>
    </>}
    {handover && <>
      <p>{request.pickupInstructions}</p>
      <label>หลักฐานส่งมอบ (ไม่เกิน 2 MB)<input type="file" required={!photos.length} name="photo" accept="image/jpeg,image/png,image/webp" /></label>
      <button disabled={saving}>ยืนยันส่งมอบ</button>
    </>}
    {returning && <>
      <label>ผลตรวจสภาพ<input required name="note" /></label>
      <label><span><input type="checkbox" name="issue" /> พบปัญหา ต้องตรวจสอบเพิ่มเติม</span></label>
      <button disabled={saving}>บันทึกรับคืน</button>
    </>}
    {error && <p role="alert">{error}</p>}
  </form>
}
