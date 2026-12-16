import { useParams } from 'react-router-dom'
import ApprovedRequestView from '../../features/borrowing/components/ApprovedRequestView'

/** Approved: partial `1:2992` / full `1:3222` (title follows the stored approval snapshot). */
export default function RequestApprovedPage() {
  const { requestId = '' } = useParams()
  return <ApprovedRequestView key={requestId} id={requestId} />
}
