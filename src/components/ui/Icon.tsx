import { icons, type IconName } from '../../assets/staff-icons'
import { cn } from '../../utils/cn'

type IconProps = {
  name: IconName
  className?: string
}

/**
 * Renders a single-colour staff icon as a CSS mask so one PNG/SVG can take any token colour
 * (active/inactive nav, toggle states, white-on-gradient). Decorative: hidden from AT.
 */
export default function Icon({ name, className }: IconProps) {
  const url = `url("${icons[name]}")`
  return (
    <span
      aria-hidden="true"
      className={cn('inline-block shrink-0 bg-current', className)}
      style={{
        maskImage: url,
        WebkitMaskImage: url,
        maskSize: 'contain',
        WebkitMaskSize: 'contain',
        maskRepeat: 'no-repeat',
        WebkitMaskRepeat: 'no-repeat',
        maskPosition: 'center',
        WebkitMaskPosition: 'center',
      }}
    />
  )
}
