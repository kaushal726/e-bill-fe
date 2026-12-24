import { Text } from '@chakra-ui/react'
import { Boxes } from 'lucide-react'
import { useState } from 'react'
import { API_ENDPOINTS } from '@/api/apiEndpoints'
import { AddButton } from '@/components/data/AddButton'
import { DataPanel } from '@/components/data/DataPanel'
import type { Column } from '@/components/data/DataTable'
import { ListEmpty } from '@/components/data/ListEmpty'
import { ListToolbar } from '@/components/data/ListToolbar'
import { PERIOD_FILTER, periodParams } from '@/components/data/listOptions'
import { BigFigure, Facts } from '@/components/details/DetailParts'
import { DetailsDrawer } from '@/components/details/DetailsDrawer'
import { StockAdjustForm } from '@/components/products/StockAdjustForm'
import { signedQty, STOCK_SOURCES } from '@/components/products/stockMoves'
import { Page } from '@/components/shell/Page'
import { useApiQuery } from '@/hooks/useApi'
import { useListState } from '@/hooks/useListState'
import type { Pagination, StockMove } from '@/types/models'
import { formatDateTime } from '@/utils/dates'

const TYPE_TABS = [
  { value: '', label: 'All' },
  { value: 'IN', label: 'Stock in' },
  { value: 'OUT', label: 'Stock out' },
] as const

const SOURCE_OPTIONS = Object.entries(STOCK_SOURCES).map(([value, label]) => ({ value, label }))

const Change = ({ move }: { move: StockMove }) => (
  <Text as="span" fontWeight="600" color={move.type === 'IN' ? 'good' : 'bad'}>
    {signedQty(move)}
  </Text>
)

const productName = (move: StockMove) => move.productId?.name ?? 'Deleted product'

const COLUMNS: Column<StockMove>[] = [
  { header: 'Product', width: '36%', render: (row) => <strong>{productName(row)}</strong> },
  { header: 'Reason', render: (row) => STOCK_SOURCES[row.source] },
  { header: 'When', render: (row) => formatDateTime(row.createdAt) },
  { header: 'Change', align: 'right', render: (row) => <Change move={row} /> },
]

const Stocks = () => {
  const list = useListState(['type', 'source', 'period'])
  const [opened, setOpened] = useState<StockMove | null>(null)
  const [isAdjusting, setAdjusting] = useState(false)
  const { period, ...filters } = list.filters
  const { fromDate, toDate } = periodParams(period)
  const query = useApiQuery<{ history: StockMove[]; pagination: Pagination }>(
    API_ENDPOINTS.STOCK_HISTORY.BASE,
    {
      page: list.page,
      limit: 20,
      search: list.search,
      ...filters,
      startDate: fromDate,
      endDate: toDate,
    },
  )

  return (
    <Page
      title="Stock history"
      actions={<AddButton label="Change stock" onClick={() => setAdjusting(true)} />}
    >
      <DataPanel
        query={query}
        rows={query.data?.history}
        rowKey={(row) => row._id}
        columns={COLUMNS}
        onOpen={setOpened}
        phoneRow={(row) => ({
          title: productName(row),
          subtitle: `${STOCK_SOURCES[row.source]}, ${formatDateTime(row.createdAt)}`,
          value: <Change move={row} />,
        })}
        pagination={query.data?.pagination}
        onPageChange={list.setPage}
        toolbar={
          <ListToolbar
            list={list}
            searchPlaceholder="Search by product"
            tabs={{ key: 'type', label: 'Direction', options: TYPE_TABS }}
            filters={[
              { key: 'source', label: 'Reason', allLabel: 'All reasons', options: SOURCE_OPTIONS },
              PERIOD_FILTER,
            ]}
          />
        }
        empty={
          <ListEmpty
            icon={Boxes}
            hasFilters={list.hasFilters}
            onClear={list.clearAll}
            title="No stock changes yet"
            text="Bills, purchases and corrections show up here."
          />
        }
      />
      {opened && (
        <DetailsDrawer
          open
          onClose={() => setOpened(null)}
          title={productName(opened)}
          subtitle={formatDateTime(opened.createdAt)}
        >
          <BigFigure
            label={opened.type === 'IN' ? 'Stock in' : 'Stock out'}
            value={signedQty(opened)}
            tone={opened.type === 'IN' ? 'good' : 'bad'}
          />
          <Facts
            items={[
              { label: 'Reason', value: STOCK_SOURCES[opened.source] },
              { label: 'When', value: formatDateTime(opened.createdAt) },
              { label: 'Note', value: opened.note },
            ]}
          />
        </DetailsDrawer>
      )}
      {isAdjusting && <StockAdjustForm onClose={() => setAdjusting(false)} />}
    </Page>
  )
}

export default Stocks
