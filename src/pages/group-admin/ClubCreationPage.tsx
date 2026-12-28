import { useState } from 'react'
import { Check, CircleCheck, CircleX, Clock3, School, Upload } from 'lucide-react'
import type { BorrowPolicy, ClubRequest } from '../../types/groupAdmin'
import Stepper from '../../features/group-admin/components/Stepper'
import Counter from '../../features/group-admin/components/Counter'
import Toggle from '../../features/group-admin/components/Toggle'

type CreationStep = 'start' | 'form' | 'policy' | 'review' | 'tracking' | 'result'

const initialPolicy: BorrowPolicy = {
  academicYear: '2569',
  term: 'เทอม 1',
  memberAllowed: true,
  staffAllowed: true,
  externalAllowed: false,
  maxItems: 3,
  maxHours: 48,
  borrowConditions: 'ยืมได้เฉพาะอุปกรณ์ที่มีในคลัง ชำรุดต้องแจ้งภายใน 24 ชั่วโมง',
  reminderHours: 24,
  penaltyLevel: 'ปกติ',
}

export default function ClubCreationPage() {
  const [step, setStep] = useState<CreationStep>('start')
  const [policy, setPolicy] = useState<BorrowPolicy>(initialPolicy)
  const [clubName, setClubName] = useState('ชมรมหุ่นยนต์มหาวิทยาลัย')
  const [clubType, setClubType] = useState('เทคโนโลยี')
  const [description, setDescription] = useState('จัดโครงงานและกิจกรรมด้านหุ่นยนต์สำหรับนักศึกษา')
  const [requestStatus, setRequestStatus] = useState<'reviewing' | 'approved' | 'rejected'>(
    'reviewing',
  )

  const request: ClubRequest = {
    id: 'CR-69001',
    status: requestStatus,
    applicantName: 'กนกวรรณ ใจดี',
    applicantEmail: 'kanokwan@eqmate.ac.th',
    applicantPhone: '081-234-5678',
    clubName,
    clubType: clubType as ClubRequest['clubType'],
    description,
    documents: ['แผนงานชมรม.pdf', 'รายชื่อผู้จัดตั้ง.png'],
    policy,
    createdAt: '15 ธ.ค. 2569',
  }

  if (step === 'start') {
    return (
      <section className="space-y-5">
        <div className="rounded-3xl bg-white p-6 text-center shadow-sm">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-indigo-50 text-[#4F46E5]">
            <School className="h-10 w-10" strokeWidth={1.75} aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-2xl font-bold">สร้างชมรมของคุณ</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            ส่งคำขอเพื่อให้ทีมผู้ดูแลตรวจสอบและอนุมัติการเปิดชมรม
          </p>
        </div>
        <div className="rounded-3xl bg-white p-5">
          <h2 className="font-bold">เงื่อนไขก่อนยื่นคำขอ</h2>
          <ul className="mt-3 space-y-3 text-sm text-slate-600">
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-emerald-600" strokeWidth={1.75} aria-hidden="true" />
              มีสมาชิกผู้จัดตั้งอย่างน้อย 10 คน
            </li>
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-emerald-600" strokeWidth={1.75} aria-hidden="true" />
              มีแผนการดำเนินงานและเอกสารประกอบ
            </li>
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-emerald-600" strokeWidth={1.75} aria-hidden="true" />
              มีผู้รับผิดชอบฐานะหัวหน้าชมรมที่ชัดเจน
            </li>
          </ul>
        </div>
        <button
          type="button"
          onClick={() => setStep('form')}
          className="w-full rounded-2xl bg-[#4F46E5] py-4 font-bold text-white"
        >
          เริ่มกรอกคำขอสร้างชมรม
        </button>
      </section>
    )
  }

  if (step === 'form') {
    return (
      <section className="space-y-4">
        <Stepper steps={['ข้อมูลชมรม', 'นโยบาย', 'ตรวจสอบ', 'ติดตาม']} current={0} />
        <h1 className="text-xl font-bold">ข้อมูลคำขอสร้างชมรม</h1>
        <div className="rounded-3xl bg-white p-5">
          <h2 className="mb-4 font-bold">ข้อมูลผู้ยื่นคำขอ</h2>
          <div className="grid gap-3 text-sm sm:grid-cols-2">
            <label className="sm:col-span-2">
              ชื่อ-นามสกุล
              <input
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3"
                defaultValue="กนกวรรณ ใจดี"
              />
            </label>
            <label>
              อีเมล
              <input
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3"
                defaultValue="kanokwan@eqmate.ac.th"
              />
            </label>
            <label>
              เบอร์โทรศัพท์
              <input
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3"
                defaultValue="081-234-5678"
              />
            </label>
          </div>
        </div>
        <div className="rounded-3xl bg-white p-5">
          <h2 className="mb-4 font-bold">รายละเอียดชมรม</h2>
          <div className="space-y-3">
            <label className="block text-sm">
              ชื่อชมรม
              <input
                value={clubName}
                onChange={(event) => setClubName(event.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3"
              />
            </label>
            <label className="block text-sm">
              ประเภท
              <select
                value={clubType}
                onChange={(event) => setClubType(event.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3"
              >
                <option>เทคโนโลยี</option>
                <option>วิชาการ</option>
                <option>กีฬา</option>
                <option>ศิลปะ</option>
              </select>
            </label>
            <label className="block text-sm">
              คำอธิบาย
              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                className="mt-1 min-h-24 w-full rounded-xl border border-slate-200 px-3 py-3"
              />
            </label>
          </div>
        </div>
        <label className="block cursor-pointer rounded-3xl border-2 border-dashed border-indigo-200 bg-white p-6 text-center">
          <input type="file" accept=".pdf,image/*" multiple className="hidden" />
          <Upload
            className="mx-auto h-6 w-6 text-[#4F46E5]"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <span className="mt-2 block font-semibold">อัปโหลดเอกสารประกอบ</span>
          <span className="text-xs text-slate-500">PDF หรือรูปภาพ</span>
        </label>
        <button
          type="button"
          onClick={() => setStep('policy')}
          className="w-full rounded-2xl bg-[#4F46E5] py-4 font-bold text-white"
        >
          ต่อไป: ตั้งค่านโยบาย
        </button>
      </section>
    )
  }

  if (step === 'policy') {
    return (
      <section className="space-y-4">
        <Stepper steps={['ข้อมูลชมรม', 'นโยบาย', 'ตรวจสอบ', 'ติดตาม']} current={1} />
        <h1 className="text-xl font-bold">นโยบายเริ่มต้น</h1>
        <div className="space-y-3 rounded-3xl bg-white p-5">
          {[
            ['memberAllowed', 'สมาชิกทั่วไป'],
            ['staffAllowed', 'Staff'],
            ['externalAllowed', 'ผู้ยืมภายนอก'],
          ].map(([key, label]) => (
            <div
              key={key}
              className="flex items-center justify-between border-b border-slate-100 py-3 last:border-0"
            >
              <span className="font-medium">{label}</span>
              <Toggle
                checked={policy[key as keyof BorrowPolicy] as boolean}
                onChange={(checked) => setPolicy((current) => ({ ...current, [key]: checked }))}
                label={label}
              />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Counter
            label="จำนวนยืมสูงสุด"
            value={policy.maxItems}
            suffix="ชิ้น"
            min={1}
            max={20}
            onChange={(maxItems) => setPolicy((current) => ({ ...current, maxItems }))}
          />
          <Counter
            label="ระยะเวลาสูงสุด"
            value={policy.maxHours}
            suffix="ชั่วโมง"
            min={1}
            max={168}
            onChange={(maxHours) => setPolicy((current) => ({ ...current, maxHours }))}
          />
        </div>
        <label className="block rounded-3xl bg-white p-5 text-sm font-medium">
          เงื่อนไขการกู้ยืม
          <textarea
            value={policy.borrowConditions}
            onChange={(event) =>
              setPolicy((current) => ({ ...current, borrowConditions: event.target.value }))
            }
            className="mt-2 min-h-24 w-full rounded-xl border border-slate-200 px-3 py-3"
          />
        </label>
        <button
          type="button"
          onClick={() => setStep('review')}
          className="w-full rounded-2xl bg-[#4F46E5] py-4 font-bold text-white"
        >
          ตรวจสอบคำขอ
        </button>
      </section>
    )
  }

  if (step === 'review') {
    return (
      <section className="space-y-4">
        <Stepper steps={['ข้อมูลชมรม', 'นโยบาย', 'ตรวจสอบ', 'ติดตาม']} current={2} />
        <h1 className="text-xl font-bold">ตรวจสอบก่อนส่งคำขอ</h1>
        <div className="rounded-3xl bg-white p-5">
          <p className="text-xs text-slate-500">รหัสคำขอ {request.id}</p>
          <h2 className="mt-1 text-xl font-bold">{request.clubName}</h2>
          <p className="mt-2 text-sm text-slate-600">{request.description}</p>
          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl bg-slate-50 p-3">
              <dt className="text-slate-500">ประเภท</dt>
              <dd className="font-semibold">{request.clubType}</dd>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <dt className="text-slate-500">ผู้ยื่น</dt>
              <dd className="font-semibold">{request.applicantName}</dd>
            </div>
          </dl>
        </div>
        <div className="rounded-3xl bg-white p-5 text-sm">
          <h2 className="font-bold">เอกสารและนโยบาย</h2>
          <p className="mt-2 text-slate-600">{request.documents.join(', ')}</p>
          <p className="mt-2">
            ยืมสูงสุด {policy.maxItems} ชิ้น / {policy.maxHours} ชั่วโมง
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setRequestStatus('reviewing')
            setStep('tracking')
          }}
          className="w-full rounded-2xl bg-[#4F46E5] py-4 font-bold text-white"
        >
          ยืนยันและส่งคำขอ
        </button>
      </section>
    )
  }

  if (step === 'tracking') {
    return (
      <section className="space-y-5">
        <h1 className="text-xl font-bold">ติดตามคำขอ</h1>
        <Stepper steps={['ส่งคำขอ', 'กำลังพิจารณา', 'อนุมัติ']} current={1} />
        <div className="rounded-3xl bg-white p-6 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-50 text-amber-700">
            <Clock3 className="h-8 w-8" strokeWidth={1.75} aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-bold">กำลังพิจารณาคำขอ</h2>
          <p className="mt-2 text-sm text-slate-500">คำขอ {request.id}</p>
          <button
            type="button"
            onClick={() => setStep('result')}
            className="mt-5 rounded-xl border border-indigo-200 px-4 py-3 text-sm font-semibold text-[#4F46E5]"
          >
            จำลองผลการพิจารณา
          </button>
        </div>
      </section>
    )
  }

  return (
    <section className="space-y-5">
      <h1 className="text-xl font-bold">ผลการพิจารณา</h1>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setRequestStatus('approved')}
          className="flex-1 rounded-xl bg-emerald-50 py-3 text-sm font-semibold text-emerald-700"
        >
          อนุมัติ
        </button>
        <button
          type="button"
          onClick={() => setRequestStatus('rejected')}
          className="flex-1 rounded-xl bg-red-50 py-3 text-sm font-semibold text-red-700"
        >
          ไม่ผ่าน
        </button>
      </div>
      <div className="rounded-3xl bg-white p-6 text-center">
        <div
          className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full text-3xl ${requestStatus === 'approved' ? 'bg-emerald-50' : 'bg-red-50'}`}
        >
          {requestStatus === 'approved' ? (
            <CircleCheck
              className="h-8 w-8 text-emerald-700"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          ) : (
            <CircleX className="h-8 w-8 text-red-700" strokeWidth={1.75} aria-hidden="true" />
          )}
        </div>
        <h2 className="mt-4 text-xl font-bold">
          {requestStatus === 'approved' ? 'คำขอได้รับการอนุมัติ' : 'คำขอไม่ผ่านการพิจารณา'}
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          {requestStatus === 'approved' ? 'เปิดใช้งานระบบบริหารชมรมแล้ว' : 'กรุณาตรวจเอกสารและยื่นคำขอใหม่'}
        </p>
        {requestStatus === 'approved' && (
          <button
            type="button"
            onClick={() => window.location.assign('/group-admin/dashboard')}
            className="mt-5 w-full rounded-2xl bg-[#4F46E5] py-4 font-bold text-white"
          >
            เข้าสู่หน้าบริหารชมรม
          </button>
        )}
      </div>
    </section>
  )
}
