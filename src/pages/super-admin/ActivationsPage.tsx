import { useState } from 'react'
import { activationRequests, approveActivation } from '../../features/clubs/club-directory'

export default function ActivationsPage() {
  const [entries, setEntries] = useState(activationRequests)
  const [error, setError] = useState('')
  return (
    <>
      <h1>คำขอเปิดใช้งานชมรม</h1>
      {error && <p role="alert">{error}</p>}
      {!entries.length && <article>ไม่มีคำขอเปิดใช้งานชมรม</article>}
      {entries.map((entry) => (
        <article key={entry.key}>
          <h2>{entry.name}</h2>
          <p>{entry.description}</p>
          <p>ผู้ขอ · สมชาย ใจดี</p>
          {entry.approved ? (
            <strong>อนุมัติแล้ว · ให้สิทธิ์ Group Admin แล้ว</strong>
          ) : (
            <button
              onClick={() => {
                try {
                  approveActivation(entry.key)
                  setEntries(activationRequests())
                  setError('')
                } catch {
                  setError('บันทึกผลไม่ได้ กรุณาลองอีกครั้ง')
                }
              }}
            >
              อนุมัติเปิดชมรม
            </button>
          )}
        </article>
      ))}
    </>
  )
}
