import { useRef } from 'react'
import { cn } from '../../utils/cn'
import Icon from './Icon'
import PhotoTile from './PhotoTile'

type PhotoUploadProps = {
  /** Local object URLs of the chosen images. */
  photos: string[]
  onChange: (photos: string[]) => void
  /** Accessible name of the file input. */
  label: string
  /** 58 px tiles with a camera placeholder and "+ รูป" (`1:6252`). */
  compact?: boolean
}

/** Photo thumbnails + dashed "+ เพิ่ม" tile (`1:3542`). Photos stay on the device; nothing is uploaded here. */
export default function PhotoUpload({
  photos,
  onChange,
  label,
  compact = false,
}: PhotoUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  return (
    <div className="flex w-full flex-wrap items-center gap-2">
      {compact && photos.length === 0 && (
        <button
          type="button"
          aria-label="ถ่ายหรือเลือกรูป"
          onClick={() => inputRef.current?.click()}
          className="rounded-sm focus-visible:outline-2 focus-visible:outline-brand-primary"
        >
          <PhotoTile src={null} alt="ยังไม่มีรูป" size="xs" />
        </button>
      )}
      {photos.map((photo, index) => (
        <span key={photo} className="relative flex">
          <PhotoTile src={photo} alt={`ภาพที่ ${index + 1}`} size={compact ? 'xs' : 'md'} />
          <button
            type="button"
            aria-label={`ลบภาพที่ ${index + 1}`}
            onClick={() => {
              URL.revokeObjectURL(photo)
              onChange(photos.filter((entry) => entry !== photo))
            }}
            className="absolute top-0 right-0 flex size-11 items-start justify-end p-1 focus-visible:outline-2 focus-visible:outline-brand-primary"
          >
            <span className="flex size-5 items-center justify-center rounded-full bg-white/90 text-text-primary">
              <Icon name="x" className="size-3" />
            </span>
          </button>
        </span>
      ))}
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className={cn(
          'flex shrink-0 items-center justify-center rounded-sm border-[1.5px] border-dashed border-brand-primary-light text-brand-primary focus-visible:outline-2 focus-visible:outline-brand-primary',
          compact ? 'size-[58px] bg-white text-micro' : 'size-[70px] text-meta',
        )}
      >
        {compact ? '+ รูป' : '+ เพิ่ม'}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        aria-label={label}
        tabIndex={-1}
        className="sr-only"
        onChange={(event) => {
          const files = Array.from(event.target.files ?? [])
          if (files.length > 0)
            onChange([...photos, ...files.map((file) => URL.createObjectURL(file))])
          // Allow picking the same file again after removing it.
          event.target.value = ''
        }}
      />
    </div>
  )
}
