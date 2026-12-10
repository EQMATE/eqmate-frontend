import { useParams } from 'react-router-dom'
import EquipmentDetailView from '../../features/inventory/components/EquipmentDetailView'

/** Pool detail (`1:5243`) + delete dialog (`1:5523`). */
export default function PoolDetailPage() {
  const { poolId = '' } = useParams()
  return <EquipmentDetailView key={poolId} id={poolId} trackingType="pool" />
}
