import { useLocation, useNavigate, type LinkProps } from 'react-router-dom'

export function useMemberBack(
  to: string,
  label: string,
  state?: unknown,
): Pick<LinkProps, 'to' | 'aria-label' | 'state' | 'onClick'> {
  const location = useLocation()
  const navigate = useNavigate()
  const origin: unknown = location.state?.memberBack

  if (
    typeof origin !== 'string' ||
    !/^\/member(?:\/|\?|#|$)/.test(origin) ||
    origin === location.pathname + location.search + location.hash
  ) {
    return { to, state, 'aria-label': label }
  }

  return {
    to: origin,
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
