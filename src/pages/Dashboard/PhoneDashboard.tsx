import { Box, Center, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react'
import {
  AlertTriangle,
  Boxes,
  CalendarCheck,
  ChevronRight,
  HandCoins,
  PackagePlus,
  ShoppingCart,
  UserPlus,
  type LucideIcon,
} from 'lucide-react'
import { InstallCard } from '@/components/install/InstallCard'
import { formatMoneyShort, formatQty, pluralize } from '@/utils/format'
import { DashboardCard } from './cards'
import { WeekChart } from './charts'
import { rupees, signedPercent } from './dashboardFormat'
import { HERO_BACKGROUND } from './DashboardHero'
import { RecentBills } from './RecentBills'
import type { DashboardView } from './useDashboardView'

const TOP_PRODUCTS = 4

const SHORTCUTS: { label: string; path: string; icon: LucideIcon }[] = [
  { label: 'Collect', path: '/payments/dues', icon: HandCoins },
  { label: 'Purchase', path: '/purchase/new', icon: ShoppingCart },
  { label: 'Products', path: '/products', icon: PackagePlus },
  { label: 'Customers', path: '/customer', icon: UserPlus },
]

const Hero = ({ view: { data } }: { view: DashboardView }) => (
  <Box borderRadius="28px" bg={HERO_BACKGROUND} color="white" px="5" pt="5" pb="4">
    <Text fontSize="sm" color="whiteAlpha.800">
      Sales today
    </Text>
    <Text fontSize="32px" lineHeight="1.15" fontWeight="800" letterSpacing="-0.04em">
      {rupees(data.sales.today.total)}
    </Text>
    <Text fontSize="sm" color="whiteAlpha.800">
      {pluralize(data.sales.today.count, 'bill')}
    </Text>
    <HStack
      mt="4"
      pt="3.5"
      borderTopWidth="1px"
      borderColor="whiteAlpha.300"
      justify="space-between"
    >
      <Text fontSize="sm" color="whiteAlpha.800">
        This month
      </Text>
      <Text fontWeight="700">
        {rupees(data.sales.thisMonth.total)}{' '}
        <Text as="span" fontSize="sm" fontWeight="600" color="orange.200">
          {signedPercent(data.kpis.growth.salesMoMPercent)}
        </Text>
      </Text>
    </HStack>
  </Box>
)

const Shortcuts = ({ go }: Pick<DashboardView, 'go'>) => (
  <SimpleGrid columns={4} gap="2" bg="white" borderRadius="24px" px="2" py="4">
    {SHORTCUTS.map(({ label, path, icon: Icon }) => (
      <Stack key={path} as="button" align="center" gap="1.5" onClick={go(path)}>
        <Center boxSize="50px" borderRadius="18px" bg="accent.soft" color="accent.text">
          <Icon size={21} aria-hidden />
        </Center>
        <Text fontSize="xs" fontWeight="600" color="gray.700">
          {label}
        </Text>
      </Stack>
    ))}
  </SimpleGrid>
)

/** Collect against pay as one scale, so the bigger side is seen at once. */
const DuesScale = ({ view: { data, go } }: { view: DashboardView }) => {
  const { receivable, payable } = data.kpis.exposure
  return (
    <DashboardCard title="Dues">
      <HStack h="14px" gap="3px" borderRadius="full" overflow="hidden" aria-hidden>
        <Box h="full" bg="#f97316" flexGrow={Math.max(receivable, 1)} flexBasis="0" minW="10px" />
        <Box h="full" bg="#0f766e" flexGrow={Math.max(payable, 1)} flexBasis="0" minW="10px" />
      </HStack>
      <HStack mt="3" justify="space-between" align="flex-start">
        <Box as="button" textAlign="left" minH="48px" onClick={go('/payments/dues')}>
          <Text fontSize="xs" color="gray.500">
            To collect
          </Text>
          <Text fontSize="md" fontWeight="800" color="orange.700">
            {rupees(receivable)}
          </Text>
        </Box>
        <Box as="button" textAlign="right" minH="48px" onClick={go('/payments/dues?type=supplier')}>
          <Text fontSize="xs" color="gray.500">
            To pay
          </Text>
          <Text fontSize="md" fontWeight="800" color="teal.700">
            {rupees(payable)}
          </Text>
        </Box>
      </HStack>
    </DashboardCard>
  )
}

type AlertRowProps = { icon: LucideIcon; title: string; text: string; onClick: () => void }

const AlertRow = ({ icon: Icon, title, text, onClick }: AlertRowProps) => (
  <HStack as="button" w="full" minH="60px" gap="3" textAlign="left" onClick={onClick}>
    <Center boxSize="42px" borderRadius="15px" bg="warm.soft" color="warm" flexShrink={0}>
      <Icon size={19} aria-hidden />
    </Center>
    <Box flex="1" minW="0">
      <Text fontSize="sm" fontWeight="600" color="gray.900">
        {title}
      </Text>
      <Text fontSize="xs" color="gray.500">
        {text}
      </Text>
    </Box>
    <ChevronRight size={18} color="#94a3b8" aria-hidden />
  </HStack>
)

const Alerts = ({ view: { data, go, stockAlerts } }: { view: DashboardView }) => {
  const { present, totalStaff } = data.attendance.today
  return (
    <Box bg="white" borderRadius="24px" px="4" py="1.5">
      <AlertRow
        icon={stockAlerts ? AlertTriangle : Boxes}
        title={stockAlerts ? `${pluralize(stockAlerts, 'product')} running low` : 'Stock is fine'}
        text={`${data.stock.outOfStock.count} out of stock`}
        onClick={go(stockAlerts ? '/products?lowStock=true' : '/products')}
      />
      <AlertRow
        icon={CalendarCheck}
        title={`${present} of ${totalStaff} staff present`}
        text="Tap to mark attendance"
        onClick={go('/attendance')}
      />
    </Box>
  )
}

const TopProducts = ({ view: { data } }: { view: DashboardView }) => {
  const products = data.charts.topSellingProducts.slice(0, TOP_PRODUCTS)
  const best = Math.max(1, ...products.map(({ revenue }) => revenue))
  if (products.length === 0) return null
  return (
    <DashboardCard title="Top products">
      <Stack gap="3.5">
        {products.map(({ label, revenue, qtySold, unit }) => (
          <Box key={label}>
            <HStack justify="space-between" fontSize="sm" gap="3">
              <Text fontWeight="600" color="gray.900" truncate>
                {label}
              </Text>
              <Text fontWeight="700" color="gray.900" flexShrink={0}>
                {formatMoneyShort(revenue)}
              </Text>
            </HStack>
            <HStack mt="1.5" gap="3">
              <Box flex="1" h="7px" bg="gray.100" borderRadius="full">
                <Box h="full" w={`${(revenue / best) * 100}%`} bg="#0f766e" borderRadius="full" />
              </Box>
              <Text fontSize="xs" color="gray.500" minW="52px" textAlign="right">
                {formatQty(qtySold)} {unit}
              </Text>
            </HStack>
          </Box>
        ))}
      </Stack>
    </DashboardCard>
  )
}

/** Phones: today first, then what to do next. Reports stay on their own pages. */
export const PhoneDashboard = ({ view }: { view: DashboardView }) => (
  <Stack gap="3">
    <Hero view={view} />
    <InstallCard />
    <Shortcuts go={view.go} />
    <DuesScale view={view} />
    <Alerts view={view} />
    <DashboardCard title="Last 7 days">
      <WeekChart data={view.data.charts.daily7} height="190px" compact />
    </DashboardCard>
    <DashboardCard title="Recent sales">
      <RecentBills bills={view.recentSales} emptyText="No sales yet" onOpen={view.openSale} />
    </DashboardCard>
    <TopProducts view={view} />
  </Stack>
)
