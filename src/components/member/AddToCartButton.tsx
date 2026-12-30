import { cn } from '../../utils/cn'

type Props = {
  label: string
  onClick: () => void
  disabled?: boolean
  className?: string
}

export default function AddToCartButton({ label, onClick, disabled, className }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={cn(
        'tap grid size-11 shrink-0 place-items-center rounded-full bg-accent-soft text-accent ring-1 ring-inset ring-[#c4cbff] disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
    >
      <svg
        aria-hidden="true"
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M5 8h14l-1.2 11.1a1 1 0 0 1-1 .9H7.2a1 1 0 0 1-1-.9zM9 8V6a3 3 0 0 1 6 0v2m-5 6h4m-2-2v4" />
      </svg>
    </button>
  )
}
