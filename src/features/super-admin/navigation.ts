import {
  Archive,
  ArrowRightLeft,
  Book,
  Box,
  History,
  HousePlus,
  LayoutDashboard,
  Scale,
  ShoppingBag,
  SlidersHorizontal,
  User,
  Users,
  type LucideIcon,
} from 'lucide-react'

export const HOME = '/super-admin'

type NavItem = {
  /** Path below `/super-admin`; empty for the overview. */
  path: string
  title: string
  icon: LucideIcon
  badge?: 'clubRequests' | 'transfers' | 'cases'
}

export const NAV_GROUPS: { label?: string; items: NavItem[] }[] = [
  { items: [{ path: '', title: 'ภาพรวม', icon: LayoutDashboard }] },
  {
    label: 'รอพิจารณา',
    items: [
      { path: 'club-requests', title: 'คำขอเปิดชมรม', icon: HousePlus, badge: 'clubRequests' },
      { path: 'transfers', title: 'โอนประธาน', icon: ArrowRightLeft, badge: 'transfers' },
      { path: 'cases', title: 'เคสร้ายแรง', icon: Scale, badge: 'cases' },
    ],
  },
  {
    label: 'ข้อมูล',
    items: [
      { path: 'clubs', title: 'ชมรม', icon: Users },
      { path: 'equipment', title: 'อุปกรณ์', icon: Box },
      { path: 'loans', title: 'ยืม–คืน', icon: ShoppingBag },
      { path: 'users', title: 'ผู้ใช้และสิทธิ์', icon: User },
      { path: 'archive', title: 'รายการที่จัดเก็บ', icon: Archive },
    ],
  },
  {
    label: 'ระบบ',
    items: [
      { path: 'rules', title: 'กติกากลาง', icon: SlidersHorizontal },
      { path: 'audit', title: 'ประวัติการทำงาน', icon: History },
      { path: 'manual', title: 'คู่มือ', icon: Book },
    ],
  },
]

export const pathOf = (path: string) => (path ? `${HOME}/${path}` : HOME)

/** Page title in the top bar. */
export function titleOf(pathname: string): string {
  const current = pathname.replace(/\/+$/, '')
  const item = NAV_GROUPS.flatMap((group) => group.items).find(
    (entry) => pathOf(entry.path) === current,
  )
  return item?.title ?? 'ไม่พบหน้าที่ต้องการ'
}

/** A page with one item open; the page reads `open` from the URL. */
export function searchPath(page: string, id: string): string {
  return `${HOME}/${page}?open=${encodeURIComponent(id)}`
}
