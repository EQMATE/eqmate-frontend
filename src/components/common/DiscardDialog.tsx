import { useId } from 'react'
import Button from '../ui/Button'
import Dialog from '../ui/Dialog'

type DiscardDialogProps = { open: boolean; onKeep: () => void; onDiscard: () => void }

/** "Leave without saving?" confirm of a dirty form (not in Figma). */
export default function DiscardDialog({ open, onKeep, onDiscard }: DiscardDialogProps) {
  const titleId = useId()
  const textId = useId()
  return (
    <Dialog open={open} onClose={onKeep} labelledBy={titleId} describedBy={textId}>
      <h2 id={titleId} className="text-banner-title text-text-primary">
        ทิ้งข้อมูลที่กรอก?
      </h2>
      <p id={textId} className="text-center text-caption font-medium text-text-muted">
        ข้อมูลยังไม่ถูกบันทึก ถ้าออกจากหน้านี้ข้อมูลจะหาย
      </p>
      <div className="flex w-full gap-2.5">
        <Button variant="outline" className="flex-1" onClick={onKeep}>
          กรอกต่อ
        </Button>
        <Button variant="danger" className="flex-1" onClick={onDiscard}>
          ทิ้งข้อมูล
        </Button>
      </div>
    </Dialog>
  )
}
