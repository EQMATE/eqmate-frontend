import { ArrowRightLeft, Copy } from 'lucide-react'
import { useState } from 'react'
import cameraArt from '../../../assets/super-admin/evidence-camera.svg'
import tornTentArt from '../../../assets/super-admin/evidence-tent-torn.svg'
import tentArt from '../../../assets/super-admin/evidence-tent.svg'
import { showToast } from '../../../components/ui/toastStore'
import { formatDate, initials } from '../rules'
import type { SeriousCase, User } from '../types'
import AdminDialog from './AdminDialog'
import { outlineButtonClass, primaryButtonClass } from './styles'

export function PhoneDialog({ person, onClose }: { person: User; onClose: () => void }) {
  const [failed, setFailed] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(person.phone)
      showToast('คัดลอกเบอร์แล้ว', 5000)
      onClose()
    } catch {
      setFailed(true)
    }
  }

  return (
    <AdminDialog title="โทรหา" widthClass="max-w-[380px]" onClose={onClose}>
      <div className="flex items-center gap-3.5">
        <span
          aria-hidden="true"
          className="flex size-[52px] shrink-0 items-center justify-center rounded-[10px] bg-sa-violet-bg text-[19px] font-semibold text-sa-violet"
        >
          {initials(person.name)}
        </span>
        <p>
          <span className="block text-[15px]">{person.name}</span>
          <span className="text-[24px] leading-8 font-semibold">{person.phone}</span>
        </p>
      </div>
      {failed && (
        <p role="alert" className="text-[14px] font-medium text-sa-red">
          คัดลอกไม่ได้ กรุณาเลือกเบอร์แล้วคัดลอกเอง
        </p>
      )}
      <button type="button" onClick={() => void copy()} className={primaryButtonClass}>
        <Copy aria-hidden="true" size={18} />
        คัดลอกเบอร์
      </button>
    </AdminDialog>
  )
}

export type DocumentPreview = {
  file: string
  heading: string
  club: string
  body: string
  person: User | null
  date: number
}

/** MOCK: draws the document of the sample data. The API will give a file to open instead. */
export function DocumentDialog({
  document,
  onClose,
}: {
  document: DocumentPreview
  onClose: () => void
}) {
  return (
    <AdminDialog title={document.file} widthClass="max-w-[640px]" onClose={onClose}>
      <div className="rounded-[12px] bg-sa-gray-bg p-6">
        <article className="flex min-h-[520px] flex-col gap-3.5 bg-white px-12 py-11 text-[15px] leading-[26px]">
          <h3 className="text-center text-[18px] leading-7 font-semibold">
            {document.heading}
            <br />
            {document.club}
          </h3>
          <p className="mt-2.5">{document.body}</p>
          <p className="font-semibold">
            {document.person ? `${document.person.name} · ${document.person.studentId}` : 'ไม่ได้ระบุ'}
          </p>
          <p>ลงวันที่ {formatDate(document.date)}</p>
          <p className="mt-auto w-[200px] self-end border-t border-sa-ink pt-1.5 text-center text-[13px]">
            อาจารย์ที่ปรึกษา
          </p>
        </article>
      </div>
    </AdminDialog>
  )
}

/** MOCK: drawings stand in for the photos. In the tent case only the second one is cut. */
export function EvidenceImage({
  entry,
  index,
  alt = '',
  className,
}: {
  entry: Pick<SeriousCase, 'art'>
  index: number
  alt?: string
  className: string
}) {
  const tent = index === 0 ? tentArt : tornTentArt
  return <img src={entry.art === 'camera' ? cameraArt : tent} alt={alt} className={className} />
}

export function PhotoDialog({
  entry,
  index,
  onSwitch,
  onClose,
}: {
  entry: Pick<SeriousCase, 'art' | 'photos'>
  index: number
  onSwitch: (index: number) => void
  onClose: () => void
}) {
  const other = index === 0 ? 1 : 0
  const photo = entry.photos[index]
  return (
    <AdminDialog
      title={photo.label}
      subtitle={photo.takenAt}
      widthClass="max-w-[680px]"
      onClose={onClose}
    >
      <div className="flex h-[460px] max-h-[52vh] items-center justify-center rounded-[12px] bg-sa-photo">
        <EvidenceImage
          entry={entry}
          index={index}
          alt={photo.label}
          className="h-full max-h-[400px]"
        />
      </div>
      <button type="button" onClick={() => onSwitch(other)} className={outlineButtonClass}>
        <ArrowRightLeft aria-hidden="true" size={18} />
        ดู{entry.photos[other].label}
      </button>
    </AdminDialog>
  )
}
