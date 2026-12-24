import type { Pagination } from '@/types/models'

/** Pages a list that is already fully loaded, in the same shape the API uses. */
export const paginate = <T>(rows: T[], page: number, limit = 20) => {
  const totalPages = Math.max(1, Math.ceil(rows.length / limit))
  const currentPage = Math.min(page, totalPages)
  const pagination: Pagination = {
    currentPage,
    totalPages,
    totalCount: rows.length,
    limit,
    hasNextPage: currentPage < totalPages,
    hasPreviousPage: currentPage > 1,
  }
  return { rows: rows.slice((currentPage - 1) * limit, currentPage * limit), pagination }
}

export const matchesText = (search: string, ...fields: (string | undefined | null)[]) =>
  fields.some((field) => field?.toLowerCase().includes(search.trim().toLowerCase()))
