import { useLayoutEffect } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

/**
 * A newly opened page starts at the top. Back / forward keep the browser's position, and changes to
 * the query string (tabs, filters, days) do not move the page.
 */
export default function ScrollToTop() {
  const { pathname } = useLocation()
  const navigationType = useNavigationType()

  useLayoutEffect(() => {
    if (navigationType !== 'POP') document.documentElement.scrollTop = 0
    // Only a new path resets: the navigation type also changes with the query string.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  return null
}
