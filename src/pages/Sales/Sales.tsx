import { ReceiptIndianRupee } from 'lucide-react'
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { API_ENDPOINTS } from '@/api/apiEndpoints'
import { SaleDrawer } from '@/components/bill/SaleDrawer'
import type { OpenedBill } from '@/components/bill/openedBill'
import { AddButton } from '@/components/data/AddButton'
import { DataPanel } from '@/components/data/DataPanel'
import { TwoLine, type Column } from '@/components/data/DataTable'
import { ListEmpty } from '@/components/data/ListEmpty'
import { ListToolbar } from '@/components/data/ListToolbar'
import { BILL_TABS, PERIOD_FILTER, periodParams } from '@/components/data/listOptions'
import { SettlementBadge } from '@/components/data/StatusBadge'
import { StatStrip } from '@/components/data/StatStrip'
import { Page } from '@/components/shell/Page'
import { useApiQuery } from '@/hooks/useApi'
import { useListState } from '@/hooks/useListState'
import type { Pagination, PaymentAnalytics, Sale, Staff } from '@/types/models'
import { formatDate, formatShortDate, periodRange, PERIODS, type PeriodKey } from '@/utils/dates'
import { formatMoney, pluralize } from '@/utils/format'

const COLUMNS: Column<Sale>[] = [
  { header: 'Bill', width: '136px', render: (row) => <strong>{row.invoiceNumber}</strong> },
  {
    header: 'Customer',
    render: (row) => (
      <TwoLine title={row.customerName} text={row.customerId?.mobileNumber ?? 'Walk-in'} />
    ),
  },
  { header: 'Date', width: '144px', wideOnly: true, render: (row) => formatDate(row.saleDate) },
  {
    header: 'Total',
    width: '136px',
    align: 'right',
    render: (row) => <strong>{formatMoney(row.totalAmount)}</strong>,
  },
  {
    header: 'Due',
    width: '132px',
    align: 'right',
    render: (row) => (row.outstanding > 0 ? formatMoney(row.outstanding) : '-'),
  },
  { header: 'Status', width: '120px', render: (row) => <SettlementBadge value={row.settlement} /> },
]

const Sales = () => {
  const navigate = useNavigate()
  const list = useListState(['settlement', 'period', 'staffId', 'customerId'])
  // A bill that was just saved opens by itself, ready to share.
  const [opened, setOpened] = useState(useLocation().state as OpenedBill | null)
  const { period, ...filters } = list.filters
  const statPeriod = (period || 'month') as PeriodKey
  const query = useApiQuery<{ sales: Sale[]; pagination: Pagination }>(API_ENDPOINTS.SALE.BASE, {
    page: list.page,
    limit: 20,
    search: list.search,
    ...filters,
    ...periodParams(period),
    sortBy: 'saleDate',
  })
  const report = useApiQuery<PaymentAnalytics>(
    API_ENDPOINTS.PAYMENT.ANALYTICS,
    periodRange(statPeriod),
  )
  const stats = report.data
  const { data: team } = useApiQuery<{ staff: Staff[] }>(API_ENDPOINTS.STAFF.BASE, {
    page: 1,
    limit: 100,
  })
  const periodLabel = PERIODS.find(({ value }) => value === statPeriod)?.label.toLowerCase()

  return (
    <Page
      title="Sales"
      actions={<AddButton desktopOnly label="New bill" onClick={() => navigate('/sales/new')} />}
    >
      <StatStrip
        sources={[report]}
        stats={[
          {
            label: `Sales, ${periodLabel}`,
            value: formatMoney(stats?.period.salesBilled),
            hint: pluralize(stats?.period.salesCount ?? 0, 'bill'),
          },
          {
            label: 'Money received',
            value: formatMoney(stats?.period.moneyIn.total),
            hint: periodLabel,
          },
          {
            label: 'To collect',
            value: formatMoney(stats?.summary.customer.receivableAmount),
            hint: `from ${pluralize(stats?.summary.customer.dueCount ?? 0, 'person', 'people')}`,
            tone: 'bad',
            onClick: () => navigate('/payments/dues'),
          },
        ]}
      />
      <DataPanel
        query={query}
        rows={query.data?.sales}
        rowKey={(row) => row._id}
        columns={COLUMNS}
        onOpen={(row) => setOpened({ id: row._id, title: row.invoiceNumber })}
        phoneRow={(row) => ({
          avatar: row.customerName,
          title: row.customerName,
          subtitle: `${row.invoiceNumber}, ${formatShortDate(row.saleDate)}`,
          value: formatMoney(row.totalAmount),
          badge: <SettlementBadge value={row.settlement} />,
        })}
        pagination={query.data?.pagination}
        onPageChange={list.setPage}
        toolbar={
          <ListToolbar
            list={list}
            searchPlaceholder="Search bill number or customer"
            tabs={{ key: 'settlement', label: 'Payment status', options: BILL_TABS }}
            filters={[
              PERIOD_FILTER,
              {
                key: 'staffId',
                label: 'Sold by',
                allLabel: 'All staff',
                options: (team?.staff ?? []).map(({ _id, name }) => ({ value: _id, label: name })),
              },
            ]}
          />
        }
        empty={
          <ListEmpty
            icon={ReceiptIndianRupee}
            hasFilters={list.hasFilters}
            onClear={list.clearAll}
            title="No bills yet"
            text="Make your first bill to see it here."
            actionLabel="New bill"
            onAction={() => navigate('/sales/new')}
          />
        }
      />
      {opened && (
        <SaleDrawer saleId={opened.id} title={opened.title} onClose={() => setOpened(null)} />
      )}
    </Page>
  )
}

export default Sales
