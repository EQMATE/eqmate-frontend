import { useParams } from 'react-router-dom'
import HandoverConfirmView from '../../features/borrowing/components/HandoverConfirmView'

/** Confirm handover `1:3452`. */
export default function HandoverConfirmPage() {
  const { handoverId = '' } = useParams()
  return <HandoverConfirmView key={handoverId} id={handoverId} />
}
