import { useEffect, useEffectEvent, useState } from 'react'

/**
 * Local draft of an externally stored value (e.g. a URL search param) for a text input.
 * The draft is the input's source of truth, so fast typing and IME composition are never
 * overwritten by a round-trip through the store. Changes are committed after `delay` ms of
 * inactivity. When the external value changes for another reason (clear button, back/forward)
 * the draft follows it and any pending commit is dropped.
 */
export function useDebouncedSync(
  external: string,
  commit: (value: string) => void,
  delay = 250,
): [string, (value: string) => void] {
  const [draft, setDraft] = useState(external)
  // Last value this hook committed (or adopted from outside).
  const [committed, setCommitted] = useState(external)
  const [seenExternal, setSeenExternal] = useState(external)

  // External change that we did not commit ourselves → adopt it (render-time state adjustment).
  if (external !== seenExternal) {
    setSeenExternal(external)
    if (external !== committed) {
      setCommitted(external)
      setDraft(external)
    }
  }

  const onCommit = useEffectEvent((value: string) => {
    setCommitted(value)
    commit(value)
  })

  useEffect(() => {
    if (draft === committed) return
    const timer = setTimeout(() => onCommit(draft), delay)
    return () => clearTimeout(timer)
  }, [draft, committed, delay])

  return [draft, setDraft]
}
