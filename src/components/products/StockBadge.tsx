import { StatusBadge } from '@/components/data/StatusBadge'
import type { Product } from '@/types/models'

type StockLevel = Pick<Product, 'stock' | 'minimumStock'>

export const isLowStock = ({ stock, minimumStock }: StockLevel) => stock <= minimumStock

export const StockBadge = ({ product }: { product: StockLevel }) => {
  if (product.stock <= 0) return <StatusBadge tone="bad">Out of stock</StatusBadge>
  if (isLowStock(product)) return <StatusBadge tone="warn">Low stock</StatusBadge>
  return <StatusBadge tone="good">In stock</StatusBadge>
}
