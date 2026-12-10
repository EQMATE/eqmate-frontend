import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '../../utils/cn'

type Variant = 'primary' | 'outline'
/**
 * md: sheet actions (13/700, 12 px vertical padding) `1:5145`
 * sm: page actions (33 px tall, 12/600) `1:2241`
 * xs: small pill "ตรวจสอบ →" (21 px tall, 10/600) `1:2283`
 */
type Size = 'md' | 'sm' | 'xs'

const variantClass: Record<Variant, string> = {
  primary: 'bg-brand-primary text-text-on-brand border-brand-primary',
  outline: 'bg-white text-brand-primary border-brand-primary',
}

const sizeClass: Record<Size, string> = {
  md: 'rounded-sm border-[1.5px] px-4 py-3 text-toggle-label',
  sm: 'h-[33px] rounded-sm border-2 px-4 text-caption',
  xs: 'h-[21px] rounded-lg pl-[11px] pr-[10px] text-micro',
}

type CommonProps = {
  variant?: Variant
  size?: Size
  icon?: ReactNode
  className?: string
  children: ReactNode
}

type ButtonProps = CommonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'> & { to?: undefined }
type LinkProps = CommonProps & { to: string; 'aria-label'?: string }

function buttonClass(variant: Variant = 'primary', size: Size = 'md', className?: string) {
  return cn(
    'hit-area inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-opacity',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary',
    'active:opacity-80 disabled:opacity-50',
    variantClass[variant],
    sizeClass[size],
    className,
  )
}

export default function Button(props: ButtonProps | LinkProps) {
  if (props.to !== undefined) {
    const { variant, size, icon, className, children, to } = props
    return (
      <Link to={to} className={buttonClass(variant, size, className)} aria-label={props['aria-label']}>
        {icon}
        {children}
      </Link>
    )
  }

  const { variant, size, icon, className, children, type = 'button', ...rest } = props
  return (
    <button type={type} className={buttonClass(variant, size, className)} {...rest}>
      {icon}
      {children}
    </button>
  )
}
