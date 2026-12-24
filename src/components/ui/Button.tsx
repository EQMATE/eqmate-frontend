import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '../../utils/cn'

type Variant = 'primary' | 'outline' | 'danger' | 'danger-outline' | 'success'
/**
 * md:     sheet / dialog / review actions (13/700, 12 px vertical padding, radius 10) `1:5145`, `1:2475`
 * action: detail-page actions (12/600, 11 px vertical padding, radius 12) `1:5479`
 * sm:     page actions (33 px tall, 12/600) `1:2241`
 * xs:     small pill "ตรวจสอบ →" (21 px tall, 10/600) `1:2283`
 */
type Size = 'md' | 'action' | 'sm' | 'xs'

const variantClass: Record<Variant, string> = {
  primary: 'bg-brand-primary text-text-on-brand border-brand-primary',
  outline: 'bg-white text-brand-primary border-brand-primary',
  danger: 'bg-status-danger-text text-text-on-brand border-status-danger-text',
  'danger-outline': 'bg-white text-status-danger-text border-status-danger-text',
  success: 'bg-status-success text-text-on-brand border-status-success',
}

const sizeClass: Record<Size, string> = {
  md: 'rounded-sm border-[1.5px] px-4 py-3 text-toggle-label',
  action: 'rounded-md border-[1.5px] px-2.5 py-[11px] text-caption',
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
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'> & {
    to?: undefined
    /** Mutation in flight: shows a spinner, disables the button and sets aria-busy. */
    loading?: boolean
  }
type LinkProps = CommonProps & { to: string; state?: unknown; 'aria-label'?: string }

function buttonClass(variant: Variant = 'primary', size: Size = 'md', className?: string) {
  return cn(
    'hit-area inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-opacity',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary',
    'active:opacity-80 disabled:opacity-40',
    variantClass[variant],
    sizeClass[size],
    className,
  )
}

function Spinner() {
  return (
    <span
      aria-hidden="true"
      className="size-3.5 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent"
    />
  )
}

export default function Button(props: ButtonProps | LinkProps) {
  if (props.to !== undefined) {
    const { variant, size, icon, className, children, to } = props
    return (
      <Link
        to={to}
        state={props.state}
        className={buttonClass(variant, size, className)}
        aria-label={props['aria-label']}
      >
        {icon}
        {children}
      </Link>
    )
  }

  const {
    variant,
    size,
    icon,
    className,
    children,
    type = 'button',
    loading = false,
    disabled,
    ...rest
  } = props
  return (
    <button
      type={type}
      className={buttonClass(variant, size, className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? <Spinner /> : icon}
      {children}
    </button>
  )
}
