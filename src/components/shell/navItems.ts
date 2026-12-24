import type { LucideIcon } from 'lucide-react'
import {
  BarChart3,
  Boxes,
  CalendarCheck,
  HandCoins,
  LayoutDashboard,
  Package,
  ReceiptIndianRupee,
  ShoppingCart,
  Tag,
  Tags,
  Truck,
  UserCog,
  Users,
  WalletCards,
} from 'lucide-react'

export type NavItem = { label: string; path: string; icon: LucideIcon }
export type NavSection = { label: string; items: NavItem[] }

export const DASHBOARD: NavItem = { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard }
const SALES: NavItem = { label: 'Sales', path: '/sales', icon: ReceiptIndianRupee }
const DUES: NavItem = { label: 'Dues', path: '/payments/dues', icon: HandCoins }

export const NAV_SECTIONS: NavSection[] = [
  {
    label: 'Billing',
    items: [
      SALES,
      { label: 'Purchases', path: '/purchase', icon: ShoppingCart },
      { label: 'Customers', path: '/customer', icon: Users },
      { label: 'Suppliers', path: '/suppliers', icon: Truck },
    ],
  },
  {
    label: 'Money',
    items: [
      DUES,
      { label: 'Payments', path: '/payments', icon: WalletCards },
      { label: 'Money report', path: '/payments/analytics', icon: BarChart3 },
    ],
  },
  {
    label: 'Stock',
    items: [
      { label: 'Products', path: '/products', icon: Package },
      { label: 'Stock history', path: '/stocks', icon: Boxes },
      { label: 'Categories', path: '/category', icon: Tags },
      { label: 'Brands', path: '/brands', icon: Tag },
      { label: 'Product report', path: '/product-analytics', icon: BarChart3 },
    ],
  },
  {
    label: 'Team',
    items: [
      { label: 'Staff', path: '/staff', icon: UserCog },
      { label: 'Attendance & pay', path: '/attendance', icon: CalendarCheck },
    ],
  },
]

/** Shown in the bottom bar on phones, two on each side of the New bill button. */
export const PHONE_TABS: NavItem[] = [{ ...DASHBOARD, label: 'Home' }, SALES, DUES]

const ALL_ITEMS = [DASHBOARD, ...NAV_SECTIONS.flatMap((section) => section.items)]

/** The most specific menu item for a path: /payments/dues wins over /payments. */
export const activePath = (pathname: string) =>
  ALL_ITEMS.map((item) => item.path)
    .filter((path) => pathname === path || pathname.startsWith(`${path}/`))
    .sort((a, b) => b.length - a.length)[0]
