import { useParams } from 'react-router-dom'
import EquipmentDetailView from '../../features/inventory/components/EquipmentDetailView'

/** Trackable detail (`1:5423`) + delete dialog (`1:5523`). */
export default function TrackableDetailPage() {
  const { itemId = '' } = useParams()
  return <EquipmentDetailView key={itemId} id={itemId} trackingType="trackable" />
}
