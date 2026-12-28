import { useParams } from 'react-router-dom'
import { useCurrentStaff } from '../../features/auth/api'
import EditEquipmentView from '../../features/inventory/components/EditEquipmentView'

/** Edit one unit of a trackable item (`1:6199`); `?unit=` picks the unit. */
export default function EditTrackablePage() {
  const { itemId = '' } = useParams()
  const { data: staff } = useCurrentStaff()
  // The history shows the first name only ("มะละกอ", `1:6091`).
  return (
    <EditEquipmentView
      key={itemId}
      id={itemId}
      trackingType="trackable"
      actor={staff?.name.split(' ')[0]}
    />
  )
}
