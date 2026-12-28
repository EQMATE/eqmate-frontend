import { useRef, useState, type ChangeEvent } from 'react'
import { FileText, Image, Upload, X } from 'lucide-react'
import type { ClubType } from '../../../types/groupAdmin'
import type { UploadedDocument } from '../../../types/clubRequest'
import { ClubRequestPageFrame } from '../../../features/group-admin/components/ClubRequestFlowContext'
import { useClubRequestFlow } from '../../../features/group-admin/components/clubRequestFlow'

const categories: ClubType[] = ['ได้ตึก', 'กีฬา', 'บำเพ็ญประโยชน์']

function formatFileSize(size: number) {
  return size >= 1_000_000
    ? `${(size / 1_000_000).toFixed(1)} MB`
    : `${Math.max(1, Math.round(size / 1000))} KB`
}

export default function SubmitClubRequestPage() {
  const { form, setForm, next } = useClubRequestFlow()
  const [fileError, setFileError] = useState('')
  const fileInput = useRef<HTMLInputElement>(null)

  const onFilesSelected = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? [])
    const accepted = files.filter(
      (file) => file.type === 'application/pdf' || file.type.startsWith('image/'),
    )
    const valid = accepted.filter((file) => file.size <= 10_000_000)
    if (accepted.length !== files.length) setFileError('รองรับเฉพาะไฟล์ PDF หรือรูปภาพ')
    else if (valid.length !== accepted.length) setFileError('ไฟล์ต้องมีขนาดไม่เกิน 10 MB')
    else setFileError('')
    const validDocuments: UploadedDocument[] = valid.map((file) => ({
      id: `${file.name}-${file.lastModified}`,
      name: file.name,
      mimeType: file.type,
      size: file.size,
      verified: true,
    }))
    if (validDocuments.length)
      setForm((current) => ({ ...current, documents: [...current.documents, ...validDocuments] }))
    event.target.value = ''
  }

  const removeDocument = (id: string) => {
    setForm((current) => ({
      ...current,
      documents: current.documents.filter((document) => document.id !== id),
    }))
  }

  return (
    <ClubRequestPageFrame
      title="ส่งคำขอสร้างชมรม"
      subtitle="ขั้นตอนที่ 1: ข้อมูลชมรมและผู้ขอจัดตั้ง"
      step={1}
      footer={
        <button
          type="button"
          onClick={() => next('policy')}
          disabled={
            !form.clubNameThai.trim() || !form.clubNameEnglish.trim() || !form.description.trim()
          }
          className="min-h-12 w-full rounded-2xl bg-gradient-to-r from-[#5B6AF0] to-[#7C6EF7] py-3.5 font-semibold text-white shadow-[0_8px_24px_rgba(91,106,240,.2)] transition hover:-translate-y-0.5 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
        >
          ถัดไป
        </button>
      }
    >
      <div className="space-y-4">
        <section className="rounded-2xl border border-indigo-50 bg-white p-4 shadow-[0_6px_24px_rgba(91,106,240,.08)]">
          <h2 className="mb-3 text-sm font-bold text-slate-900">ข้อมูลผู้ขอจัดตั้ง</h2>
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-rose-100 to-orange-100 font-bold text-rose-700">
              กน
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold">{form.applicantName}</p>
              <p className="mt-0.5 text-xs tabular-nums text-slate-500">{form.studentId}</p>
              <p className="mt-0.5 text-xs text-slate-500">ชั้นปีที่ 3 · 081-234-5678</p>
            </div>
            <span className="shrink-0 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
              คำขอสร้างชมรม
            </span>
          </div>
        </section>

        <section className="rounded-2xl border border-indigo-50 bg-white p-4 shadow-[0_6px_24px_rgba(91,106,240,.08)]">
          <h2 className="mb-4 text-sm font-bold text-slate-900">รายละเอียดชมรม</h2>
          <div className="space-y-4">
            <label className="block text-sm font-medium">
              ชื่อชมรม (ภาษาไทย)<span className="text-red-500"> *</span>
              <input
                value={form.clubNameThai}
                onChange={(event) =>
                  setForm((current) => ({ ...current, clubNameThai: event.target.value }))
                }
                placeholder="เช่น ชมรมอาสาพัฒนาชุมชน"
                className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              />
            </label>
            <label className="block text-sm font-medium">
              ชื่อชมรม (ภาษาอังกฤษ)<span className="text-red-500"> *</span>
              <input
                value={form.clubNameEnglish}
                onChange={(event) =>
                  setForm((current) => ({ ...current, clubNameEnglish: event.target.value }))
                }
                placeholder="กรอกชื่อชมรมเป็นภาษาอังกฤษ"
                className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              />
            </label>
            <label className="block text-sm font-medium">
              วัตถุประสงค์การจัดตั้งชมรม<span className="text-red-500"> *</span>
              <textarea
                value={form.description}
                onChange={(event) =>
                  setForm((current) => ({ ...current, description: event.target.value }))
                }
                rows={4}
                placeholder="อธิบายกิจกรรมและเป้าหมายของชมรม"
                className="mt-1.5 w-full resize-y rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              />
            </label>
          </div>
          <fieldset className="mt-4">
            <legend className="mb-2 text-sm font-medium">ประเภทชมรม</legend>
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  aria-pressed={form.category === category}
                  onClick={() => setForm((current) => ({ ...current, category }))}
                  className={`min-h-11 rounded-full border px-3 text-sm transition active:scale-[0.98] ${form.category === category ? 'border-[#5B6AF0] bg-indigo-50 font-semibold text-[#5B6AF0]' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}`}
                >
                  {category}
                </button>
              ))}
            </div>
          </fieldset>
        </section>

        <section className="rounded-2xl border border-indigo-50 bg-white p-4 shadow-[0_6px_24px_rgba(14,165,233,.08)]">
          <div className="mb-3">
            <h2 className="text-sm font-bold">แนบหนังสือคำสั่งแต่งตั้ง</h2>
          </div>
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            className="flex min-h-28 w-full flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 px-3 text-center transition hover:border-indigo-300 hover:bg-indigo-50/40 active:scale-[0.99]"
          >
            <Upload className="h-6 w-6 text-[#4F46E5]" strokeWidth={1.75} aria-hidden="true" />
            <span className="mt-1 text-sm font-semibold text-[#4F46E5]">แตะเพื่ออัปโหลดไฟล์</span>
            <span className="mt-1 text-xs text-slate-500">PDF หรือรูปภาพ ขนาดไม่เกิน 10 MB</span>
          </button>
          <input
            ref={fileInput}
            type="file"
            accept="application/pdf,image/*"
            multiple
            onChange={onFilesSelected}
            className="sr-only"
            aria-label="เลือกหนังสือคำสั่งแต่งตั้ง"
          />
          {fileError && (
            <p role="alert" className="mt-2 text-xs text-red-600">
              {fileError}
            </p>
          )}
          <ul className="mt-3 space-y-2">
            {form.documents.map((document) => (
              <li
                key={document.id}
                className="flex items-center gap-3 rounded-xl border border-slate-100 p-3"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600">
                  {document.mimeType === 'application/pdf' ? (
                    <FileText className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                  ) : (
                    <Image className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{document.name}</span>
                  <span className="text-xs text-slate-500">{formatFileSize(document.size)}</span>
                </span>
                <button
                  type="button"
                  onClick={() => removeDocument(document.id)}
                  aria-label={`ลบไฟล์ ${document.name}`}
                  className="flex min-h-11 min-w-11 items-center justify-center rounded-full text-slate-400 hover:bg-red-50 hover:text-red-600"
                >
                  <X className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </ClubRequestPageFrame>
  )
}
