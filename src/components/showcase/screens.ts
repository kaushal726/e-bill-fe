import desktopAttendance from '@/assets/landing/desktop-attendance.webp'
import desktopBill from '@/assets/landing/desktop-bill.webp'
import desktopDashboard from '@/assets/landing/desktop-dashboard.webp'
import desktopDues from '@/assets/landing/desktop-dues.webp'
import desktopProducts from '@/assets/landing/desktop-products.webp'
import phoneAttendance from '@/assets/landing/phone-attendance.webp'
import phoneBill from '@/assets/landing/phone-bill.webp'
import phoneDashboard from '@/assets/landing/phone-dashboard.webp'
import phoneDues from '@/assets/landing/phone-dues.webp'
import phoneProducts from '@/assets/landing/phone-products.webp'
import phoneReport from '@/assets/landing/phone-report.webp'
import tabletAttendance from '@/assets/landing/tablet-attendance.webp'
import tabletBill from '@/assets/landing/tablet-bill.webp'
import tabletDashboard from '@/assets/landing/tablet-dashboard.webp'
import tabletDues from '@/assets/landing/tablet-dues.webp'
import tabletProducts from '@/assets/landing/tablet-products.webp'

export type DeviceName = 'phone' | 'tablet' | 'computer'

/** Pictures of the real app with a sample shop, each taken at the three sizes. */
export const SCREENS = [
  {
    name: 'Dashboard',
    phone: phoneDashboard,
    tablet: tabletDashboard,
    computer: desktopDashboard,
  },
  { name: 'New bill', phone: phoneBill, tablet: tabletBill, computer: desktopBill },
  { name: 'Stock', phone: phoneProducts, tablet: tabletProducts, computer: desktopProducts },
  { name: 'Dues', phone: phoneDues, tablet: tabletDues, computer: desktopDues },
  {
    name: 'Attendance',
    phone: phoneAttendance,
    tablet: tabletAttendance,
    computer: desktopAttendance,
  },
] as const satisfies readonly ({ name: string } & Record<DeviceName, string>)[]

export const PHONE_REPORT = phoneReport
