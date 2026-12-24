import Button from '../../../components/ui/Button'
import { MOCK_NOW } from '../../../services/mockToday'
import { isNoShow } from '../../../services/pickupRule'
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
          {/* A no-show links to its page, which offers ส่งมอบ → and ยกเลิก (E2b-Q5). */}
          {handover.status === 'waiting' && !isNoShow(handover, MOCK_NOW) && (
            <Button
              variant="success"
              className="w-full"
              to={`${HANDOVER_LIST}/${handover.id}/confirm`}
            >
              ส่งมอบ →
            </Button>
          )}
          {isNoShow(handover, MOCK_NOW) && (
            <Button
              variant="outline"
              className="w-full"
              to={`${HANDOVER_LIST}/${handover.id}/no-show`}
            >
              ดูรายการไม่มารับ
            </Button>
          )}
        </>
      )}
    </HandoverScreen>
  )
}
