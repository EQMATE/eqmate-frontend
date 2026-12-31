import { NavLink } from 'react-router-dom'
import logo from '../../../assets/super-admin/logo.png'
import { usePendingCounts } from '../api'
import { NAV_GROUPS, pathOf } from '../navigation'

export default function Sidebar() {
  const { data: pending } = usePendingCounts()

  return (
    <nav
      aria-label="เมนูหลัก"
      className="sa-sidebar flex w-[232px] shrink-0 flex-col gap-0.5 overflow-y-auto border-r border-sa-line px-3 py-[18px]"
    >
      <img
        src={logo}
        alt="EQMATE"
        width={116}
        height={87}
        className="mx-auto mb-3 h-[87px] w-[116px] shrink-0"
      />
      {NAV_GROUPS.map((group, index) => (
        <div key={group.label ?? index} className="flex flex-col gap-0.5">
          {group.label && (
            <p className="px-2.5 pt-3.5 pb-1 text-[12px] font-medium text-sa-menu">{group.label}</p>
          )}
          {group.items.map(({ path, title, icon: Icon, badge }) => {
            const count = badge ? (pending?.[badge] ?? 0) : 0
            return (
              <NavLink
                key={title}
                to={pathOf(path)}
                end={path === ''}
                className="sa-nav-item flex h-10 shrink-0 items-center gap-2.5 rounded-[14px] px-2.5 text-[14px] font-medium text-sa-menu aria-[current=page]:font-semibold"
              >
                <Icon aria-hidden="true" size={18} className="shrink-0" />
                <span className="flex-1">{title}</span>
                {count > 0 && (
                  <span className="inline-flex h-[22px] min-w-[22px] items-center justify-center rounded-[6px] bg-sa-count px-1.5 text-[12px] font-bold text-sa-ink">
                    <span className="sr-only">รอพิจารณา </span>
                    {count}
                  </span>
                )}
              </NavLink>
            )
          })}
        </div>
      ))}
    </nav>
  )
}
