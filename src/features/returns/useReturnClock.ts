import { useEffect, useState } from 'react'

export function useReturnClock(startAt: number) {
  const [openedAt] = useState(() => Date.now())
  const [wallTime, setWallTime] = useState(openedAt)

  useEffect(() => {
    const tick = () => setWallTime(Date.now())
    const timer = window.setInterval(tick, 1_000)
    window.addEventListener('focus', tick)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('focus', tick)
    }
  }, [])

  return {
    now: startAt + wallTime - openedAt,
    timeOfSubmission: () => startAt + Date.now() - openedAt,
  }
}
