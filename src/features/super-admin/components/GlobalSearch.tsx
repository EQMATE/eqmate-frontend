import { Search } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '../../../utils/cn'
import { useGlobalSearch } from '../api'
import { menuItemClass, popoverClass } from './styles'
import { usePopover } from './usePopover'

export default function GlobalSearch() {
  const [query, setQuery] = useState('')
  const { open, setOpen, boxRef, triggerRef } = usePopover()
  const { data: results, isError } = useGlobalSearch(query)

  function close() {
    setQuery('')
    setOpen(false)
  }

  return (
    <div ref={boxRef} role="search" className="relative w-[340px]">
      <Search
        aria-hidden="true"
        size={18}
        className="pointer-events-none absolute top-[11px] left-3 text-sa-muted"
      />
      <input
        ref={triggerRef}
        type="search"
        autoComplete="off"
        aria-label="ค้นหาทั้งระบบ"
        placeholder="ค้นหาชมรม คน อุปกรณ์ เลขรายการ"
        value={query}
        onFocus={() => setOpen(true)}
        onChange={(event) => {
          setQuery(event.target.value)
          setOpen(true)
        }}
        className="h-10 w-full rounded-[10px] border border-sa-control bg-sa-page pr-3 pl-[38px] text-[14px] placeholder:text-sa-muted"
      />
      {open && query.trim() !== '' && (
        <div className={cn(popoverClass, 'left-0')}>
          {results?.map((result) => (
            <Link key={result.to} to={result.to} onClick={close} className={menuItemClass}>
              <span className="min-w-0 flex-1 font-semibold">{result.title}</span>
              <span className="text-[12px] text-sa-muted">{result.detail}</span>
            </Link>
          ))}
          <p role="status" className="px-2.5 text-[14px] text-sa-muted not-empty:py-3">
            {isError
              ? 'ค้นหาไม่สำเร็จ'
              : !results
                ? 'กำลังโหลด…'
                : results.length === 0
                  ? 'ไม่พบ'
                  : null}
          </p>
        </div>
      )}
    </div>
  )
}
