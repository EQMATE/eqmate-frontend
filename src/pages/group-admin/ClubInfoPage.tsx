import { AtSign, Camera, Link2, Phone, Save } from 'lucide-react'
import { useState } from 'react'

interface ClubInfoForm {
  thaiName: string
  englishName: string
  faculty: string
  description: string
  instagram: string
  line: string
  phone: string
}

const initialInfo: ClubInfoForm = {
  thaiName: 'ชมรมถ่ายภาพ',
  englishName: 'Entaneer Photo Club',
  faculty: 'คณะวิศวกรรมศาสตร์',
  description: 'พื้นที่สำหรับผู้สนใจการถ่ายภาพ ได้เรียนรู้และสร้างสรรค์ผลงานร่วมกัน',
  instagram: '@entaneer.photo',
  line: '@entaneerphoto',
  phone: '081-234-5678',
}

export default function ClubInfoPage() {
  const [info, setInfo] = useState(initialInfo)
  const [saved, setSaved] = useState(false)

  const update = (key: keyof ClubInfoForm, value: string) => {
    setInfo((current) => ({ ...current, [key]: value }))
    setSaved(false)
  }

  return (
    <section className="space-y-4">
      <header>
        <h1 className="text-xl font-bold tracking-tight text-slate-900">ข้อมูลชมรม</h1>
        <p className="mt-1 text-sm text-slate-500">แก้ไขโปรไฟล์และช่องทางติดต่อของชมรม</p>
      </header>

      <div className="space-y-4">
        <div className="rounded-2xl border border-indigo-50 bg-white p-5 shadow-[0_6px_24px_rgba(91,106,240,.09)]">
          <div className="flex flex-col items-center">
            <div className="relative">
              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-[#5B6AF0] to-[#7C6EF7] text-3xl font-bold text-white shadow-[0_8px_24px_rgba(91,106,240,.22)]">
                T
              </div>
              <button
                type="button"
                aria-label="เปลี่ยนรูปชมรม"
                className="absolute bottom-0 right-0 flex h-11 w-11 items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-[#5B6AF0] to-[#7C6EF7] text-white shadow-sm transition active:scale-[0.98]"
              >
                <Camera className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-3 text-sm font-semibold text-slate-700">รูปโปรไฟล์ชมรม</p>
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-indigo-50 bg-white p-5 shadow-[0_6px_24px_rgba(91,106,240,.08)]">
          <label className="block text-sm font-medium text-slate-700">
            ชื่อชมรม (ภาษาไทย)
            <input
              value={info.thaiName}
              onChange={(event) => update('thaiName', event.target.value)}
              className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-200 px-3 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            ชื่อชมรม (ภาษาอังกฤษ)
            <input
              value={info.englishName}
              onChange={(event) => update('englishName', event.target.value)}
              className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-200 px-3 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            คณะ/สังกัด
            <input
              value={info.faculty}
              onChange={(event) => update('faculty', event.target.value)}
              className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-200 px-3 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            คำอธิบายชมรม
            <textarea
              value={info.description}
              onChange={(event) => update('description', event.target.value)}
              rows={4}
              className="mt-1.5 w-full resize-y rounded-xl border border-slate-200 p-3 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            />
          </label>
        </div>

        <div className="space-y-4 rounded-2xl border border-indigo-50 bg-white p-5 shadow-[0_6px_24px_rgba(14,165,233,.08)]">
          <h2 className="font-bold text-slate-900">ช่องทางติดต่อ</h2>
          <label className="flex items-center gap-3 text-sm">
            <AtSign className="h-5 w-5 shrink-0 text-[#4F46E5]" aria-hidden="true" />
            <span className="min-w-0 flex-1">Instagram</span>
            <input
              aria-label="Instagram"
              value={info.instagram}
              onChange={(event) => update('instagram', event.target.value)}
              className="min-h-11 w-40 min-w-0 max-w-[55%] flex-1 rounded-lg border border-slate-200 px-2 text-right"
            />
          </label>
          <label className="flex items-center gap-3 text-sm">
            <Link2 className="h-5 w-5 shrink-0 text-[#4F46E5]" aria-hidden="true" />
            <span className="min-w-0 flex-1">Line / Link</span>
            <input
              aria-label="Line หรือ Link"
              value={info.line}
              onChange={(event) => update('line', event.target.value)}
              className="min-h-11 w-40 min-w-0 max-w-[55%] flex-1 rounded-lg border border-slate-200 px-2 text-right"
            />
          </label>
          <label className="flex items-center gap-3 text-sm">
            <Phone className="h-5 w-5 shrink-0 text-[#4F46E5]" aria-hidden="true" />
            <span className="min-w-0 flex-1">โทรศัพท์</span>
            <input
              aria-label="โทรศัพท์"
              value={info.phone}
              onChange={(event) => update('phone', event.target.value)}
              className="min-h-11 w-40 min-w-0 max-w-[55%] flex-1 rounded-lg border border-slate-200 px-2 text-right"
            />
          </label>
        </div>

        {saved && (
          <p
            role="status"
            className="rounded-xl bg-emerald-50 p-3 text-center text-sm font-semibold text-emerald-700"
          >
            บันทึกข้อมูลชมรมเรียบร้อยแล้ว
          </p>
        )}
        <button
          type="button"
          onClick={() => setSaved(true)}
          className="mt-6 mb-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#5B6AF0] to-[#7C6EF7] py-3.5 font-semibold text-white shadow-[0_8px_24px_rgba(91,106,240,.22)] transition hover:-translate-y-0.5 active:scale-[0.99]"
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          บันทึกข้อมูลชมรม
        </button>
      </div>
    </section>
  )
}
