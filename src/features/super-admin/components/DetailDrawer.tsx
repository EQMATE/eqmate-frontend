import { ChevronRight, X } from 'lucide-react'
import { useId, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { useModalBehavior } from '../../../hooks/useModalBehavior'
import { cn } from '../../../utils/cn'
import type { LoanView } from '../api'
import { searchPath } from '../navigation'
import { formatDay } from '../rules'
import { DetailRow } from './ReviewParts'
import { drawerButtonClass, smallHeadingClass, textLinkClass } from './styles'

type DetailDrawerProps = {
  title: string
  subtitle?: string
  tag?: ReactNode
  stats?: { label: string; value: ReactNode }[]
  /** `DetailRow`s. */
  rows?: ReactNode
  loans?: { title: string; items: LoanView[] }
  /** `DrawerAction`s. */
  actions?: ReactNode
  /** A confirmation box is open on top, so Escape and Tab belong to that box. */
  covered: boolean
  onClose: () => void
}

/** Panel on the right of every data page (screens 07 and 12). Mount it to open it. */
export default function DetailDrawer({
  title,
  subtitle,
  tag,
  stats = [],
  rows,
  loans,
  actions,
  covered,
  onClose,
}: DetailDrawerProps) {
  const panelRef = useRef<HTMLElement>(null)
  const titleId = useId()
  useModalBehavior(!covered, onClose, panelRef)

  return createPortal(
    <div inert={covered} className="sa-root fixed inset-0 z-40">
      <div aria-hidden="true" onClick={onClose} className="absolute inset-0 bg-overlay-dialog" />
      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="absolute inset-y-0 right-0 flex w-[440px] max-w-full flex-col bg-white outline-none"
      >
        <div className="flex items-start gap-3 px-6 pt-5 pb-4">
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="text-[22px] leading-[30px] font-semibold break-words">
              {title}
            </h2>
            {subtitle && <p className="text-[14px] text-sa-muted">{subtitle}</p>}
          </div>
          {tag}
          <button
            type="button"
            aria-label="ปิด"
            onClick={onClose}
            className="flex size-10 shrink-0 items-center justify-center rounded-[10px] border border-sa-control hover:bg-sa-hover"
          >
            <X aria-hidden="true" size={18} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 pb-6">
          {stats.length > 0 && (
            <dl className="mb-2.5 grid grid-cols-3 gap-2.5 rounded-[12px] bg-sa-page px-4 py-3.5">
              {stats.map((stat) => (
                <div key={stat.label} className="flex flex-col-reverse justify-end">
                  <dt className="text-[12px] text-sa-muted">{stat.label}</dt>
                  <dd className="text-[20px] leading-7 font-semibold">{stat.value}</dd>
                </div>
              ))}
            </dl>
          )}
          {rows && <dl>{rows}</dl>}
          {loans && loans.items.length > 0 && (
            <>
              <h3 className={cn(smallHeadingClass, 'mt-5')}>{loans.title}</h3>
              <ul className="flex flex-col gap-2">
                {loans.items.map((loan) => (
                  <li key={loan.id}>
                    <Link
                      to={searchPath('loans', loan.id)}
                      className="flex items-center gap-2.5 rounded-[10px] border border-sa-line px-3 py-2.5 hover:bg-sa-hover"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block text-[14px] leading-5 font-semibold">
                          {loan.equipmentName} ×{loan.quantity}
                        </span>
                        <span className="text-[12px] text-sa-muted">
                          {loan.id} · {loan.borrower?.name ?? 'ไม่ได้ระบุ'}
                        </span>
                      </span>
                      <span className="text-[13px] font-semibold whitespace-nowrap">
                        {loan.status === 'out' && !loan.overdue
                          ? `คืน ${formatDay(loan.dueAt)}`
                          : loan.label}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
        {actions && (
          <div className="flex flex-wrap gap-2.5 border-t border-sa-line px-6 py-3.5">
            {actions}
          </div>
        )}
      </aside>
    </div>,
    document.body,
  )
}

/** `?open=` names something that is not in the list, for example equipment that was archived. */
export function MissingDrawer({ onClose }: { onClose: () => void }) {
  return (
    <DetailDrawer
      title="ไม่พบรายการนี้"
      subtitle="อาจถูกย้ายหรือจัดเก็บไปแล้ว"
      covered={false}
      onClose={onClose}
    />
  )
}

/** A row whose value opens something else. */
export function LinkRow({ label, to, children }: { label: string; to: string; children: string }) {
  return (
    <DetailRow label={label}>
      <Link to={to} className={textLinkClass}>
        {children}
        <ChevronRight aria-hidden="true" size={15} />
      </Link>
    </DetailRow>
  )
}

type DrawerActionProps = { tone?: keyof typeof drawerButtonClass; children: string } & (
  { to: string; onClick?: never } | { onClick: () => void; to?: never }
)

/** Button at the bottom of the panel: a link to another page, or an action. */
export function DrawerAction({ tone = 'plain', children, to, onClick }: DrawerActionProps) {
  const className = drawerButtonClass[tone]
  return to ? (
    <Link to={to} className={className}>
      {children}
    </Link>
  ) : (
    <button type="button" onClick={onClick} className={className}>
      {children}
    </button>
  )
}
