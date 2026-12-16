import { useOnlineStatus } from '../../hooks/useOnlineStatus'

/** Thin notice shown while offline; cached data stays visible (implementation-plan §6). */
export default function OfflineBanner() {
  const online = useOnlineStatus()
  if (online) return null

  return (
    <div
      role="status"
      className="sticky top-0 z-30 bg-text-primary px-6 pt-[calc(env(safe-area-inset-top)+6px)] pb-1.5 text-center text-meta text-text-on-brand"
    >
      ออฟไลน์อยู่ — แสดงข้อมูลล่าสุดที่บันทึกไว้
    </div>
  )
}
