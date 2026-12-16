import { useCurrentStaff } from '../../features/auth/api'
import ReceiveStockView from '../../features/inventory/components/ReceiveStockView'

/** Receive stock (`1:4543`). */
export default function StockReceivePage() {
  const { data: staff } = useCurrentStaff()
  return <ReceiveStockView actor={staff?.name.split(' ')[0]} />
}
