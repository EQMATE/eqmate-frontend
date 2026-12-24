import { useEffect, useId, useRef } from 'react'

export default function SearchSuggestions({
  title,
  terms,
  variant = 'filled',
  onSelect,
  onClose,
}: {
  title: string
  terms: readonly string[]
  variant?: 'filled' | 'outlined'
  onSelect: (term: string) => void
  onClose: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const headingId = useId()

  useEffect(() => {
    dialog.current?.showModal()
  }, [])

  return (
    <dialog
      ref={dialog}
      className="member-search-suggestions member-request-dialog"
      data-variant={variant}
      aria-labelledby={headingId}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
    >
      <h2 id={headingId}>{title}</h2>
      {terms.map((term) => (
        <button type="button" key={term} onClick={() => onSelect(term)}>
          {term}
        </button>
      ))}
      <button type="button" onClick={onClose}>
        ปิด
      </button>
    </dialog>
  )
}
