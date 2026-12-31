import { useSearchParams } from 'react-router-dom'

/** The row that is open, from `?open=<id>`. It opens even when a filter hides the row. */
export function useOpenItem<T extends { id: string }>(items: T[] | undefined) {
  const [params, setParams] = useSearchParams()
  const openId = params.get('open')
  return {
    openId,
    item: items?.find((entry) => entry.id === openId) ?? null,
    close() {
      setParams(
        (current) => {
          current.delete('open')
          return current
        },
        { replace: true },
      )
    },
  }
}
