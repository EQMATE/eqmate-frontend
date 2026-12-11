import { useCurrentStaff } from '../../features/auth/api'
import CreateEquipmentView from '../../features/inventory/components/CreateEquipmentView'

/** Create equipment wizard (`1:4640`, `1:4747`, `1:4895`, `1:5016`). */
export default function CreateEquipmentPage() {
  const { data: staff } = useCurrentStaff()
  return <CreateEquipmentView actor={staff?.name.split(' ')[0]} clubName={staff?.clubName} />
}
