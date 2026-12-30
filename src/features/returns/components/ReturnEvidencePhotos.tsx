import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Camera, ChevronLeft, ChevronRight, X } from 'lucide-react'

export function Photo({
  file,
  className = 'size-20 rounded-2xl object-cover',
}: {
  file: File
  className?: string
}) {
  const preview = useRef<HTMLImageElement>(null)
  useEffect(() => {
    const source = URL.createObjectURL(file)
    if (preview.current) preview.current.src = source
    return () => URL.revokeObjectURL(source)
  }, [file])
  return <img ref={preview} className={className} alt={file.name} />
}

export function Capture({
  label,
  inputId,
  onFiles,
  multiple = false,
  placement = false,
  needsPhoto = true,
  disabled = false,
  accept = 'image/*',
}: {
  label: string
  inputId?: string
  onFiles: (files: File[]) => void
  multiple?: boolean
  placement?: boolean
  needsPhoto?: boolean
  disabled?: boolean
  accept?: string
}) {
  return (
    <label
      className={`relative flex cursor-pointer flex-col items-center justify-center gap-2 border-2 border-dashed border-[#e3e7f1] text-center font-semibold focus-within:outline-2 focus-within:outline-accent
    ${placement ? 'min-h-[168px] rounded-[24px] bg-frost-soft text-sm' : 'size-[72px] rounded-2xl text-xs'}`}
    >
      <span
        className={placement ? 'grid size-[52px] place-items-center rounded-full bg-white' : ''}
      >
        <Camera aria-hidden size={placement ? 22 : 18} />
      </span>
      <span aria-hidden="true">
        {placement ? label : 'ถ่ายรูป'}
        {needsPhoto && <span className="text-tone-danger">*</span>}
      </span>
      <input
        id={inputId}
        aria-label={label}
        className="absolute inset-0 size-full cursor-pointer opacity-0"
        type="file"
        accept={accept}
        disabled={disabled}
        multiple={multiple}
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []).filter((file) =>
            file.type.startsWith('image/'),
          )
          if (files.length) onFiles(files)
          event.target.value = ''
        }}
      />
    </label>
  )
}

export function EvidencePhotoGrid({
  title,
  photos,
  minimum,
  label,
  onFiles,
  onRemove,
  seededCount = 0,
  seededPreviews,
  inputId,
  disabled,
  accept,
  removeLabel,
}: {
  title: string
  photos: (File | string)[]
  minimum: number
  label: string
  onFiles: (files: File[]) => void
  onRemove: (index: number) => void
  seededCount?: number
  seededPreviews?: ReactNode
  inputId?: string
  disabled?: boolean
  accept?: string
  removeLabel: (index: number) => string
}) {
  const count = seededCount + photos.length
  const complete = count >= minimum
  return (
    <>
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="text-sm font-semibold">{title}</h3>
        <span
          aria-live="polite"
          className={`text-xs font-semibold ${complete ? 'text-tone-success' : 'text-tone-danger'}`}
        >
          {complete ? `${count} รูป · ครบแล้ว` : `${count}/${minimum} รูป`}
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        {seededPreviews}
        {photos.map((photo, index) => (
          <div
            key={index}
            className="relative grid size-[72px] place-items-center overflow-hidden rounded-2xl bg-[#e4e2f2]"
          >
            {typeof photo === 'string' ? (
              <img
                src={photo}
                alt={`${title} รูปที่ ${index + 1}`}
                className="size-full object-cover"
              />
            ) : (
              <Photo file={photo} />
            )}
            <button
              type="button"
              className="absolute top-1 right-1 grid size-5 place-items-center rounded-full bg-[#4b4b56] text-white"
              aria-label={removeLabel(index)}
              disabled={disabled}
              onClick={() => onRemove(index)}
            >
              <X aria-hidden size={13} />
            </button>
          </div>
        ))}
        {count < 8 && (
          <Capture
            multiple
            needsPhoto={!complete}
            inputId={inputId}
            label={label}
            disabled={disabled}
            accept={accept}
            onFiles={onFiles}
          />
        )}
      </div>
    </>
  )
}

export function PlacementGallery({
  photos,
  label = 'รูปที่จุดคืน',
  onAdd,
}: {
  photos: File[]
  label?: string
  onAdd?: (photos: File[]) => void
}) {
  const [viewed, setViewed] = useState<number>()
  if (!photos.length)
    return onAdd ? <Capture placement label="ถ่ายรูปตอนวางที่จุดคืน" onFiles={onAdd} /> : null

  const index = viewed ?? (onAdd ? photos.length - 1 : 0)
  const arrow = `tap grid size-11 place-items-center rounded-full disabled:opacity-40 ${onAdd ? 'bg-white text-accent' : 'bg-gray-100 text-ink'}`
  return (
    <section
      aria-label={label}
      className={
        onAdd
          ? 'grid gap-3 rounded-[24px] border-2 border-dashed border-[#e3e7f1] bg-frost-soft p-3'
          : 'grid min-w-0 gap-2'
      }
    >
      <Photo
        file={photos[index]}
        className={
          onAdd
            ? 'h-44 w-full rounded-2xl bg-sunken object-contain sm:h-56'
            : 'aspect-4/3 max-h-[38dvh] w-full rounded-2xl bg-gray-50 object-contain'
        }
      />
      {photos.length > 1 && (
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            className={arrow}
            aria-label="รูปก่อนหน้า"
            disabled={index === 0}
            onClick={() => setViewed(index - 1)}
          >
            <ChevronLeft aria-hidden size={20} />
          </button>
          <span aria-live="polite" className="text-sm text-ink-muted">
            รูปที่ {index + 1} จาก {photos.length}
          </span>
          <button
            type="button"
            className={arrow}
            aria-label="รูปถัดไป"
            disabled={index === photos.length - 1}
            onClick={() => setViewed(index + 1)}
          >
            <ChevronRight aria-hidden size={20} />
          </button>
        </div>
      )}
      {onAdd && (
        <label className="relative flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-white px-4 text-sm font-semibold text-accent-strong focus-within:outline-2 focus-within:outline-accent">
          <Camera aria-hidden size={18} />
          เพิ่มรูปที่จุดคืน
          <input
            aria-label="เพิ่มรูปที่จุดคืน"
            className="absolute inset-0 size-full cursor-pointer opacity-0"
            type="file"
            accept="image/*"
            onChange={(event) => {
              const file = event.target.files?.[0]
              if (file?.type.startsWith('image/')) {
                onAdd([file])
                setViewed(undefined)
              }
              event.target.value = ''
            }}
          />
        </label>
      )}
    </section>
  )
}
