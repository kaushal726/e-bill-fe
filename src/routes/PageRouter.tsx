import {
  createBrowserRouter,
  createRoutesFromElements,
  Navigate,
  Route,
  RouterProvider,
} from 'react-router-dom'
import { CrashScreen } from '@/components/common/CrashScreen'
import { ConfirmProvider } from '@/components/form/ConfirmProvider'
import { AppShell } from '@/components/shell/AppShell'
import SubscriptionGuard from '@/components/subscription/SubscriptionGuard'
import { Toaster } from '@/components/ui/toaster'
import { isAuthenticated } from '@/utils/authSession'
import { SUBSCRIPTION_ROUTE } from '@/utils/subscriptionAccess'
import { lazyPage } from './lazyPage'
import ProtectedRoutes from './ProtectedRoutes'
import { PublicRoutes } from './PublicRoutes'

const Attendance = lazyPage(() => import('@/pages/Attendance/Attendance'))
const BillEditor = lazyPage(() => import('@/pages/BillEditor/BillEditor'))
const Brand = lazyPage(() => import('@/pages/Brand/Brand'))
const Category = lazyPage(() => import('@/pages/Category/Category'))
const Customer = lazyPage(() => import('@/pages/Customer/Customer'))
const Dashboard = lazyPage(() => import('@/pages/Dashboard/Dashboard'))
const ForgotPassword = lazyPage(() => import('@/pages/ForgotPassword/ForgotPassword'))
const Landing = lazyPage(() => import('@/pages/Landing/Landing'))
const Login = lazyPage(() => import('@/pages/Login/Login'))
const PaymentAnalytics = lazyPage(() => import('@/pages/Payments/PaymentAnalytics'))
const PaymentDues = lazyPage(() => import('@/pages/Payments/PaymentDues'))
const Payments = lazyPage(() => import('@/pages/Payments/Payments'))
const ProductAnalytics = lazyPage(() => import('@/pages/ProductAnalytics/ProductAnalytics'))
const Products = lazyPage(() => import('@/pages/Products/Products'))
const Profile = lazyPage(() => import('@/pages/Profile/Profile'))
const Purchase = lazyPage(() => import('@/pages/Purchase/Purchase'))
const Sales = lazyPage(() => import('@/pages/Sales/Sales'))
const Staff = lazyPage(() => import('@/pages/Staff/Staff'))
const Stocks = lazyPage(() => import('@/pages/Stocks/Stocks'))
const Subscription = lazyPage(() => import('@/pages/Subscription/Subscription'))
const Suppliers = lazyPage(() => import('@/pages/Suppliers/Suppliers'))

const HomeRedirect = () => <Navigate to={isAuthenticated() ? '/dashboard' : '/'} replace />

const router = createBrowserRouter(
  createRoutesFromElements(
    <Route errorElement={<CrashScreen />}>
      <Route element={<PublicRoutes />}>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
      </Route>

      <Route element={<ProtectedRoutes />}>
        <Route element={<SubscriptionGuard />}>
          <Route path={SUBSCRIPTION_ROUTE} element={<Subscription />} />
          <Route element={<AppShell />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/sales" element={<Sales />} />
            <Route path="/sales/new" element={<BillEditor key="sale" kind="sale" />} />
            <Route path="/sales/:saleId/edit" element={<BillEditor key="edit" kind="sale" />} />
            <Route path="/purchase" element={<Purchase />} />
            <Route path="/purchase/new" element={<BillEditor key="purchase" kind="purchase" />} />
            <Route path="/customer" element={<Customer />} />
            <Route path="/suppliers" element={<Suppliers />} />
            <Route path="/payments" element={<Payments />} />
            <Route path="/payments/dues" element={<PaymentDues />} />
            <Route path="/payments/analytics" element={<PaymentAnalytics />} />
            <Route path="/products" element={<Products />} />
            <Route path="/product-analytics" element={<ProductAnalytics />} />
            <Route path="/stocks" element={<Stocks />} />
            <Route path="/category" element={<Category />} />
            <Route path="/brands" element={<Brand />} />
            <Route path="/staff" element={<Staff />} />
            <Route path="/attendance" element={<Attendance />} />
            <Route path="/profile" element={<Profile />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<HomeRedirect />} />
    </Route>,
  ),
)

const PageRouter = () => (
  <ConfirmProvider>
    <RouterProvider router={router} />
    <Toaster />
  </ConfirmProvider>
)

export default PageRouter
