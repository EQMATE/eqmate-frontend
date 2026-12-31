import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '../../../utils/cn'
import { HOME } from '../navigation'
import { cardClass, chipClass, outlineButtonClass } from './styles'
import type { ReviewTab } from './useReview'

type ReviewLayoutProps = {
  tab: ReviewTab
  counts: Record<ReviewTab, number>
  entries: { id: string; title: string; detail: string; note: string }[]
  currentId?: string
  /** The detail card of the open item. */
  children: ReactNode
}

const TABS: [ReviewTab, string][] = [
  ['waiting', 'รอพิจารณา'],
  ['done', 'พิจารณาแล้ว'],
]

/** Screens 02–05: tabs and a list on the left, the open item on the right. */
export default function ReviewLayout({
  tab,
  counts,
  entries,
  currentId,
  children,
}: ReviewLayoutProps) {
  return (
    <div className="flex flex-col gap-4 xl:flex-row xl:items-start">
      <div className="flex flex-col gap-2.5 xl:w-[300px] xl:shrink-0">
        <nav aria-label="สถานะ" className="flex gap-2">
          {TABS.map(([value, label]) => (
            <Link
              key={value}
              to={value === 'done' ? '?tab=done' : '?'}
              aria-current={tab === value ? 'true' : undefined}
              className={cn(chipClass(tab === value), 'gap-1.5 pr-2 pl-3')}
            >
              {label}
              <span
                className={cn(
                  'inline-flex h-[22px] min-w-[22px] items-center justify-center rounded-full px-1.5 text-[13px] leading-none font-bold text-sa-link',
                  tab === value ? 'bg-white' : 'bg-sa-violet-bg',
                )}
              >
                {counts[value]}
              </span>
            </Link>
          ))}
        </nav>
        {entries.length > 0 && (
          <ul
            aria-label="รายการ"
            className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-2.5"
          >
            {entries.map((entry) => {
              const selected = entry.id === currentId
              return (
                <li key={entry.id}>
                  <Link
                    to={`?open=${encodeURIComponent(entry.id)}`}
                    aria-current={selected ? 'true' : undefined}
                    className={cn(
                      'flex h-full flex-col gap-1.5 rounded-[12px] border px-4 py-3.5 hover:border-sa-primary',
                      selected ? 'border-sa-primary bg-sa-selected' : 'border-sa-line bg-white',
                    )}
                  >
                    <span className="text-[16px] leading-[22px] font-semibold">{entry.title}</span>
                    <span className="flex gap-2 text-[13px] text-sa-muted">
                      <span className="flex-1">{entry.detail}</span>
                      <span className="whitespace-nowrap">{entry.note}</span>
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </div>
      {entries.length > 0 ? (
        children
      ) : (
        <section
          className={cn(cardClass, 'flex flex-1 flex-col items-center gap-3.5 px-6 py-[110px]')}
        >
          <p className="text-[18px] font-semibold">
            {tab === 'waiting' ? 'ไม่มีเรื่องรอพิจารณา' : 'ยังไม่มีเรื่องที่พิจารณาแล้ว'}
          </p>
          <Link to={HOME} className={outlineButtonClass}>
            กลับภาพรวม
          </Link>
        </section>
      )}
    </div>
  )
}

/** The card on the right. */
export function ReviewCard({
  code,
  title,
  subtitle,
  tag,
  intro,
  children,
}: {
  code: string
  title: string
  subtitle?: string
  tag?: ReactNode
  intro?: ReactNode
  children: ReactNode
}) {
  return (
    <section aria-labelledby="review-title" className={cn(cardClass, 'flex-1 overflow-hidden')}>
      <div className="border-b border-sa-row px-6 py-[22px]">
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-[13px] text-sa-muted">{code}</p>
            <h2
              id="review-title"
              className="mt-0.5 text-[28px] leading-9 font-semibold break-words"
            >
              {title}
            </h2>
            {subtitle && <p className="text-[14px] text-sa-muted">{subtitle}</p>}
          </div>
          {tag}
        </div>
        {intro}
      </div>
      {children}
    </section>
  )
}
