import { useParams } from 'react-router-dom'
import ReturnDetailView from '../../features/borrowing/components/ReturnDetailView'

/** Return detail `1:1611` / `1:1722` / `1:1472` / `1:1365`. */
export default function ReturnDetailPage() {
  const { returnId = '' } = useParams()
  return <ReturnDetailView key={returnId} id={returnId} />
}
