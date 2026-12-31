import { useParams } from 'react-router-dom'
import { useCurrentStaff } from '../../features/auth/api'
import BorrowerProfileView from '../../features/borrowing/components/BorrowerProfileView'

/** Borrower profile `1:3770` / `1:3903` / `1:3987` (implementation-plan §2.16). */
export default function BorrowerProfilePage() {
  const { borrowerId = '' } = useParams()
  const staff = useCurrentStaff()
  return (
    <BorrowerProfileView
      key={borrowerId}
      id={borrowerId}
      club={{ name: staff.data?.clubName, isError: staff.isError, refetch: staff.refetch }}
    />
  )
}
