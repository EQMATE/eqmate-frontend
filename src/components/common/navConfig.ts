import type { IconName } from '../../assets/staff-icons'

export type NavVariant = 'borrow' | 'stock'

export type NavItem = {
  label: string
  to: string
  icon: IconName
  /** Only when the Figma glyph is not the default 24 px. */
  iconClass?: string
}

export const NAV_ITEMS: Record<NavVariant, NavItem[]> = {
  borrow: [
    { label: 'หน้าหลัก', to: '/staff/dashboard', icon: 'navHome' },
    { label: 'คำขอ', to: '/staff/requests', icon: 'navRequest' },
    { label: 'รับของ', to: '/staff/handovers', icon: 'navHandover' },
    { label: 'คืนของ', to: '/staff/returns', icon: 'navReturn' },
  ],
  stock: [
    { label: 'คลัง', to: '/staff/stock', icon: 'navBox', iconClass: 'size-[22px]' },
    { label: 'ปฏิทิน', to: '/staff/calendar', icon: 'navCalendar' },
    { label: 'เพิ่ม', to: '/staff/stock/new', icon: 'navAdd' },
    { label: 'สถิติ', to: '/staff/stock/statistics', icon: 'navStat' },
    { label: 'ประวัติ', to: '/staff/stock/movements', icon: 'navHistory' },
  ],
}

function matches(pathname: string, to: string) {
  return pathname === to || pathname.startsWith(`${to}/`)
}

/** Stock routes (`/staff/stock*`) and the calendar use the stock nav; everything else the borrow nav. */
export function getNavVariant(pathname: string): NavVariant {
  return matches(pathname, '/staff/stock') || matches(pathname, '/staff/calendar')
    ? 'stock'
    : 'borrow'
}

/** The item whose path is the longest prefix of the current path (e.g. `/staff/stock/new` → เพิ่ม). */
export function getActiveNavItem(pathname: string, items: NavItem[]): NavItem | undefined {
  return items
    .filter((item) => matches(pathname, item.to))
    .sort((a, b) => b.to.length - a.to.length)[0]
}
