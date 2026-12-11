import { useSyncExternalStore } from 'react'
import { toastStore } from './toastStore'
import Icon from './Icon'

export default function Toast() {
  const message = useSyncExternalStore(toastStore.subscribe, toastStore.get)
  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 bottom-[calc(var(--spacing-nav-h)+env(safe-area-inset-bottom)+12px)] z-40 flex justify-center px-[25px]"
    >
      {message && (
        <p className="flex max-w-[340px] items-center gap-2 rounded-sm bg-text-card-title px-4 py-3 text-caption text-text-on-brand shadow-dialog motion-safe:animate-[fade-in_200ms_ease-out]">
          <Icon name="circleCheck" className="size-4 text-status-success" />
          {message}
        </p>
      )}
    </div>
  )
}
