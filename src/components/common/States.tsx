import { cn } from '../../utils/cn'
import Button from '../ui/Button'
import { cardClass } from '../ui/card'

type LoadingStateProps = {
  count?: number
  itemClassName?: string
  className?: string
  label?: string
}

/** Skeleton blocks shaped like the real cards (glass surface, subtle pulse). */
export function LoadingState({
  count = 3,
  itemClassName = 'h-[119px] w-full',
  className,
  label = 'กำลังโหลด',
}: LoadingStateProps) {
  return (
    <div role="status" aria-live="polite" className={cn('flex flex-col gap-[17px]', className)}>
      <span className="sr-only">{label}</span>
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className={cardClass('glass', cn('animate-pulse', itemClassName))}
        />
      ))}
    </div>
  )
}

type EmptyStateProps = {
  message: string
  action?: { label: string; onClick: () => void }
  className?: string
}

export function EmptyState({ message, action, className }: EmptyStateProps) {
  return (
    <div
      className={cardClass(
        'glass',
        cn('flex w-full flex-col items-center gap-3 px-5 py-6 text-center', className),
      )}
    >
      <p className="text-body text-text-muted">{message}</p>
      {action && (
        <Button size="sm" onClick={action.onClick}>
          {action.label}
        </Button>
      )}
    </div>
  )
}

type ErrorStateProps = {
  message?: string
  onRetry: () => void
  className?: string
}

export function ErrorState({ message = 'โหลดข้อมูลไม่สำเร็จ', onRetry, className }: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cardClass(
        'glass',
        cn('flex w-full flex-col items-center gap-3 px-5 py-6 text-center', className),
      )}
    >
      <p className="text-body text-text-muted">{message}</p>
      <Button size="sm" onClick={onRetry}>
        ลองอีกครั้ง
      </Button>
    </div>
  )
}
