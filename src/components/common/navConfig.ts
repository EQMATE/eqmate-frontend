import type { IconName } from '../../assets/staff-icons'

export type NavVariant = 'borrow' | 'stock'

export type NavItem = {
  label: string
  to: string
  icon: IconName
  iconClass: string
  ring?: boolean
}

export const NAV_ITEMS: Record<NavVariant, NavItem[]> = {
  borrow: [
    { label: 'หน้าหลัก', to: '/staff/dashboard', icon: 'home', iconClass: 'h-[27px] w-6' },
    { label: 'คำขอ', to: '/staff/requests', icon: 'purchaseOrder', iconClass: 'size-[34px]' },
    { label: 'รับของ', to: '/staff/handovers', icon: 'receive', iconClass: 'size-8' },
    { label: 'คืนของ', to: '/staff/returns', icon: 'time', iconClass: 'size-6' },
  ],
  stock: [
    { label: 'คลัง', to: '/staff/stock', icon: 'box', iconClass: 'size-8' },
    { label: 'ปฏิทิน', to: '/staff/calendar', icon: 'cal', iconClass: 'size-[30px]' },
    { label: 'เพิ่มอุปกรณ์', to: '/staff/stock/new', icon: 'fabPlus', iconClass: 'size-[30px]', ring: true },
    { label: 'สถิติ', to: '/staff/stock/statistics', icon: 'chart', iconClass: 'size-[30px]' },
    { label: 'ประวัติ', to: '/staff/stock/movements', icon: 'history', iconClass: 'size-[30px]' },
  ],
}

function matches(pathname: string, to: string) {
  return pathname === to || pathname.startsWith(`${to}/`)
}

/** Stock routes (`/staff/stock*`) and the calendar use the stock nav; everything else the borrow nav. */
export function getNavVariant(pathname: string): NavVariant {
  return matches(pathname, '/staff/stock') || matches(pathname, '/staff/calendar') ? 'stock' : 'borrow'
}

/** The item whose path is the longest prefix of the current path (e.g. `/staff/stock/new` → เพิ่มอุปกรณ์). */
export function getActiveNavItem(pathname: string, items: NavItem[]): NavItem | undefined {
  return items
    .filter((item) => matches(pathname, item.to))
    .sort((a, b) => b.to.length - a.to.length)[0]
}
