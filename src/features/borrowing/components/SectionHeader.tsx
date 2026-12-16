import { Link } from 'react-router-dom'

type SectionHeaderProps = {
  title: string
  to?: string
}

export default function SectionHeader({ title, to }: SectionHeaderProps) {
  return (
    <div className="flex h-[27px] w-full max-w-content-w items-center justify-between text-caption font-bold">
      <h2 className="text-text-label">{title}</h2>
      {to && (
        <Link
          to={to}
          className="hit-area rounded-sm text-brand-blue focus-visible:outline-2 focus-visible:outline-brand-primary"
        >
          ดูทั้งหมด &gt;
        </Link>
      )}
    </div>
  )
}
