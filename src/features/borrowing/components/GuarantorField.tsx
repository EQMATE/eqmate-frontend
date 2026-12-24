import { validGuarantor } from '../guest-policy'

export default function GuarantorField({
  value,
  onChange,
}: {
  value: string
  onChange: (value: string) => void
}) {
  return (
    <>
      <label>
        อีเมล CMU ของผู้รับรอง
        <input
          type="email"
          required
          placeholder="name@cmu.ac.th"
          value={value}
          aria-describedby="guarantor-hint"
          onChange={(event) => onChange(event.target.value)}
        />
      </label>
      <small id="guarantor-hint" role="status">
        {validGuarantor(value)
          ? 'เจ้าหน้าที่ชมรมจะเห็นอีเมลนี้ในคำขอ'
          : 'การยืมข้ามชมรมรายการนี้ต้องระบุผู้รับรองด้วยอีเมล @cmu.ac.th'}
      </small>
    </>
  )
}
