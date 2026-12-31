import { useState } from 'react'
import { fullReason } from '../rules'

/** State of `ReasonFields`. An empty `reason` means it cannot be sent yet. */
export function useReason() {
  const [choice, setChoice] = useState('')
  const [details, setDetails] = useState('')
  return { reason: fullReason(choice, details), fields: { choice, setChoice, details, setDetails } }
}
