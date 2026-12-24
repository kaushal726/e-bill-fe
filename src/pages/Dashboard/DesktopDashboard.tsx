import { Box, Button, Flex, Grid, Stack, Text } from '@chakra-ui/react'
import {
  AlertTriangle,
  BadgeIndianRupee,
  ChartNoAxesCombined,
  Package2,
  ReceiptText,
  Wallet,
} from 'lucide-react'
import { pluralize } from '@/utils/format'
import { CountGrid, DashboardCard, EmptyChart, StatTile, TintedPanel } from './cards'
import {
  CategoryStockChart,
  MonthlyChart,
  PaymentMixChart,
  TopProductsChart,
  WeekChart,
} from './charts'
import { rupees } from './dashboardFormat'
import { DashboardHero } from './DashboardHero'
import { RecentBills } from './RecentBills'
import type { DashboardView } from './useDashboardView'

const Tiles = ({ view: { data, go } }: { view: DashboardView }) => {
  const { exposure } = data.kpis
  return (
    <Grid
      templateColumns={{ md: 'repeat(2, minmax(0, 1fr))', xl: 'repeat(4, minmax(0, 1fr))' }}
      gap={4}
    >
      <StatTile
        label="To collect"
        value={rupees(exposure.receivable)}
        helper={`from ${pluralize(data.due.customerDue.count, 'person', 'people')}`}
        icon={<Wallet size={22} />}
        tone="warm"
        onClick={go('/payments/dues')}
      />
      <StatTile
        label="To pay"
        value={rupees(exposure.payable)}
        helper={`to ${pluralize(data.due.supplierDue.count, 'supplier')}`}
        icon={<Package2 size={22} />}
        tone="dark"
        onClick={go('/payments/dues?type=supplier')}
      />
      <StatTile
        label="Stock value"
        value={rupees(data.stock.stockValue.atPurchasePrice)}
        helper="at cost price"
        icon={<BadgeIndianRupee size={22} />}
        tone="cool"
        onClick={go('/products')}
      />
      <StatTile
        label="Purchases this month"
        value={rupees(data.purchases.thisMonth.total)}
        helper={pluralize(data.purchases.thisMonth.count, 'bill')}
        icon={<ReceiptText size={22} />}
        tone="dark"
        onClick={go('/purchase')}
      />
    </Grid>
  )
}

const ShopAlerts = ({ view: { data, go } }: { view: DashboardView }) => {
  const { present, absent, leave, totalStaff } = data.attendance.today
  return (
    <Stack gap={4}>
      <TintedPanel
        tint="orange"
        title="Stock alerts"
        icon={<AlertTriangle size={18} color="#ea580c" />}
      >
        <CountGrid
          columns={2}
          items={[
            { label: 'Out of stock', value: data.stock.outOfStock.count },
            { label: 'Low stock', value: data.stock.lowStock.count },
          ]}
        />
        <Button mt={3} w="full" variant="outline" h="40px" onClick={go('/products?lowStock=true')}>
          See products
        </Button>
      </TintedPanel>
      <TintedPanel
        tint="teal"
        title="Staff today"
        icon={<ChartNoAxesCombined size={18} color="#0f766e" />}
      >
        <CountGrid
          columns={4}
          items={[
            { label: 'Present', value: present },
            { label: 'Absent', value: absent },
            { label: 'Leave', value: leave },
            { label: 'Staff', value: totalStaff },
          ]}
        />
        <Button mt={3} w="full" variant="outline" h="40px" onClick={go('/attendance')}>
          Mark attendance
        </Button>
      </TintedPanel>
    </Stack>
  )
}

const TopCustomers = ({ view: { data } }: { view: DashboardView }) => {
  if (data.top.customers.length === 0) return <EmptyChart message="No customers yet" />
  return (
    <Stack gap={3}>
      {data.top.customers.map((customer, index) => (
        <Flex
          key={customer._id}
          justify="space-between"
          align="center"
          gap={3}
          px={4}
          py={3}
          borderRadius="20px"
          bg={index === 0 ? 'orange.50' : 'gray.50'}
        >
          <Box minW="0">
            <Text fontWeight="700" color="gray.900" truncate>
              {customer.name}
            </Text>
            <Text fontSize="sm" color="gray.500">
              {customer.mobileNumber}
            </Text>
          </Box>
          <Box textAlign="right" flexShrink={0}>
            <Text fontWeight="700" color="gray.900">
              {rupees(customer.totalPurchases)}
            </Text>
            <Text fontSize="sm" color={customer.balance > 0 ? 'orange.700' : 'teal.700'}>
              {customer.balance > 0 ? `${rupees(customer.balance)} due` : 'No dues'}
            </Text>
          </Box>
        </Flex>
      ))}
    </Stack>
  )
}

const SeeAll = ({ onClick }: { onClick: () => void }) => (
  <Button variant="ghost" size="sm" h="36px" onClick={onClick}>
    See all
  </Button>
)

export const DesktopDashboard = ({ view }: { view: DashboardView }) => {
  const { data, go, recentSales, recentPurchases, openSale, openPurchase } = view
  const { charts } = data
  const hasSales = charts.salesByStatus.some((item) => item.value > 0)

  return (
    <Stack gap={5}>
      <DashboardHero data={data} />
      <Tiles view={view} />

      <Grid
        templateColumns={{ md: 'minmax(0, 1fr)', xl: 'minmax(0, 1.45fr) minmax(0, 0.95fr)' }}
        gap={4}
      >
        <DashboardCard title="Last 7 days">
          <WeekChart data={charts.daily7} />
        </DashboardCard>
        <DashboardCard title="Sales by payment">
          {hasSales ? (
            <PaymentMixChart data={charts.salesByStatus} />
          ) : (
            <EmptyChart message="No sales yet" />
          )}
        </DashboardCard>
      </Grid>

      <Grid
        templateColumns={{ md: 'minmax(0, 1fr)', xl: 'minmax(0, 1.1fr) minmax(0, 0.9fr)' }}
        gap={4}
      >
        <DashboardCard title="Last 6 months">
          <MonthlyChart data={charts.monthly6} />
        </DashboardCard>
        <DashboardCard title="Stock by category">
          {charts.stockByCategory.length ? (
            <CategoryStockChart data={charts.stockByCategory} />
          ) : (
            <EmptyChart message="No stock yet" />
          )}
        </DashboardCard>
      </Grid>

      <Grid
        templateColumns={{ md: 'repeat(2, minmax(0, 1fr))', xl: 'repeat(3, minmax(0, 1fr))' }}
        gap={4}
      >
        <DashboardCard title="Needs attention">
          <ShopAlerts view={view} />
        </DashboardCard>
        <DashboardCard title="Recent sales" action={<SeeAll onClick={go('/sales')} />}>
          <RecentBills bills={recentSales} emptyText="No sales yet" onOpen={openSale} />
        </DashboardCard>
        <DashboardCard title="Recent purchases" action={<SeeAll onClick={go('/purchase')} />}>
          <RecentBills bills={recentPurchases} emptyText="No purchases yet" onOpen={openPurchase} />
        </DashboardCard>
      </Grid>

      <Grid
        templateColumns={{ md: 'minmax(0, 1fr)', xl: 'minmax(0, 0.85fr) minmax(0, 1.15fr)' }}
        gap={4}
      >
        <DashboardCard title="Top customers" action={<SeeAll onClick={go('/customer')} />}>
          <TopCustomers view={view} />
        </DashboardCard>
        <DashboardCard title="Top products" action={<SeeAll onClick={go('/product-analytics')} />}>
          {charts.topSellingProducts.length ? (
            <TopProductsChart data={charts.topSellingProducts} />
          ) : (
            <EmptyChart message="Nothing sold yet" />
          )}
        </DashboardCard>
      </Grid>
    </Stack>
  )
}
