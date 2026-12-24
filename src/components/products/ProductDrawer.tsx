import { Button, Text } from '@chakra-ui/react'
import { useState } from 'react'
import { API_ENDPOINTS } from '@/api/apiEndpoints'
import { request } from '@/api/request'
import { DeleteButton, EditButton } from '@/components/details/DetailActions'
import {
  BigFigure,
  DetailSection,
  Facts,
  LineList,
  LineRow,
} from '@/components/details/DetailParts'
import { DetailsDrawer } from '@/components/details/DetailsDrawer'
import { ConfirmModal } from '@/components/form/ConfirmModal'
import { useApiMutation, useApiQuery } from '@/hooks/useApi'
import type { Pagination, Product, StockMove } from '@/types/models'
import { formatDateTime } from '@/utils/dates'
import { productMargin } from '@/utils/billMath'
import { formatMoney, formatQty, titleCase } from '@/utils/format'
import { ProductForm } from './ProductForm'
import { StockAdjustForm } from './StockAdjustForm'
import { StockBadge } from './StockBadge'
import { signedQty, STOCK_SOURCES } from './stockMoves'

const RECENT_MOVES = 10

const describeDiscount = ({ discountType, discountValue }: Product) => {
  if (!discountValue) return undefined
  return discountType === 'percentage' ? `${formatQty(discountValue)}%` : formatMoney(discountValue)
}

const describeGst = ({ gstPercentage, gstInclusive }: Product) =>
  gstPercentage
    ? `${formatQty(gstPercentage)}%, ${gstInclusive ? 'included' : 'added on top'}`
    : 'None'

const RecentMoves = ({ productId }: { productId: string }) => {
  const { data } = useApiQuery<{ history: StockMove[]; pagination: Pagination }>(
    API_ENDPOINTS.STOCK_HISTORY.BASE,
    { productId, page: 1, limit: RECENT_MOVES },
  )
  if (!data?.history.length) return null
  return (
    <DetailSection title="Recent stock changes">
      <LineList>
        {data.history.map((move) => (
          <LineRow
            key={move._id}
            title={STOCK_SOURCES[move.source]}
            text={[formatDateTime(move.createdAt), move.note].filter(Boolean).join(', ')}
            value={
              <Text as="span" color={move.type === 'IN' ? 'good' : 'bad'}>
                {signedQty(move)}
              </Text>
            }
          />
        ))}
      </LineList>
    </DetailSection>
  )
}

type ProductDrawerProps = { product: Product; onClose: () => void }

export const ProductDrawer = ({ product: opened, onClose }: ProductDrawerProps) => {
  const [modal, setModal] = useState<'edit' | 'stock' | 'delete' | null>(null)
  // Same product, re-read after each change so the open drawer stays right.
  const { data } = useApiQuery<{ products: Product[] }>(API_ENDPOINTS.PRODUCTS.SEARCH, {
    ids: opened._id,
    page: 1,
    limit: 1,
  })
  const product = data?.products[0] ?? opened
  const remove = useApiMutation(
    () => request('delete', `${API_ENDPOINTS.PRODUCTS.DELETE}/${product._id}`),
    'Product deleted',
  )
  const margin = productMargin(product)

  return (
    <>
      <DetailsDrawer
        open
        onClose={onClose}
        title={product.name}
        subtitle={[product.categoryId?.name, product.brandId?.name]
          .map(titleCase)
          .filter(Boolean)
          .join(', ')}
        badge={<StockBadge product={product} />}
        actions={
          <>
            <DeleteButton onClick={() => setModal('delete')} />
            <EditButton onClick={() => setModal('edit')} />
            <Button onClick={() => setModal('stock')}>Change stock</Button>
          </>
        }
      >
        <BigFigure
          label="In stock"
          value={`${formatQty(product.stock)} ${product.unit}`}
          hint={`Worth ${formatMoney(product.stock * product.purchasePrice)} at cost, warns below ${formatQty(product.minimumStock)}`}
        />
        <DetailSection title="Price">
          <Facts
            items={[
              { label: 'Selling price', value: formatMoney(product.sellingPrice), strong: true },
              { label: 'Cost price', value: formatMoney(product.purchasePrice) },
              { label: 'Margin', value: formatMoney(margin), tone: margin >= 0 ? 'good' : 'bad' },
              { label: 'Discount', value: describeDiscount(product) },
              { label: 'GST', value: describeGst(product) },
            ]}
          />
        </DetailSection>
        <DetailSection title="Details">
          <Facts
            items={[
              { label: 'Category', value: titleCase(product.categoryId?.name) || 'None' },
              { label: 'Brand', value: titleCase(product.brandId?.name) },
              { label: 'Supplier', value: product.supplierId?.name },
              { label: 'Size', value: product.size },
              { label: 'Colour', value: product.color },
              { label: 'Material', value: product.material },
            ]}
          />
        </DetailSection>
        <RecentMoves productId={product._id} />
      </DetailsDrawer>

      {modal === 'edit' && <ProductForm product={product} onClose={() => setModal(null)} />}
      {modal === 'stock' && <StockAdjustForm product={product} onClose={() => setModal(null)} />}
      <ConfirmModal
        open={modal === 'delete'}
        onClose={() => setModal(null)}
        title="Delete this product?"
        text="It will not show up in new bills. Old bills stay as they are."
        isWorking={remove.isPending}
        onConfirm={() =>
          remove.mutate(undefined, { onSuccess: onClose, onError: () => setModal(null) })
        }
      />
    </>
  )
}
