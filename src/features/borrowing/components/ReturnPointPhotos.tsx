import { useRef } from 'react'
import Icon from '../../../components/ui/Icon'
import { MAX_RETURN_POINT_PHOTOS } from '../returnPoint'

type ReturnPointPhotosProps = {
  photos: string[]
  onChange: (photos: string[]) => void
  /** Called with a removed photo, so the form can release the ones never saved. */
  onRemove: (photo: string) => void
}

const tile = 'relative aspect-[92/104] w-full overflow-hidden rounded-stat'

/** Photo tiles with the cover badge and the dashed camera tile (`80:601`). Nothing is uploaded. */
export default function ReturnPointPhotos({ photos, onChange, onRemove }: ReturnPointPhotosProps) {
  const input = useRef<HTMLInputElement>(null)

  return (
    <div className="grid w-full grid-cols-3 gap-3">
      {photos.map((photo, index) => (
        <span key={photo} className={`${tile} bg-photo-placeholder`}>
          <img src={photo} alt={`รูปจุดวางของ ${index + 1}`} className="size-full object-cover" />
          {index === 0 && (
            <span className="absolute top-1.5 left-1.5 rounded-[9px] bg-brand-primary px-[7px] py-[3px] text-[8.5px] font-bold text-text-on-brand">
              หน้าปก
            </span>
          )}
          <button
            type="button"
            aria-label={`ลบรูปที่ ${index + 1}`}
            onClick={() => {
              onRemove(photo)
              onChange(photos.filter((entry) => entry !== photo))
            }}
            className="absolute top-0 right-0 flex size-11 items-start justify-end p-1.5 focus-visible:outline-2 focus-visible:outline-brand-primary"
          >
            <span className="flex size-5 items-center justify-center rounded-full bg-status-danger-text text-text-on-brand">
              <Icon name="x" className="size-2.5" />
            </span>
          </button>
        </span>
      ))}
      {photos.length < MAX_RETURN_POINT_PHOTOS && (
        <button
          type="button"
          onClick={() => input.current?.click()}
          className={`${tile} flex flex-col items-center justify-center gap-1.5 border-[1.5px] border-dashed border-brand-primary bg-white/55 px-1 text-center focus-visible:outline-2 focus-visible:outline-brand-primary`}
        >
          <Icon name="camera" className="size-[22px] text-brand-primary" />
          <span className="text-micro text-brand-primary">ถ่ายรูป</span>
          <span className="text-[8px] text-text-muted">หรือเลือกจากคลัง</span>
        </button>
      )}
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        aria-label="เลือกรูปจุดวางของ"
        tabIndex={-1}
        className="sr-only"
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []).slice(
            0,
            MAX_RETURN_POINT_PHOTOS - photos.length,
          )
          if (files.length > 0)
            onChange([...photos, ...files.map((file) => URL.createObjectURL(file))])
          // Allow picking the same file again after removing it.
          event.target.value = ''
        }}
      />
    </div>
  )
}
