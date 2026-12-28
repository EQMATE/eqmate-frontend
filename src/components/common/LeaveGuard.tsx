import { useEffect, useRef, useState } from 'react'
import DiscardDialog from './DiscardDialog'

/** ย้อนกลับ (BackHeader), the bottom nav items and every borrower profile link. */
const GUARDED = 'button[data-leave="back"], nav[data-variant] a[href], a[href^="/staff/borrowers/"]'

/**
 * Asks before a tap discards unsaved input (implementation-plan §2.16, BP-5 / BP-8). `BrowserRouter` has no
 * `useBlocker`, so while `when` is true the taps on GUARDED controls are stopped before React sees them.
 * ทิ้งข้อมูล repeats the same tap, so the control does exactly what it normally does (incl. the back
 * fallback). Navigation from code (a successful submit) is never affected. Not covered: the browser's own
 * Back gesture and any other link.
 */
export default function LeaveGuard({ when }: { when: boolean }) {
  const [tapped, setTapped] = useState<HTMLElement | null>(null)
  const passing = useRef(false)

  useEffect(() => {
    if (!when) return
    const onClick = (event: MouseEvent) => {
      if (passing.current || !(event.target instanceof Element)) return
      const control = event.target.closest<HTMLElement>(GUARDED)
      if (!control) return
      // A modified click opens a new tab: this page, and its input, stays.
      const newTab = event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0
      if (newTab && control instanceof HTMLAnchorElement) return
      event.preventDefault()
      event.stopPropagation()
      setTapped(control)
    }
    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [when])

  const discard = () => {
    setTapped(null)
    passing.current = true
    tapped?.click()
    passing.current = false
  }

  return <DiscardDialog open={tapped !== null} onKeep={() => setTapped(null)} onDiscard={discard} />
}
