import { useParams } from 'react-router-dom'
import ReviewRequestView from '../../features/borrowing/components/ReviewRequestView'

/** Review request: Check & Approve `1:2327` / All Available `1:2813` + reject sheet `1:2495`. */
export default function RequestApproveDetailPage() {
  const { requestId = '' } = useParams()
  return <ReviewRequestView key={requestId} id={requestId} />
}
