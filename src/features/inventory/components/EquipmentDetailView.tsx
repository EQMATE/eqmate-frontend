import { useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import BackHeader from '../../../components/common/BackHeader'
import { EmptyState, ErrorState, LoadingState } from '../../../components/common/States'
import Button from '../../../components/ui/Button'
import Icon from '../../../components/ui/Icon'
import { useEquipmentDetail } from '../api'
import type { EquipmentDetail, TrackingType } from '../types'
import AssetStub from './AssetStub'
import DeleteEquipmentDialog from './DeleteEquipmentDialog'
import EquipmentTicket from './EquipmentTicket'
import LotStub from './LotStub'

const STOCK_HOME = '/staff/stock'
/** Tells the edit page that this detail entry is behind it, so saving can go back to it. */
const FROM_DETAIL = { fromDetail: true }

/**
 * Pool detail (`1:5243`) and trackable detail (the screen behind `1:5523`): back header,
 * equipment ticket, lots or asset IDs, actions and the delete dialog (`1:5669`).
 */
export default function EquipmentDetailView({
  id,
  trackingType,
}: {
  id: string
  trackingType: TrackingType
}) {
  const navigate = useNavigate()
  const detail = useEquipmentDetail(id, trackingType)

  return (
    <>
      <BackHeader
        title="รายละเอียดอุปกรณ์"
        fallback={STOCK_HOME}
        action={
          trackingType === 'trackable' && detail.data ? (
            <Link
              to={`/staff/stock/trackables/${id}/edit`}
              state={FROM_DETAIL}
              className="hit-area flex shrink-0 items-center gap-1.5 rounded-full bg-brand-edit-pill px-2.5 py-[7px] text-toggle-label whitespace-nowrap text-text-on-brand focus-visible:outline-2 focus-visible:outline-brand-primary"
            >
              <Icon name="edit" className="size-3.5" />
              แก้ไข
            </Link>
          ) : undefined
        }
      />
      <main className="page-box flex flex-col gap-3.5 pt-[17px] pb-6">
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

  const deleteButton = (className: string) => (
    <Button
      variant="danger"
      size="action"
      className={className}
      aria-haspopup="dialog"
      onClick={() => setDeleteOpen(true)}
      icon={<Icon name="trash" className="size-[18px]" />}
    >
      ลบ
    </Button>
  )

  return (
    <>
      <EquipmentTicket item={item} />

      {isPool && item.lots && (
        <StubSection
          id="lots-heading"
          title={`Lot ในคลัง (${item.lots.length})`}
          action={{ label: '+ รับของเพิ่ม', to: `/staff/stock/receive?item=${item.id}` }}
        >
          {item.lots.map((lot) => (
            <LotStub key={lot.id} lot={lot} unitLabel={item.unitLabel} />
          ))}
        </StubSection>
      )}
      {!isPool && item.units && (
        <StubSection
          id="assets-heading"
          title={`Asset ID (${item.units.length})`}
          action={{ label: '+ เพิ่มชิ้น', to: `/staff/stock/new?item=${item.id}` }}
        >
          {item.units.map((unit) => (
            <AssetStub
              key={unit.id}
              unit={unit}
              state={FROM_DETAIL}
              to={`${editPath}?unit=${encodeURIComponent(unit.id)}`}
            />
          ))}
        </StubSection>
      )}

      {isPool ? (
        <div className="flex w-full gap-2.5">
          <Button
            to={editPath}
            state={FROM_DETAIL}
            variant="outline"
            size="action"
            className="flex-1"
            icon={<Icon name="edit" className="size-3.5" />}
          >
            แก้ไข
          </Button>
          {deleteButton('flex-1')}
        </div>
      ) : (
        <>
          <div className="flex w-full gap-2.5">
            <Button
              to={`/staff/stock/movements?item=${item.id}`}
              size="action"
              className="flex-1"
              icon={<Icon name="history" className="size-4" />}
            >
              ประวัติจำนวน
            </Button>
            <Button
              to={`/staff/calendar?item=${item.id}`}
              size="action"
              className="flex-1"
              icon={<Icon name="cal" className="size-4" />}
            >
              ปฏิทินการจอง
            </Button>
          </div>
          {/* Not on the redesigned screen, but the delete dialog behind it needs a trigger. */}
          {deleteButton('w-full')}
        </>
      )}

      <DeleteEquipmentDialog item={item} open={deleteOpen} onClose={() => setDeleteOpen(false)} />
    </>
  )
}

type StubSectionProps = {
  id: string
  title: string
  action: { label: string; to: string }
  children: ReactNode
}

/** "Lot ในคลัง (n)" / "Asset ID (n)" heading with its add link and the stub list (`1:5600`). */
function StubSection({ id, title, action, children }: StubSectionProps) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-3.5">
      <div className="flex items-center justify-between">
        <h2 id={id} className="text-caption font-bold text-text-label">
          {title}
        </h2>
        <Link
          to={action.to}
          state={FROM_DETAIL}
          className="hit-area rounded-sm text-meta font-bold text-brand-primary focus-visible:outline-2 focus-visible:outline-brand-primary"
        >
          {action.label}
        </Link>
      </div>
      <ul className="flex flex-col gap-3.5">{children}</ul>
    </section>
  )
}
