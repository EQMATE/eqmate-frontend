import { useParams } from 'react-router-dom'
import { useCurrentStaff } from '../../features/auth/api'
import EditEquipmentView from '../../features/inventory/components/EditEquipmentView'

/** Edit pool (`1:5704`). */
export default function EditPoolPage() {
  const { poolId = '' } = useParams()
  const { data: staff } = useCurrentStaff()
  // The history shows the first name only ("มะละกอ", `1:6091`).
  return (
    <EditEquipmentView
      key={poolId}
      id={poolId}
      trackingType="pool"
      actor={staff?.name.split(' ')[0]}
    />
  )
}
