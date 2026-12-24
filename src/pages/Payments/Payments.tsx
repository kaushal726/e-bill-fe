import { Text } from '@chakra-ui/react'
import { WalletCards } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { API_ENDPOINTS } from '@/api/apiEndpoints'
import { AddButton } from '@/components/data/AddButton'
import { DataPanel } from '@/components/data/DataPanel'
import { TwoLine, type Column } from '@/components/data/DataTable'
import { ListEmpty } from '@/components/data/ListEmpty'
import { ListToolbar } from '@/components/data/ListToolbar'
import { PERIOD_FILTER, periodParams } from '@/components/data/listOptions'
import { StatStrip } from '@/components/data/StatStrip'
import { PaymentDrawer } from '@/components/payments/PaymentDrawer'
import { PaymentModal } from '@/components/payments/PaymentModal'
import { Page } from '@/components/shell/Page'
import { useApiQuery } from '@/hooks/useApi'
import { useListState } from '@/hooks/useListState'
import type { DuesSummary, Pagination, Payment } from '@/types/models'
import { formatDate, formatShortDate, PERIODS } from '@/utils/dates'
import { formatMoney } from '@/utils/format'
import { describeModes, PAYMENT_MODES } from '@/utils/paymentSplits'

const TYPE_TABS = [
  { value: '', label: 'All' },
  { value: 'customer', label: 'Received' },
  { value: 'supplier', label: 'Paid' },
] as const

const Amount = ({ payment }: { payment: Payment }) => {
  const isReceived = payment.paidToType === 'customer'
  return (
    <Text as="span" fontWeight="700" color={isReceived ? 'good' : 'ink'}>
      {isReceived ? '+' : '-'} {formatMoney(payment.amount)}
    </Text>
  )
}

const modesOf = (row: Payment) => describeModes(row.paymentSplits, row.paymentMode)

const COLUMNS: Column<Payment>[] = [
  {
    header: 'Name',
    width: '34%',
    render: (row) => (
      <TwoLine
        title={row.party.name}
        text={row.paidToType === 'customer' ? 'Received from customer' : 'Paid to supplier'}
      />
    ),
  },
  { header: 'Date', render: (row) => formatDate(row.paymentDate) },
  { header: 'Paid by', render: modesOf },
  { header: 'Note', wideOnly: true, render: (row) => row.note || '-' },
  { header: 'Amount', align: 'right', render: (row) => <Amount payment={row} /> },
]

type PaymentReply = {
  payments: Payment[]
  totals: { received: number; paid: number }
  pagination: Pagination
}

const Payments = () => {
  const navigate = useNavigate()
  const list = useListState(['paidToType', 'paymentMode', 'period'])
  const [opened, setOpened] = useState<Payment | null>(null)
  const [isAdding, setAdding] = useState(false)
  const { period, ...filters } = list.filters
  const query = useApiQuery<PaymentReply>(API_ENDPOINTS.PAYMENT.BASE, {
    page: list.page,
    limit: 20,
    search: list.search,
    ...filters,
    ...periodParams(period),
  })
  const { data: dues } = useApiQuery<DuesSummary>(API_ENDPOINTS.PAYMENT.SUMMARY)
  const totals = query.data?.totals
  const periodLabel = PERIODS.find(({ value }) => value === (period || 'all'))?.label

  return (
    <Page
      title="Payments"
      actions={<AddButton label="Add payment" onClick={() => setAdding(true)} />}
    >
      <StatStrip
        isLoading={query.isLoading}
        stats={[
          {
            label: 'Collected on dues',
            value: formatMoney(totals?.received),
            hint: `${periodLabel}, money taken with a bill is not counted here`,
          },
          { label: 'Paid to suppliers', value: formatMoney(totals?.paid), hint: periodLabel },
          {
            label: 'Still to collect',
            value: formatMoney(dues?.customer.receivableAmount),
            hint: 'See dues',
            tone: 'bad',
            onClick: () => navigate('/payments/dues'),
          },
        ]}
      />
      <DataPanel
        query={query}
        rows={query.data?.payments}
        rowKey={(row) => row._id}
        columns={COLUMNS}
        onOpen={setOpened}
        phoneRow={(row) => ({
          avatar: row.party.name,
          title: row.party.name,
          subtitle: `${formatShortDate(row.paymentDate)}, ${modesOf(row)}`,
          value: <Amount payment={row} />,
        })}
        pagination={query.data?.pagination}
        onPageChange={list.setPage}
        toolbar={
          <ListToolbar
            list={list}
            searchPlaceholder="Search name or note"
            tabs={{ key: 'paidToType', label: 'Payment type', options: TYPE_TABS }}
            filters={[
              PERIOD_FILTER,
              {
                key: 'paymentMode',
                label: 'Paid by',
                allLabel: 'Any mode',
                options: PAYMENT_MODES,
              },
            ]}
          />
        }
        empty={
          <ListEmpty
            icon={WalletCards}
            hasFilters={list.hasFilters}
            onClear={list.clearAll}
            title="No payments yet"
            text="Money received against dues, and paid to suppliers, shows up here."
            actionLabel="Add payment"
            onAction={() => setAdding(true)}
          />
        }
      />
      {opened && <PaymentDrawer payment={opened} onClose={() => setOpened(null)} />}
      <PaymentModal open={isAdding} onClose={() => setAdding(false)} />
    </Page>
  )
}

export default Payments
