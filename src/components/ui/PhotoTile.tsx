import { cn } from '../../utils/cn'
import Icon from './Icon'

type PhotoTileProps = {
  /** `null` → placeholder with the camera icon (`1:3543`). */
  src: string | null
  alt: string
  /** md: 70 px (confirm / done); sm: 64 px (receipt `1:6412`); xs: 58 px (edit unit `1:6253`). */
  size?: 'md' | 'sm' | 'xs'
}

export default function PhotoTile({ src, alt, size = 'md' }: PhotoTileProps) {
  return (
    <span
      className={cn(
        'flex shrink-0 items-center justify-center overflow-hidden rounded-sm',
        size === 'xs' ? 'bg-surface-photo-soft' : 'bg-photo-placeholder',
        { md: 'size-[70px]', sm: 'size-16', xs: 'size-[58px]' }[size],
      )}
    >
      {src ? (
        <img src={src} alt={alt} className="size-full object-cover" />
      ) : (
        <span role="img" aria-label={alt} className="flex">
          <Icon
            name="camera"
            className={cn('text-text-on-brand', size === 'md' ? 'size-6' : 'size-[22px]')}
          />
        </span>
      )}
    </span>
  )
}
