import type { ReactNode } from 'react'
import { getEquipment } from '../../equipment/catalog'

export default function PickupEquipmentCard({ equipmentId, assetCode, requested, approved, summary, badgeLabel, children }: {
  equipmentId: string
  assetCode?: string
  requested: number
  approved: number
  summary: string
  badgeLabel?: string
  children?: ReactNode
}) {
  const equipment = getEquipment(equipmentId)
  return <section className="member-booking-panel member-pickup-item">
    <div className="member-booking-item">
      {equipment && <img src={equipment.image} alt="" />}
      <div>
        <div className="member-detail-name">
          <h3>{equipment?.name ?? equipmentId}</h3>
          <span data-complete={approved === requested}>{badgeLabel ?? (approved === requested ? 'ครบจำนวน' : 'ตามที่อนุมัติ')}</span>
        </div>
        <p>{equipmentId}{assetCode && ` · ${assetCode}`}</p>
        <strong>{summary}</strong>
      </div>
    </div>
    {children}
  </section>
}
