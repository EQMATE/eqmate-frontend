import { useId, useRef } from 'react'
import { icons } from '../../assets/staff-icons'
import { cn } from '../../utils/cn'
import Icon from './Icon'

type SearchBarProps = {
  value: string
  onChange: (value: string) => void
  onFilterClick?: () => void
  placeholder?: string
  label?: string
  className?: string
}

export default function SearchBar({
  value,
  onChange,
  onFilterClick,
  placeholder = 'Search...',
  label = 'ค้นหาอุปกรณ์',
  className,
}: SearchBarProps) {
  const inputId = useId()
  const inputRef = useRef<HTMLInputElement>(null)

  return (
    <div
      role="search"
      className={cn('relative flex h-[33px] w-full items-center rounded-full bg-white', className)}
    >
      <img src={icons.search} alt="" width={24} height={21} className="absolute top-1.5 left-2.5" />
      <label htmlFor={inputId} className="sr-only">
        {label}
      </label>
      {/*
        Touch target (QA L3): the field is 33 px tall per Figma. This non-clipping wrapper expands
        the hit area to 44 px (hit-area) and any tap on the pill outside the filter button focuses
        the input.
      */}
      <div className="hit-area h-full min-w-0 flex-1" onClick={() => inputRef.current?.focus()}>
        {/*
          The design uses 14 px text; iOS zooms on focus below 16 px. The input is set at 16 px
          and scaled to 0.875 so it renders at 14 px without triggering the zoom.
        */}
        <div className="relative h-full overflow-hidden pl-[43px]">
          <input
            ref={inputRef}
            id={inputId}
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder={placeholder}
            className="h-[37.7px] w-[114.3%] origin-top-left scale-[0.875] bg-transparent text-[16px] leading-[1.175] font-medium tracking-[-0.32px] text-text-primary outline-none placeholder:text-text-placeholder [&::-webkit-search-cancel-button]:hidden"
          />
        </div>
      </div>
      {onFilterClick && (
        <>
          <span aria-hidden="true" className="h-[21px] w-px shrink-0 bg-divider-input" />
          <button
            type="button"
            onClick={onFilterClick}
            aria-label="ตัวกรอง"
            aria-haspopup="dialog"
            className="hit-area relative mr-[21px] ml-[16px] flex shrink-0 items-center justify-center rounded-sm focus-visible:outline-2 focus-visible:outline-brand-primary"
          >
            <Icon name="sliders" className="h-[17px] w-[15.7px] text-brand-primary" />
          </button>
        </>
      )}
    </div>
  )
}
