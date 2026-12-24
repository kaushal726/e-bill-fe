import type { StockMove } from '@/types/models'
import { formatQty } from '@/utils/format'

export const STOCK_SOURCES: Record<StockMove['source'], string> = {
  purchase: 'Purchase',
  sale: 'Sale',
  adjustment: 'Changed by hand',
  damage: 'Damaged',
}

export const signedQty = ({ type, quantity, productId }: StockMove) =>
  `${type === 'IN' ? '+' : '-'}${formatQty(quantity)} ${productId?.unit ?? ''}`.trim()
