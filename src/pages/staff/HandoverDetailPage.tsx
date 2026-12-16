import { useParams } from 'react-router-dom'
import HandoverReceiptView from '../../features/borrowing/components/HandoverReceiptView'

/** Handover receipt `1:6285`. */
export default function HandoverDetailPage() {
  const { handoverId = '' } = useParams()
  return <HandoverReceiptView key={handoverId} id={handoverId} />
}
