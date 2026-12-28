import { clubs } from '../../features/clubs/club-directory'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import MemberFlowHeading from '../../components/common/MemberFlowHeading'

export default function ClubActivationPage() {
  const [step, setStep] = useState(1)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [logo, setLogo] = useState<File | null>(null)
  const [access, setAccess] = useState('members')
  const [approval, setApproval] = useState(true)
  const [quantity, setQuantity] = useState('1')
  const [days, setDays] = useState('1')
  const [error, setError] = useState('')

  function sendRequest() {
    try {
      if (
        clubs.some((club) => club.name === name.trim()) ||
        sessionStorage.getItem(`eqmate-club-activation:${name.trim()}`)
      ) {
        setError('มีชมรมหรือคำขอชื่อนี้แล้ว กรุณาเปลี่ยนชื่อ')
        return
      }
      sessionStorage.setItem(
        `eqmate-club-activation:${name.trim()}`,
        JSON.stringify({
          name: name.trim(),
          description: description.trim(),
          logoName: logo?.name,
          access,
          approval,
          quantity: Number(quantity),
          days: Number(days),
          status: 'pending',
        }),
      )
      setStep(3)
    } catch {
      setError('บันทึกคำขอไม่ได้ กรุณาลองอีกครั้ง')
    }
  }

  return (
    <>
      <MemberFlowHeading title="ขอเปิดใช้งานชมรม" backTo="/member/clubs" backLabel="กลับไปรายชื่อชมรม" />
      <form
        className="member-booking-content member-booking-form"
        onSubmit={(event) => {
          event.preventDefault()
          if (step === 1 && name.trim() && description.trim()) setStep(2)
          if (step === 2) sendRequest()
        }}
      >
        {step === 1 && (
          <section className="member-booking-panel">
            <small>1 · Basic Info</small>
            <h2>สร้างคลับใหม่ของคุณ</h2>
            <p>กรอกข้อมูลพื้นฐานเพื่อให้สมาชิกและผู้ยืมอุปกรณ์รู้จักชมรมของคุณ</p>
            <label>
              โลโก้ของคลับ
              <input
                type="file"
                accept="image/*"
                onChange={(event) => setLogo(event.target.files?.[0] ?? null)}
              />
            </label>
            <label>
              ชื่อคลับ / องค์กร
              <input
                required
                placeholder="เช่น ชมรมถ่ายภาพมหาวิทยาลัย"
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </label>
            <label>
              คำอธิบายคลับ
              <textarea
                required
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
            </label>
            <div className="member-flow-actions">
              <button className="member-flow-primary">ขั้นตอนถัดไป: ตั้งค่าข้อกำหนด</button>
            </div>
          </section>
        )}
        {step === 2 && (
          <section className="member-booking-panel">
            <small>2 · Policies</small>
            <h2>ตั้งค่าข้อกำหนดการยืม</h2>
            <fieldset>
              <legend>ใครสามารถยืมอุปกรณ์ได้บ้าง?</legend>
              <label className="member-booking-terms">
                <input
                  type="radio"
                  name="access"
                  checked={access === 'members'}
                  onChange={() => setAccess('members')}
                />{' '}
                เฉพาะสมาชิกชมรม
              </label>
              <label className="member-booking-terms">
                <input
                  type="radio"
                  name="access"
                  checked={access === 'faculty'}
                  onChange={() => setAccess('faculty')}
                />{' '}
                นักศึกษาทุกคนในคณะ
              </label>
              <label className="member-booking-terms">
                <input
                  type="checkbox"
                  checked={approval}
                  onChange={(event) => setApproval(event.target.checked)}
                />{' '}
                ต้องมีการอนุมัติทุกครั้ง
              </label>
            </fieldset>
            <h3>กำหนดโควตาและระยะเวลา</h3>
            <label>
              จำนวนชิ้นสูงสุดต่อคน
              <input
                type="number"
                min="1"
                required
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
              />
            </label>
            <label>
              ระยะเวลายืมสูงสุด (วัน)
              <input
                type="number"
                min="1"
                required
                value={days}
                onChange={(event) => setDays(event.target.value)}
              />
            </label>
            <div className="member-flow-actions">
              <button type="button" onClick={() => setStep(1)}>
                ย้อนกลับ
              </button>
              <button className="member-flow-primary">เสร็จสิ้น</button>
            </div>
          </section>
        )}
        {step === 3 && (
          <section className="member-booking-panel">
            <h2>คำขอกำลังรอการอนุมัติ</h2>
            <p>{name}</p>
            <div className="member-flow-actions">
              <Link to="/member/clubs">กลับไปรายชื่อชมรม</Link>
            </div>
          </section>
        )}
        {error && <p role="alert">{error}</p>}
      </form>
    </>
  )
}
