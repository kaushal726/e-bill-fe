import { AbsoluteCenter, Box, Grid, HStack, ProgressCircle, Stack, Text } from '@chakra-ui/react'
import { ArrowDownRight, ArrowUpRight, Boxes, CreditCard, Package2, Users } from 'lucide-react'
import type { ReactNode } from 'react'
import type { DashboardStats } from '@/hooks/useDashboardStats'
import { formatQty, pluralize } from '@/utils/format'
import { DashboardCard } from './cards'
import { rupees, signedPercent } from './dashboardFormat'

export const HERO_BACKGROUND =
  'radial-gradient(circle at top right, rgba(249,115,22,0.30), transparent 28%), radial-gradient(circle at bottom left, rgba(56,189,248,0.18), transparent 24%), linear-gradient(125deg, #0f172a 0%, #111827 38%, #0f766e 100%)'

const GlassTile = ({
  label,
  value,
  helper,
}: {
  label: string
  value: string
  helper: ReactNode
}) => (
  <Box bg="whiteAlpha.100" p={4} borderRadius="24px" minW="0">
    <Text fontSize="sm" color="whiteAlpha.800">
      {label}
    </Text>
    <Text mt={2} fontSize="2xl" fontWeight="800" letterSpacing="-0.02em">
      {value}
    </Text>
    <Box mt={2} fontSize="sm" color="whiteAlpha.800">
      {helper}
    </Box>
  </Box>
)

const Counts = ({ totals }: { totals: DashboardStats['totals'] }) => (
  <Grid templateColumns="repeat(2, 1fr)" gap={3}>
    {[
      { label: 'Products', value: totals.products, icon: <Package2 size={16} /> },
      { label: 'Customers', value: totals.customers, icon: <Users size={16} /> },
      { label: 'Categories', value: totals.categories, icon: <Boxes size={16} /> },
      { label: 'Suppliers', value: totals.suppliers, icon: <CreditCard size={16} /> },
    ].map((item) => (
      <Box key={item.label} p={4} borderRadius="22px" bg="gray.50">
        <HStack justify="space-between" mb={2} color="gray.500">
          <Text fontSize="sm">{item.label}</Text>
          {item.icon}
        </HStack>
        <Text fontSize="3xl" lineHeight="1.1" fontWeight="800" color="gray.900">
          {formatQty(item.value)}
        </Text>
      </Box>
    ))}
  </Grid>
)

const AdvanceShare = ({ advance, sales }: { advance: number; sales: number }) => {
  const percent = sales > 0 ? Math.min((advance / sales) * 100, 100) : 0
  return (
    <HStack
      mt={3}
      p={4}
      gap={4}
      borderRadius="24px"
      bg="orange.50"
      border="1px solid"
      borderColor="orange.100"
    >
      <ProgressCircle.Root value={percent} size="lg" colorPalette="orange">
        <ProgressCircle.Circle>
          <ProgressCircle.Track />
          <ProgressCircle.Range strokeLinecap="round" />
        </ProgressCircle.Circle>
        <AbsoluteCenter>
          <ProgressCircle.ValueText fontSize="xs" fontWeight="800" color="gray.900" />
        </AbsoluteCenter>
      </ProgressCircle.Root>
      <Box>
        <Text fontSize="sm" color="gray.600">
          Customer advance
        </Text>
        <Text fontSize="xl" fontWeight="800" color="gray.900">
          {rupees(advance)}
        </Text>
      </Box>
    </HStack>
  )
}

export const DashboardHero = ({ data }: { data: DashboardStats }) => {
  const { cashflow, growth } = data.kpis
  const GrowthIcon = growth.salesMoMPercent >= 0 ? ArrowUpRight : ArrowDownRight

  return (
    <Box p={{ md: 6, xl: 7 }} borderRadius="34px" color="white" bg={HERO_BACKGROUND}>
      <Grid
        templateColumns={{ base: 'minmax(0, 1fr)', xl: 'minmax(0, 1.3fr) minmax(0, 0.7fr)' }}
        gap={6}
      >
        <Stack gap={6} justify="space-between">
          <Box>
            <Text color="whiteAlpha.800">Sales this month</Text>
            <Text
              mt={2}
              fontSize={{ md: '6xl', xl: '7xl' }}
              lineHeight="1"
              fontWeight="800"
              letterSpacing="-0.05em"
            >
              {rupees(data.sales.thisMonth.total)}
            </Text>
            <HStack mt={4} color="orange.200" gap="1.5">
              <GrowthIcon size={18} aria-hidden />
              <Text fontWeight="600">
                {signedPercent(growth.salesMoMPercent)} from last month,{' '}
                {pluralize(data.sales.thisMonth.count, 'bill')}
              </Text>
            </HStack>
          </Box>
          <Grid templateColumns="repeat(3, minmax(0, 1fr))" gap={3}>
            <GlassTile
              label="Sales today"
              value={rupees(data.sales.today.total)}
              helper={pluralize(data.sales.today.count, 'bill')}
            />
            <GlassTile
              label="Net cashflow"
              value={rupees(cashflow.netCashflowThisMonth)}
              helper={`In ${rupees(cashflow.salesInflowThisMonth)}, out ${rupees(cashflow.purchaseOutflowThisMonth)}`}
            />
            <GlassTile
              label="Profit"
              value={rupees(data.profit.estimatedThisMonth)}
              helper={`${signedPercent(growth.profitMoMPercent)} from last month`}
            />
          </Grid>
        </Stack>
        <DashboardCard title="Your shop">
          <Counts totals={data.totals} />
          <AdvanceShare
            advance={data.due.customerAdvance.total}
            sales={data.sales.thisMonth.total}
          />
        </DashboardCard>
      </Grid>
    </Box>
  )
}
