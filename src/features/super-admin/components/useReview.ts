import { useSearchParams } from 'react-router-dom'
import { useAnnounce } from './useAnnounce'

export type ReviewTab = 'waiting' | 'done'

/**
 * The tab and the open item of a page with things to decide, kept in the URL
 * (`?tab=done&open=TR-69008`). A link that only names the item opens the right tab by itself.
 */
export function useReview<T extends { id: string; status: string }>(items: T[] | undefined) {
  const [params, setParams] = useSearchParams()
  const announce = useAnnounce()
  const all = items ?? []
  const tabOf = (item: T): ReviewTab => (item.status === 'waiting' ? 'waiting' : 'done')
  const opened = all.find((item) => item.id === params.get('open'))
  const tab = opened ? tabOf(opened) : params.get('tab') === 'done' ? 'done' : 'waiting'
  const visible = all.filter((item) => tabOf(item) === tab)

  return {
    tab,
    visible,
    current: opened ?? visible.at(0),
    counts: {
      waiting: all.filter((item) => tabOf(item) === 'waiting').length,
      done: all.filter((item) => tabOf(item) === 'done').length,
    },
    /** Shows the result and stays on this item. */
    announce,
    /** Shows the result and moves on to the next waiting item. */
    finish(message: string) {
      setParams({}, { replace: true })
      announce(message)
    },
  }
}
