import { ShoppingCart } from 'lucide-react'
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { API_ENDPOINTS } from '@/api/apiEndpoints'
import { PurchaseDrawer } from '@/components/bill/PurchaseDrawer'
import type { OpenedBill } from '@/components/bill/openedBill'
import { AddButton } from '@/components/data/AddButton'
import { DataPanel } from '@/components/data/DataPanel'
import { TwoLine, type Column } from '@/components/data/DataTable'
import { ListEmpty } from '@/components/data/ListEmpty'
import { ListToolbar } from '@/components/data/ListToolbar'
import { BILL_TABS, PERIOD_FILTER, periodParams } from '@/components/data/listOptions'
import { MoreMenu } from '@/components/data/MoreMenu'
import { SettlementBadge } from '@/components/data/StatusBadge'
import { StatStrip } from '@/components/data/StatStrip'
import { Page } from '@/components/shell/Page'
import { useApiQuery } from '@/hooks/useApi'
import { useListState } from '@/hooks/useListState'
import { useProductGroups } from '@/hooks/useProductGroups'
import type { Pagination, PaymentAnalytics, Purchase as PurchaseRow } from '@/types/models'
import { formatDate, formatShortDate, periodRange, PERIODS, type PeriodKey } from '@/utils/dates'
import { formatMoney, pluralize } from '@/utils/format'

const COLUMNS: Column<PurchaseRow>[] = [
  { header: 'Bill', width: '136px', render: (row) => <strong>{row.invoiceNumber}</strong> },
  {
    header: 'Supplier',
    render: (row) => (
      <TwoLine title={row.supplierName} text={row.supplierId?.mobileNumber ?? 'Walk-in'} />
    ),
  },
  { header: 'Date', width: '144px', wideOnly: true, render: (row) => formatDate(row.purchaseDate) },
  {
    header: 'Total',
    width: '136px',
    align: 'right',
    render: (row) => <strong>{formatMoney(row.totalAmount)}</strong>,
  },
  {
    header: 'To pay',
    width: '132px',
    align: 'right',
    render: (row) => (row.outstanding > 0 ? formatMoney(row.outstanding) : '-'),
  },
  { header: 'Status', width: '120px', render: (row) => <SettlementBadge value={row.settlement} /> },
]

const Purchase = () => {
  const navigate = useNavigate()
  const list = useListState(['settlement', 'period', 'supplierId'])
  // A bill that was just saved opens by itself, ready to share.
  const [opened, setOpened] = useState(useLocation().state as OpenedBill | null)
  const { suppliers } = useProductGroups()
  const { period, ...filters } = list.filters
  const statPeriod = (period || 'month') as PeriodKey
  const query = useApiQuery<{ purchases: PurchaseRow[]; pagination: Pagination }>(
    API_ENDPOINTS.PURCHASE.BASE,
    {
      page: list.page,
      limit: 20,
      search: list.search,
      ...filters,
      ...periodParams(period),
      sortBy: 'purchaseDate',
    },
  )
  const report = useApiQuery<PaymentAnalytics>(
    API_ENDPOINTS.PAYMENT.ANALYTICS,
    periodRange(statPeriod),
  )
  const stats = report.data
  const periodLabel = PERIODS.find(({ value }) => value === statPeriod)?.label.toLowerCase()

  return (
    <Page
      title="Purchases"
      actions={
        <>
          <MoreMenu baseUrl="/purchase" filename="purchases" />
          <AddButton label="New purchase" onClick={() => navigate('/purchase/new')} />
        </>
      }
    >
      <StatStrip
        sources={[report]}
        stats={[
          {
            label: `Purchases, ${periodLabel}`,
            value: formatMoney(stats?.period.purchasesBilled),
            hint: pluralize(stats?.period.purchasesCount ?? 0, 'bill'),
          },
          {
            label: 'Money paid',
            value: formatMoney(stats?.period.moneyOut.total),
            hint: periodLabel,
          },
          {
            label: 'To pay',
            value: formatMoney(stats?.summary.supplier.payableAmount),
            hint: `to ${pluralize(stats?.summary.supplier.dueCount ?? 0, 'supplier')}`,
            tone: 'bad',
            onClick: () => navigate('/payments/dues?type=supplier'),
          },
        ]}
      />
      <DataPanel
        query={query}
        rows={query.data?.purchases}
        rowKey={(row) => row._id}
        columns={COLUMNS}
        onOpen={(row) => setOpened({ id: row._id, title: row.invoiceNumber })}
        phoneRow={(row) => ({
          avatar: row.supplierName,
          title: row.supplierName,
          subtitle: `${row.invoiceNumber}, ${formatShortDate(row.purchaseDate)}`,
          value: formatMoney(row.totalAmount),
          badge: <SettlementBadge value={row.settlement} />,
        })}
        pagination={query.data?.pagination}
        onPageChange={list.setPage}
        toolbar={
          <ListToolbar
            list={list}
            searchPlaceholder="Search bill number or supplier"
            tabs={{ key: 'settlement', label: 'Payment status', options: BILL_TABS }}
            filters={[
              PERIOD_FILTER,
              {
                key: 'supplierId',
                label: 'Supplier',
                allLabel: 'All suppliers',
                options: suppliers,
              },
            ]}
          />
        }
        empty={
          <ListEmpty
            icon={ShoppingCart}
            hasFilters={list.hasFilters}
            onClear={list.clearAll}
            title="No purchases yet"
            text="Add what you buy, and stock goes up by itself."
            actionLabel="New purchase"
            onAction={() => navigate('/purchase/new')}
          />
        }
      />
      {opened && (
        <PurchaseDrawer
          purchaseId={opened.id}
          title={opened.title}
          onClose={() => setOpened(null)}
        />
      )}
    </Page>
  )
}

export default Purchase
