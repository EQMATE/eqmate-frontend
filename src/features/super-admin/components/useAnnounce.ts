import { useNavigate } from 'react-router-dom'
import { showToast } from '../../../components/ui/toastStore'
import { HOME } from '../navigation'

/** Result message with a link to the audit log, where every change is written down. */
export function useAnnounce() {
  const navigate = useNavigate()
  return (message: string) =>
    showToast(message, 5000, { label: 'ดูประวัติ', run: () => navigate(`${HOME}/audit`) })
}
