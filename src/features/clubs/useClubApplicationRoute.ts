import { useLocation, useNavigate } from 'react-router-dom'

export function useClubApplicationRoute() {
  const location = useLocation()
  const navigate = useNavigate()
  const params = new URLSearchParams(location.search)

  return {
    clubId: params.get('application'),
    open(clubId: string) {
      params.set('application', clubId)
      navigate(
        { search: params.toString(), hash: location.hash },
        { state: { ...location.state, clubApplicationOpenedHere: true } },
      )
    },
    close() {
      if (location.state?.clubApplicationOpenedHere === true) {
        navigate(-1)
        return
      }

      params.delete('application')
      navigate(
        { search: params.toString(), hash: location.hash },
        { replace: true, state: location.state },
      )
    },
  }
}
