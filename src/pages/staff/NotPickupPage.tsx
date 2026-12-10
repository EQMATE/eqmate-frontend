import { useParams } from 'react-router-dom'
import NoShowView from '../../features/borrowing/components/NoShowView'

/** Not picked up `1:3679`. */
export default function NotPickupPage() {
  const { handoverId = '' } = useParams()
  return <NoShowView key={handoverId} id={handoverId} />
}
