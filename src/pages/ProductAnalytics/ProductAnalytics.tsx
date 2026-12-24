import { Text } from '@chakra-ui/react'
import { ChartColumn } from 'lucide-react'
import { useMemo, useState } from 'react'
import { API_ENDPOINTS } from '@/api/apiEndpoints'
import { DataPanel } from '@/components/data/DataPanel'
import { TwoLine, type Column } from '@/components/data/DataTable'
import { ListEmpty } from '@/components/data/ListEmpty'
import { ListToolbar } from '@/components/data/ListToolbar'
import { PeriodPicker } from '@/components/data/PeriodPicker'
import { StatStrip } from '@/components/data/StatStrip'
import { BigFigure, DetailSection, Facts } from '@/components/details/DetailParts'
import { DetailsDrawer } from '@/components/details/DetailsDrawer'
import { StockBadge } from '@/components/products/StockBadge'
import { Page } from '@/components/shell/Page'
import { useApiQuery } from '@/hooks/useApi'
import { useListState } from '@/hooks/useListState'
import type { ProductStat } from '@/types/models'
import { periodRange, type PeriodKey } from '@/utils/dates'
import { formatMoney, formatQty, titleCase } from '@/utils/format'
import { matchesText, paginate } from '@/utils/paging'

const VIEWS = [
  { value: '', label: 'Top sales' },
  { value: 'profit', label: 'Top profit' },
  { value: 'quantity', label: 'Most sold' },
  { value: 'unsold', label: 'Not selling' },
] as const

type Report = {
  products: ProductStat[]
  summary: {
    totalStockValue: number
    totalRevenue: number
    totalProfit: number
    zeroSalesCount: number
  }
}

const pickRows = (products: ProductStat[], view: string) => {
  if (view === 'unsold') {
    return products.filter((row) => row.totalSold === 0).sort((a, b) => b.stockValue - a.stockValue)
  }
  const sold = products.filter((row) => row.totalSold > 0)
  if (view === 'profit') return sold.sort((a, b) => b.profit - a.profit)
  if (view === 'quantity') return sold.sort((a, b) => b.totalSold - a.totalSold)
  return sold.sort((a, b) => b.revenue - a.revenue)
}

const Profit = ({ value }: { value: number }) => (
  <Text as="span" fontWeight="600" color={value < 0 ? 'bad' : 'good'}>
    {formatMoney(value)}
  </Text>
)

const describeRow = (row: ProductStat) =>
  row.isDeleted ? 'Deleted product' : titleCase(row.categoryName)

const COLUMNS: Column<ProductStat>[] = [
  {
    header: 'Product',
    width: '36%',
    render: (row) => <TwoLine title={row.name} text={describeRow(row)} />,
  },
  { header: 'Sold', align: 'right', render: (row) => `${formatQty(row.totalSold)} ${row.unit}` },
  { header: 'Sales', align: 'right', render: (row) => formatMoney(row.revenue) },
  { header: 'Profit', align: 'right', render: (row) => <Profit value={row.profit} /> },
  {
    header: 'In stock',
    align: 'right',
    wideOnly: true,
    render: (row) => `${formatQty(row.currentStock)} ${row.unit}`,
  },
]

const ProductReportDrawer = ({ row, onClose }: { row: ProductStat; onClose: () => void }) => (
  <DetailsDrawer
    open
    onClose={onClose}
    title={row.name}
    subtitle={[describeRow(row), titleCase(row.brandName)].filter(Boolean).join(', ')}
    badge={
      row.isDeleted ? undefined : (
        <StockBadge product={{ stock: row.currentStock, minimumStock: row.minimumStock }} />
      )
    }
  >
    <BigFigure
      label="Sales in this period"
      value={formatMoney(row.revenue)}
      hint={`${formatQty(row.totalSold)} ${row.unit} sold`}
    />
    <DetailSection title="Earning">
      <Facts
        items={[
          { label: 'Profit', value: <Profit value={row.profit} />, strong: true },
          { label: 'Selling price', value: formatMoney(row.sellingPrice) },
          { label: 'Cost price', value: formatMoney(row.purchasePrice) },
        ]}
      />
    </DetailSection>
    <DetailSection title="Stock">
      <Facts
        items={[
          { label: 'In stock', value: `${formatQty(row.currentStock)} ${row.unit}` },
          { label: 'Worth at cost', value: formatMoney(row.stockValue) },
          { label: 'Warns below', value: formatQty(row.minimumStock) },
        ]}
      />
    </DetailSection>
  </DetailsDrawer>
)

const ProductAnalytics = () => {
  const list = useListState(['view', 'period'])
  const [opened, setOpened] = useState<ProductStat | null>(null)
  const { view } = list.filters
  const period = (list.filters.period || 'month') as PeriodKey
  const query = useApiQuery<Report>(API_ENDPOINTS.PRODUCTS.ANALYTICS, periodRange(period))
  const summary = query.data?.summary

  const { rows, pagination } = useMemo(() => {
    const found = pickRows(query.data?.products ?? [], view).filter((row) =>
      matchesText(list.search, row.name, row.categoryName, row.brandName),
    )
    return paginate(found, list.page)
  }, [query.data, view, list.search, list.page])

  return (
    <Page
      title="Product report"
      actions={
        <PeriodPicker
          value={period}
          onChange={(value) => list.setFilters({ period: value === 'month' ? '' : value })}
        />
      }
    >
      <StatStrip
        isLoading={query.isLoading}
        stats={[
          {
            label: 'Sales',
            value: formatMoney(summary?.totalRevenue),
            hint: 'after discount, before GST',
          },
          {
            label: 'Profit',
            value: formatMoney(summary?.totalProfit),
            tone: (summary?.totalProfit ?? 0) < 0 ? 'bad' : 'good',
          },
          {
            label: 'Not sold',
            value: formatQty(summary?.zeroSalesCount),
            onClick: () => list.setFilters({ view: 'unsold' }),
          },
        ]}
      />
      <DataPanel
        query={query}
        rows={rows}
        rowKey={(row) => row._id}
        columns={COLUMNS}
        onOpen={setOpened}
        phoneRow={(row) => ({
          title: row.name,
          subtitle: `${formatQty(row.totalSold)} ${row.unit} sold, ${formatQty(row.currentStock)} left`,
          value: view === 'profit' ? <Profit value={row.profit} /> : formatMoney(row.revenue),
        })}
        pagination={pagination}
        onPageChange={list.setPage}
        toolbar={
          <ListToolbar
            list={list}
            searchPlaceholder="Search products"
            tabs={{ key: 'view', label: 'View', options: VIEWS }}
          />
        }
        empty={
          <ListEmpty
            icon={ChartColumn}
            hasFilters={!!list.search}
            onClear={list.clearAll}
            title={view === 'unsold' ? 'Everything is selling' : 'Nothing sold in this period'}
          />
        }
      />
      {opened && <ProductReportDrawer row={opened} onClose={() => setOpened(null)} />}
    </Page>
  )
}

export default ProductAnalytics
