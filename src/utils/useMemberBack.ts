import { useLocation, useNavigate, type LinkProps } from 'react-router-dom'

export function useMemberBack(
  to: string,
  label: string,
  state?: unknown,
): Pick<LinkProps, 'to' | 'aria-label' | 'state' | 'onClick'> {
  const location = useLocation()
  const navigate = useNavigate()
  const origin: unknown = location.state?.memberBack

  const hasOrigin =
    typeof origin === 'string' &&
    /^\/member(?:\/|\?|#|$)/.test(origin) &&
    origin !== location.pathname + location.search + location.hash

  if (!hasAppBackEntry() || (!hasOrigin && state !== undefined)) {
    return { to: hasOrigin ? origin : to, state, 'aria-label': label }
  }

  return {
    to: hasOrigin ? origin : to,
    'aria-label': 'ย้อนกลับ',
    onClick(event) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey
      )
        return
      event.preventDefault()
      navigate(-1)
    },
  }
}

export function hasAppBackEntry() {
  return window.history.state?.idx > 0
}
