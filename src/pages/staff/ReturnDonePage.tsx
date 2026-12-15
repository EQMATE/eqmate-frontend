import { useParams } from 'react-router-dom'
import ReturnDoneView from '../../features/borrowing/components/ReturnDoneView'

/** Return done `1:1861`. */
export default function ReturnDonePage() {
  const { returnId = '' } = useParams()
  return <ReturnDoneView key={returnId} id={returnId} />
}
