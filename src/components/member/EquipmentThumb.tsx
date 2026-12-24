import { Package } from 'lucide-react'
import { cn } from '../../utils/cn'

type EquipmentThumbProps = {
  image?: string
  /** Accessible name of the picture, e.g. "ภาพ Canon EOS 5D Mark IV". */
  alt: string
  className?: string
}

/** Equipment picture on the sunken tile used by cards (84 px by default). */
export default function EquipmentThumb({ image, alt, className }: EquipmentThumbProps) {
  return (
    <span
      className={cn(
        'flex size-[84px] shrink-0 items-center justify-center overflow-hidden rounded-thumb bg-sunken',
        className,
      )}
    >
      {image ? (
        <img src={image} alt={alt} className="size-[90%] object-contain" />
      ) : (
        <Package
          role="img"
          aria-label={alt}
          className="size-1/2 text-ink-muted"
          strokeWidth={1.6}
        />
      )}
    </span>
  )
}
