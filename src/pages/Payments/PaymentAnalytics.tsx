import { Box, Button, Grid, HStack, SimpleGrid, Skeleton, Stack, Text } from '@chakra-ui/react'
import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { API_ENDPOINTS } from '@/api/apiEndpoints'
import { CHART_COLORS } from '@/components/charts/chartStyle'
import { MoneyTrend } from '@/components/charts/MoneyTrend'
import { Panel } from '@/components/data/Panel'
import { PeriodPicker } from '@/components/data/PeriodPicker'
import { ErrorState } from '@/components/data/States'
import { StatStrip } from '@/components/data/StatStrip'
import { Facts, LineList, LineRow } from '@/components/details/DetailParts'
import { PartyDrawer } from '@/components/party/PartyDrawer'
import { Page } from '@/components/shell/Page'
import { useApiQuery } from '@/hooks/useApi'
import type { PartyDue, PaymentAnalytics as Report } from '@/types/models'
import { periodRange, type PeriodKey } from '@/utils/dates'
import { formatMoney, pluralize } from '@/utils/format'
import { MODE_LABELS } from '@/utils/paymentSplits'

type Period = Report['period']

const ModeBar = ({ amount, max, color }: { amount: number; max: number; color: string }) => (
  <HStack gap="3">
    <Box flex="1" h="8px" borderRadius="full" bg="surface.sunken">
      <Box h="full" borderRadius="full" bg={color} w={`${max ? (amount / max) * 100 : 0}%`} />
    </Box>
    <Text
      w="104px"
      textAlign="right"
      fontSize="sm"
      fontWeight="600"
      fontVariantNumeric="tabular-nums"
    >
      {formatMoney(amount)}
    </Text>
  </HStack>
)

const ByMode = ({ byMode }: { byMode: Period['byMode'] }) => {
  const max = Math.max(0, ...byMode.flatMap(({ moneyIn, moneyOut }) => [moneyIn, moneyOut]))
  if (byMode.length === 0) {
    return (
      <Text fontSize="sm" color="ink.muted">
        No money moved in this period.
      </Text>
    )
  }
  return (
    <Stack gap="4">
      {byMode.map(({ mode, moneyIn, moneyOut }) => (
        <Box key={mode}>
          <Text fontSize="sm" fontWeight="600" mb="1">
            {MODE_LABELS[mode]}
          </Text>
          <ModeBar amount={moneyIn} max={max} color={CHART_COLORS.in} />
          <ModeBar amount={moneyOut} max={max} color={CHART_COLORS.out} />
        </Box>
      ))}
    </Stack>
  )
}

/** Where the money of the period came from and went. */
const Breakdown = ({ period }: { period: Period }) => (
  <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
    <Facts
      items={[
        { label: 'Taken with bills', value: formatMoney(period.moneyIn.atBilling) },
        { label: 'Collected later', value: formatMoney(period.moneyIn.later) },
        { label: 'Received', value: formatMoney(period.moneyIn.total), strong: true, tone: 'good' },
      ]}
    />
    <Facts
      items={[
        { label: 'Paid with purchases', value: formatMoney(period.moneyOut.atBilling) },
        { label: 'Paid later', value: formatMoney(period.moneyOut.later) },
        { label: 'Paid out', value: formatMoney(period.moneyOut.total), strong: true, tone: 'bad' },
      ]}
    />
  </SimpleGrid>
)

type TopDuesProps = {
  title: string
  rows: PartyDue[]
  emptyText: string
  onOpen: (row: PartyDue) => void
  onSeeAll: () => void
}

const TopDues = ({ title, rows, emptyText, onOpen, onSeeAll }: TopDuesProps) => (
  <Panel
    title={title}
    action={
      <Button variant="ghost" size="sm" h="40px" onClick={onSeeAll}>
        See all
      </Button>
    }
  >
    <Box px={{ base: '4', md: '5' }} pb="5">
      {rows.length === 0 ? (
        <Text fontSize="sm" color="ink.muted">
          {emptyText}
        </Text>
      ) : (
        <LineList>
          {rows.map((row) => (
            <LineRow
              key={row.partyId ?? row.partyName}
              title={row.partyName}
              text={`Waiting ${pluralize(row.oldestDueDays, 'day')}`}
              value={formatMoney(row.totalDue)}
              onClick={() => onOpen(row)}
            />
          ))}
        </LineList>
      )}
    </Box>
  </Panel>
)

const ReportLoading = () => (
  <Stack gap="4" aria-label="Loading">
    <Skeleton h="130px" borderRadius="22px" />
    <Skeleton h="320px" borderRadius="22px" />
  </Stack>
)

const PaymentAnalytics = () => {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [opened, setOpened] = useState<PartyDue | null>(null)
  const periodKey = (params.get('period') || 'month') as PeriodKey
  const query = useApiQuery<Report>(API_ENDPOINTS.PAYMENT.ANALYTICS, periodRange(periodKey))
  const report = query.data

  const renderReport = ({ period, topReceivables, topPayables }: Report) => (
    <>
      <StatStrip
        stats={[
          {
            label: period.net >= 0 ? 'Money left over' : 'More went out than came in',
            value: formatMoney(Math.abs(period.net)),
            hint: 'received minus paid',
          },
          { label: 'Received', value: formatMoney(period.moneyIn.total), tone: 'good' },
          { label: 'Paid out', value: formatMoney(period.moneyOut.total), tone: 'bad' },
          {
            label: 'Sales',
            value: formatMoney(period.salesBilled),
            hint: pluralize(period.salesCount, 'bill'),
          },
        ]}
      />
      <Grid
        templateColumns={{ base: 'minmax(0, 1fr)', xl: 'minmax(0, 1.5fr) minmax(0, 1fr)' }}
        gap="4"
      >
        <Panel title="Received and paid">
          <Box px={{ base: '2', md: '5' }} pb="5">
            <MoneyTrend points={period.trend} unit={period.trendUnit} />
          </Box>
        </Panel>
        <Panel title="By payment mode" hint="Orange is received, teal is paid">
          <Box px={{ base: '4', md: '5' }} pb="5">
            <ByMode byMode={period.byMode} />
          </Box>
        </Panel>
      </Grid>
      <Panel title="Where it came from">
        <Box px={{ base: '4', md: '5' }} pb="5">
          <Breakdown period={period} />
        </Box>
      </Panel>
      <SimpleGrid columns={{ base: 1, lg: 2 }} gap="4">
        <TopDues
          title="Most to collect"
          rows={topReceivables}
          emptyText="Nobody owes you."
          onOpen={setOpened}
          onSeeAll={() => navigate('/payments/dues')}
        />
        <TopDues
          title="Most to pay"
          rows={topPayables}
          emptyText="You owe nothing."
          onOpen={setOpened}
          onSeeAll={() => navigate('/payments/dues?type=supplier')}
        />
      </SimpleGrid>
    </>
  )

  return (
    <Page
      title="Money report"
      actions={
        <PeriodPicker
          value={periodKey}
          onChange={(period) => setParams({ period }, { replace: true })}
        />
      }
    >
      {query.isLoading && <ReportLoading />}
      {query.isError && (
        <Panel>
          <ErrorState onRetry={query.refetch} />
        </Panel>
      )}
      {report && renderReport(report)}
      <PartyDrawer
        party={
          opened && {
            type: opened.paidToType,
            id: opened.partyId,
            name: opened.partyName,
            mobileNumber: opened.mobileNumber,
          }
        }
        onClose={() => setOpened(null)}
      />
    </Page>
  )
}

export default PaymentAnalytics
