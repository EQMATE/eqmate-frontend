import Icon from '../ui/Icon'

/** Inline reload warning of a form that holds unsaved data (not in Figma). */
export default function UnsavedNotice() {
  return (
    <p className="flex w-full items-center gap-1.5 rounded-sm bg-status-warning-tint px-3 py-[9px] text-meta font-medium text-status-warning-deep">
      <Icon name="warningAlt" className="size-3.5" />
      <span className="min-w-0 flex-1">รีโหลดหน้านี้ ข้อมูลที่กรอกจะหายและไม่ถูกบันทึก</span>
    </p>
  )
}
