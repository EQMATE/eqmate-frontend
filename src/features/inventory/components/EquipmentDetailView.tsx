import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import BackHeader from '../../../components/common/BackHeader'
import { EmptyState, ErrorState, LoadingState } from '../../../components/common/States'
import Button from '../../../components/ui/Button'
import Icon from '../../../components/ui/Icon'
import { useEquipmentDetail } from '../api'
import type { EquipmentDetail, TrackingType } from '../types'
import DeleteEquipmentDialog from './DeleteEquipmentDialog'
import EquipmentTicket from './EquipmentTicket'
import LotStub from './LotStub'

const STOCK_HOME = '/staff/stock'

/**
 * Pool detail (`1:5243`) and trackable detail (`1:5423`): back header, equipment ticket,
 * lots (pool only), edit / delete actions and the delete dialog (`1:5523`).
 */
export default function EquipmentDetailView({ id, trackingType }: { id: string; trackingType: TrackingType }) {
  const navigate = useNavigate()
  const detail = useEquipmentDetail(id, trackingType)

  return (
    <>
      <BackHeader title="รายละเอียดอุปกรณ์" fallback={STOCK_HOME} />
      <main className="mx-auto flex w-full max-w-[390px] flex-col gap-3.5 px-[25px] pt-[17px] pb-6">
        {detail.isPending ? (
          <LoadingState count={1} itemClassName="h-[420px] w-full rounded-ticket" />
        ) : detail.isError ? (
          <ErrorState onRetry={() => detail.refetch()} />
        ) : detail.data === null ? (
          <EmptyState
            message="ไม่พบอุปกรณ์นี้ อาจถูกลบไปแล้ว"
            action={{ label: 'กลับไปหน้าคลัง', onClick: () => navigate(STOCK_HOME) }}
          />
        ) : (
          <DetailContent item={detail.data} />
        )}
      </main>
    </>
  )
}

function DetailContent({ item }: { item: EquipmentDetail }) {
  const [deleteOpen, setDeleteOpen] = useState(false)
  const isPool = item.trackingType === 'pool'
  const editPath = `/staff/stock/${isPool ? 'pools' : 'trackables'}/${item.id}/edit`

  return (
    <>
      <EquipmentTicket item={item} />

      {isPool && item.lots && (
        <section aria-labelledby="lots-heading" className="flex flex-col gap-3.5">
          <div className="flex items-center justify-between">
            <h2 id="lots-heading" className="text-caption font-bold text-text-label">
              Lot ในคลัง ({item.lots.length})
            </h2>
            <Link
              to="/staff/stock/receive"
              className="hit-area rounded-sm text-meta font-bold text-brand-primary focus-visible:outline-2 focus-visible:outline-brand-primary"
            >
              + รับของเพิ่ม
            </Link>
          </div>
          <ul className="flex flex-col gap-3.5">
            {item.lots.map((lot) => (
              <LotStub key={lot.id} lot={lot} unitLabel={item.unitLabel} />
            ))}
          </ul>
        </section>
      )}

      <div className="flex w-full gap-2.5">
        <Button
          to={editPath}
          variant="outline"
          size="action"
          className="flex-1"
          icon={<Icon name="edit" className="size-3.5" />}
        >
          แก้ไข
        </Button>
        <Button
          variant="danger"
          size="action"
          className="flex-1"
          aria-haspopup="dialog"
          onClick={() => setDeleteOpen(true)}
          icon={<Icon name="trash" className="size-[18px]" />}
        >
          ลบ
        </Button>
      </div>

      <DeleteEquipmentDialog item={item} open={deleteOpen} onClose={() => setDeleteOpen(false)} />
    </>
  )
}
