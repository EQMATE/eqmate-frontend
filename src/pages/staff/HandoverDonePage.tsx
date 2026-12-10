import { useParams } from 'react-router-dom'
import HandoverDoneView from '../../features/borrowing/components/HandoverDoneView'

/** Handover done `1:3569`. */
export default function HandoverDonePage() {
  const { handoverId = '' } = useParams()
  return <HandoverDoneView key={handoverId} id={handoverId} />
}
