import { Text } from '@chakra-ui/react'
import { Package } from 'lucide-react'
import { useState } from 'react'
import { API_ENDPOINTS } from '@/api/apiEndpoints'
import { AddButton } from '@/components/data/AddButton'
import { DataPanel } from '@/components/data/DataPanel'
import { TwoLine, type Column } from '@/components/data/DataTable'
import { ListEmpty } from '@/components/data/ListEmpty'
import { ListToolbar } from '@/components/data/ListToolbar'
import { MoreMenu } from '@/components/data/MoreMenu'
import { StatStrip } from '@/components/data/StatStrip'
import { ProductDrawer } from '@/components/products/ProductDrawer'
import { ProductForm } from '@/components/products/ProductForm'
import { StockBadge } from '@/components/products/StockBadge'
import { Page } from '@/components/shell/Page'
import { useApiQuery } from '@/hooks/useApi'
import { useListState } from '@/hooks/useListState'
import { useProductGroups } from '@/hooks/useProductGroups'
import type { Pagination, Product, ProductStat } from '@/types/models'
import { formatMoney, formatQty, titleCase } from '@/utils/format'

const STOCK_TABS = [
  { value: '', label: 'All' },
  { value: 'true', label: 'Low stock' },
] as const

const COLUMNS: Column<Product>[] = [
  {
    header: 'Product',
    width: '38%',
    render: (row) => (
      <TwoLine title={row.name} text={[row.size, row.color].filter(Boolean).join(', ')} />
    ),
  },
  { header: 'Category', wideOnly: true, render: (row) => titleCase(row.categoryId?.name) || '-' },
  { header: 'Price', align: 'right', render: (row) => formatMoney(row.sellingPrice) },
  {
    header: 'Stock',
    align: 'right',
    render: (row) => (
      <Text as="span" fontWeight="600">
        {formatQty(row.stock)}{' '}
        <Text as="span" color="ink.muted" fontWeight="400">
          {row.unit}
        </Text>
      </Text>
    ),
  },
  { header: 'Status', width: '130px', render: (row) => <StockBadge product={row} /> },
]

type ProductReply = { products: Product[]; pagination: Pagination }
type ProductSummary = {
  products: ProductStat[]
  summary: { totalProducts: number; totalStockValue: number; lowStockCount: number }
}

const Products = () => {
  const list = useListState(['lowStock', 'categoryId', 'brandId', 'supplierId'])
  const [opened, setOpened] = useState<Product | null>(null)
  const [isAdding, setAdding] = useState(false)
  const groups = useProductGroups()
  const query = useApiQuery<ProductReply>(API_ENDPOINTS.PRODUCTS.SEARCH, {
    page: list.page,
    limit: 20,
    search: list.search,
    ...list.filters,
  })
  const { data: report, isLoading } = useApiQuery<ProductSummary>(API_ENDPOINTS.PRODUCTS.ANALYTICS)
  const summary = report?.summary

  return (
    <Page
      title="Products"
      actions={
        <>
          <MoreMenu baseUrl="/products" filename="products" />
          <AddButton label="Add product" onClick={() => setAdding(true)} />
        </>
      }
    >
      <StatStrip
        isLoading={isLoading}
        stats={[
          {
            label: 'Stock value',
            value: formatMoney(summary?.totalStockValue),
            hint: 'at cost price',
          },
          { label: 'Products', value: formatQty(summary?.totalProducts) },
          {
            label: 'Low or out of stock',
            value: formatQty(summary?.lowStockCount),
            tone: summary?.lowStockCount ? 'bad' : 'good',
            onClick: () => list.setFilters({ lowStock: 'true' }),
          },
        ]}
      />
      <DataPanel
        query={query}
        rows={query.data?.products}
        rowKey={(row) => row._id}
        columns={COLUMNS}
        onOpen={setOpened}
        phoneRow={(row) => ({
          title: row.name,
          subtitle: `${formatQty(row.stock)} ${row.unit}${row.categoryId ? `, ${titleCase(row.categoryId.name)}` : ''}`,
          value: formatMoney(row.sellingPrice),
          badge: row.stock <= row.minimumStock && <StockBadge product={row} />,
        })}
        pagination={query.data?.pagination}
        onPageChange={list.setPage}
        toolbar={
          <ListToolbar
            list={list}
            searchPlaceholder="Search products"
            tabs={{ key: 'lowStock', label: 'Stock level', options: STOCK_TABS }}
            filters={[
              {
                key: 'categoryId',
                label: 'Category',
                allLabel: 'All categories',
                options: groups.categories,
              },
              { key: 'brandId', label: 'Brand', allLabel: 'All brands', options: groups.brands },
              {
                key: 'supplierId',
                label: 'Supplier',
                allLabel: 'All suppliers',
                options: groups.suppliers,
              },
            ]}
          />
        }
        empty={
          <ListEmpty
            icon={Package}
            hasFilters={list.hasFilters}
            onClear={list.clearAll}
            title="No products yet"
            text="Add what you sell, or import your list from Excel."
            actionLabel="Add product"
            onAction={() => setAdding(true)}
          />
        }
      />
      {opened && <ProductDrawer product={opened} onClose={() => setOpened(null)} />}
      {isAdding && <ProductForm onClose={() => setAdding(false)} />}
    </Page>
  )
}

export default Products
