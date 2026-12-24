import { API_ENDPOINTS } from '@/api/apiEndpoints'
import { SearchPicker } from '@/components/form/SearchPicker'
import type { Product } from '@/types/models'
import { formatMoney, formatQty } from '@/utils/format'

type ProductPickerProps = {
  selectedLabel?: string
  onSelect: (product: Product) => void
  clearOnSelect?: boolean
  placeholder?: string
}

export const ProductPicker = ({
  selectedLabel = '',
  placeholder = 'Search products',
  ...picker
}: ProductPickerProps) => (
  <SearchPicker<{ products: Product[] }, Product>
    {...picker}
    selectedLabel={selectedLabel}
    placeholder={placeholder}
    url={API_ENDPOINTS.PRODUCTS.SEARCH}
    readRows={(reply) => reply.products}
    toOption={(product) => ({
      value: product._id,
      label: [product.name, product.size, product.color].filter(Boolean).join(', '),
      hint: `${formatMoney(product.sellingPrice)}, ${formatQty(product.stock)} ${product.unit}`,
    })}
  />
)
