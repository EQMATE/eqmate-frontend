import Button from '../../../components/ui/Button'
import { HANDOVER_LIST, handoverListPath } from '../handover'
import HandoverReceipt from './HandoverReceipt'
import HandoverScreen from './HandoverScreen'

/** "ใบส่งมอบ" (`1:6285`). A pending handover adds a button to the next step (not in Figma). */
export default function HandoverReceiptView({ id }: { id: string }) {
  return (
    <HandoverScreen
      id={id}
      title="ใบส่งมอบ"
      subtitle={(handover) => `รายละเอียดการส่งมอบ · #${handover.code}`}
      fallback={handoverListPath('history')}
    >
      {(handover) => (
        <>
          <HandoverReceipt handover={handover} />
          {handover.status === 'waiting' && (
            <Button variant="success" className="w-full" to={`${HANDOVER_LIST}/${handover.id}/confirm`}>
              ส่งมอบ →
            </Button>
          )}
          {handover.status === 'no-show' && (
            <Button variant="outline" className="w-full" to={`${HANDOVER_LIST}/${handover.id}/no-show`}>
              ดูรายการไม่มารับ
            </Button>
          )}
        </>
      )}
    </HandoverScreen>
  )
}
