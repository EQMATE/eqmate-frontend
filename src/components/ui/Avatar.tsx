import { cn } from '../../utils/cn'

type AvatarProps = {
  name: string
  size?: 'lg' | 'sm'
  className?: string
}

function initialOf(name: string) {
  return Array.from(name.trim())[0] ?? ''
}

export default function Avatar({ name, size = 'sm', className }: AvatarProps) {
  const initial = initialOf(name)

  if (size === 'sm') {
    return (
      <span
        aria-hidden="true"
        className={cn(
          'flex size-[38px] shrink-0 items-center justify-center rounded-full bg-(image:--gradient-avatar-sm) text-base font-bold text-text-on-brand',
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
