import { useId, type ReactNode } from 'react'
import { X } from 'lucide-react'
import type { UnitEvidence } from '../dropoff'
import { Capture, Photo } from './ReturnEvidencePhotos'

type Evidence = Pick<UnitEvidence, 'photos' | 'issue'>

export default function ReturnUnitEvidence({
  unit,
  index,
  onChange,
  seededCount = 0,
  useReturnFocusIds = false,
  seededPreviews,
}: {
  unit: Evidence
  index: number
  onChange: (patch: Partial<Evidence>) => void
  useReturnFocusIds?: boolean
  seededCount?: number
  seededPreviews?: ReactNode
}) {
  const generatedId = useId()
  const noteId = useReturnFocusIds ? `return-issue-${index}` : generatedId
  const photoCount = seededCount + unit.photos.length
  return (
    <>
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="text-sm font-semibold">รูปอุปกรณ์ก่อนคืน</h3>
        <span
          className={`text-xs font-semibold ${photoCount < 3 ? 'text-tone-danger' : 'text-tone-success'}`}
        >
          {photoCount < 3 ? `${photoCount}/3 รูป` : `${photoCount} รูป · ครบแล้ว`}
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        {seededPreviews}
        {unit.photos.map((file, n) => (
          <div
            key={n}
            className="relative grid size-[72px] place-items-center overflow-hidden rounded-2xl bg-[#e4e2f2]"
          >
            <Photo file={file} />
            <button
              type="button"
              className="absolute top-1 right-1 grid size-5 place-items-center rounded-full bg-[#4b4b56] text-white"
              aria-label={`ลบรูปที่ ${n + 1} ของชิ้นที่ ${index + 1}`}
              onClick={() => onChange({ photos: unit.photos.filter((_, i) => i !== n) })}
            >
              <X aria-hidden size={13} />
            </button>
          </div>
        ))}
        {photoCount < 8 && (
          <Capture
            multiple

            needsPhoto={photoCount < 3}
            inputId={useReturnFocusIds ? `return-photos-${index}` : undefined}
            label={`ถ่ายรูปชิ้นที่ ${index + 1}`}
            onFiles={(files) =>
              onChange({ photos: [...unit.photos, ...files].slice(0, 8 - seededCount) })
            }
          />
        )}
      </div>
      <label className="relative flex min-h-11 cursor-pointer items-center justify-between gap-2 text-sm">
        ชิ้นนี้มีจุดเสียหาย หรือของไม่ครบ
        <input
          type="checkbox"
          role="switch"
          className="peer sr-only"
          checked={Boolean(unit.issue)}
          onChange={(e) => onChange({ issue: e.target.checked ? { note: '' } : undefined })}
        />
        <span
          aria-hidden
          className="relative h-[26px] w-11 shrink-0 rounded-full bg-[#e3e7f1] after:absolute after:top-[3px] after:left-[3px] after:size-5 after:rounded-full after:bg-white after:shadow-[0_1px_3px_#0002] peer-checked:bg-accent peer-checked:after:translate-x-[18px] peer-focus-visible:outline-2 peer-focus-visible:outline-accent"
        />
      </label>
      {unit.issue && (
        <div className="grid gap-2 rounded-2xl bg-tone-warning-bg p-3 text-sm text-tone-warning">
          <h3 className="font-semibold">รูปจุดที่มีปัญหา *</h3>
          <p className="text-xs">แนบอย่างน้อย 1 รูป แยกจากรูปอุปกรณ์ก่อนคืน</p>
          <div className="grid grid-cols-4 gap-2 [&>label]:aspect-square [&>label]:size-full [&>label]:gap-1">
            {[unit.issue.photo, ...(unit.issue.additionalPhotos ?? [])]
              .filter((file): file is File => Boolean(file))
              .map((file, photoIndex, files) => (
                <div key={photoIndex} className="relative aspect-square min-w-0">
                  <Photo file={file} className="size-full rounded-2xl object-cover" />
                  <button
                    type="button"
                    aria-label={`ลบรูปปัญหาที่ ${photoIndex + 1}`}
                    className="absolute top-1 right-1 grid size-5 place-items-center rounded-full bg-[#4b4b56] text-white"
                    onClick={() => {
                      const [photo, ...additionalPhotos] = files.filter((_, i) => i !== photoIndex)
                      onChange({
                        issue: { ...unit.issue!, photo, additionalPhotos },
                      })
                    }}
                  >
                    <X aria-hidden size={13} />
                  </button>
                </div>
              ))}
            {(unit.issue.additionalPhotos?.length ?? 0) < 5 && (
              <Capture
                multiple

                needsPhoto={!unit.issue.photo}
                inputId={useReturnFocusIds ? `return-issue-photos-${index}` : undefined}
                label={`ถ่ายรูปจุดที่มีปัญหาชิ้นที่ ${index + 1}`}
                onFiles={(files) => {
                  const issue = unit.issue!
                  const [photo, ...additionalPhotos] = [
                    ...(issue.photo ? [issue.photo] : []),
                    ...(issue.additionalPhotos ?? []),
                    ...files,
                  ].slice(0, 6)
                  onChange({ issue: { ...issue, photo, additionalPhotos } })
                }}
              />
            )}
          </div>
          <label htmlFor={noteId} className="font-semibold">
            รายละเอียดปัญหา *
          </label>
          <textarea
            id={noteId}
            className="min-h-16 rounded-xl bg-white p-2.5 text-ink"
            value={unit.issue.note}
            placeholder="เช่น ชิ้นส่วนหาย / มีรอยแตก"
            onChange={(e) => onChange({ issue: { ...unit.issue!, note: e.target.value } })}
          />
          <p className="text-right text-xs font-semibold">
            {unit.issue.note.trim().length}/50 ตัวอักษรขั้นต่ำ
          </p>
        </div>
      )}
    </>
  )
}
