import { cn } from '../../utils/cn'

type AvatarProps = {
  name: string
  /** lg: header (63, glass); sm: 38 px list/borrower (16/700); xs: 30 px endorser (13/700) `1:2393`;
   * md: 34 px signer (14/700) `1:3594`. */
  size?: 'lg' | 'md' | 'sm' | 'xs'
  /** Gradient for sm/xs: default `1:461`, brand `1:2347`, success `1:2393`. */
  tone?: 'default' | 'brand' | 'success'
  className?: string
}

const toneClass = {
  default: 'bg-(image:--gradient-avatar-sm)',
  brand: 'bg-(image:--gradient-avatar-brand)',
  success: 'bg-(image:--gradient-avatar-success)',
}

const sizeClass = {
  md: 'size-[34px] text-sm',
  sm: 'size-[38px] text-base',
  xs: 'size-[30px] text-[13px]',
}

function initialOf(name: string) {
  return Array.from(name.trim())[0] ?? ''
}

export default function Avatar({ name, size = 'sm', tone = 'default', className }: AvatarProps) {
  const initial = initialOf(name)

  if (size !== 'lg') {
    return (
      <span
        aria-hidden="true"
        className={cn(
          'flex shrink-0 items-center justify-center rounded-full font-bold text-text-on-brand',
          sizeClass[size],
          toneClass[tone],
          className,
        )}
      >
        {initial}
      </span>
    )
  }

  return (
    <span aria-hidden="true" className={cn('relative block size-[63px] shrink-0', className)}>
      <span className="absolute top-0 left-[3px] size-[60px] rounded-full bg-(image:--gradient-avatar)" />
      <span className="absolute top-[3px] left-0 flex size-[60px] items-center justify-center rounded-full bg-surface-avatar-glass pb-1 text-[30px] leading-none font-semibold text-text-on-brand inset-shadow-glass backdrop-blur-avatar">
        {initial}
      </span>
    </span>
  )
}
