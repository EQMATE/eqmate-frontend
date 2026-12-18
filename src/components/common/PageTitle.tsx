import type { ReactNode } from 'react'

type PageTitleProps = {
  title: string
  subtitle?: ReactNode
  /** Control on the right of the title row (คำขอยืม search button). */
  action?: ReactNode
  children?: ReactNode
}

/**
 * Title + subtitle of every page without a back link (`1:5804`/`1:5805`). The 42 px top padding puts the title
 * where `BackHeader` puts it, so it does not jump between a tab page and its detail page.
 */
export default function PageTitle({ title, subtitle, action, children }: PageTitleProps) {
  return (
    <header className="page-box pt-[calc(env(safe-area-inset-top)+42px)]">
      <div className="flex h-[37px] items-center justify-between gap-2">
        <h1 className="min-w-0 text-page-title leading-[37px] text-text-primary">{title}</h1>
        {action}
      </div>
      {subtitle && <p className="text-[13px] leading-4 font-medium text-text-muted">{subtitle}</p>}
      {children}
    </header>
  )
}
