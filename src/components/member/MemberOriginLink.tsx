import { Link, useLocation, type LinkProps } from 'react-router-dom'

export default function MemberOriginLink({ state, ...props }: Omit<LinkProps, 'replace'>) {
  const { pathname, search, hash } = useLocation()
  return <Link {...props} state={{ ...state, memberBack: pathname + search + hash }} />
}
