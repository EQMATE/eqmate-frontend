import type { ReactNode } from 'react'

type PageTitleProps = { title: string; subtitle?: ReactNode; children?: ReactNode }

/** Title + subtitle of the stock tab pages without a back link (`1:5804`/`1:5805`); same 390 px box as the content. */
export default function PageTitle({ title, subtitle, children }: PageTitleProps) {
  return (
    <header className="mx-auto w-full max-w-[390px] px-[25px] pt-[calc(env(safe-area-inset-top)+26px)]">
      <h1 className="text-page-title leading-[37px] text-text-primary">{title}</h1>
      {subtitle && <p className="text-[13px] leading-4 font-medium text-text-muted">{subtitle}</p>}
      {children}
    </header>
  )
}
