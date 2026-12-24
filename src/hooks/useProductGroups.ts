import { API_ENDPOINTS } from '@/api/apiEndpoints'
import type { ProductGroup, Supplier } from '@/types/models'
import { titleCase } from '@/utils/format'
import { useApiQuery } from './useApi'

/** Largest page the server gives. Enough for the groups of one shop. */
const ALL = { page: 1, limit: 100 }

const toOption = ({ _id, name }: { _id: string; name: string }) => ({ value: _id, label: name })
const toGroupOption = (group: ProductGroup) => ({ value: group._id, label: titleCase(group.name) })

/** Choices for the category, brand and supplier dropdowns. */
export const useProductGroups = () => {
  const categories = useApiQuery<{ categories: ProductGroup[] }>(API_ENDPOINTS.CATEGORY.SEARCH, ALL)
  const brands = useApiQuery<{ brands: ProductGroup[] }>(API_ENDPOINTS.BRAND.SEARCH, ALL)
  const suppliers = useApiQuery<{ suppliers: Supplier[] }>(API_ENDPOINTS.SUPPLIERS.BASE, ALL)
  return {
    categories: categories.data?.categories.map(toGroupOption) ?? [],
    brands: brands.data?.brands.map(toGroupOption) ?? [],
    suppliers: suppliers.data?.suppliers.map(toOption) ?? [],
  }
}
