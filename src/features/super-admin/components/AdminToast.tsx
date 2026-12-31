import { Check, X } from 'lucide-react'
import { useSyncExternalStore } from 'react'
import { hideToast, toastStore } from '../../../components/ui/toastStore'

/** Result message at the bottom of the desktop layout; same store as the phone `Toast`. */
export default function AdminToast() {
  const message = useSyncExternalStore(toastStore.subscribe, toastStore.get)
  const buttonClass =
    'flex h-9 items-center rounded-[8px] px-2.5 text-[14px] font-semibold whitespace-nowrap hover:bg-white/15'

  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 bottom-6 z-40 flex justify-center px-4"
    >
      {message && (
        <div className="pointer-events-auto flex items-center gap-3 rounded-[12px] bg-sa-menu py-2 pr-2 pl-[18px] text-[15px] font-medium text-white">
          <Check aria-hidden="true" size={18} strokeWidth={2.6} className="text-sa-toast-check" />
          {message.text}
          {message.action && (
            <button type="button" onClick={message.action.run} className={buttonClass}>
              {message.action.label}
            </button>
          )}
          <button type="button" aria-label="ปิดข้อความ" onClick={hideToast} className={buttonClass}>
            <X aria-hidden="true" size={16} />
          </button>
        </div>
      )}
    </div>
  )
}
