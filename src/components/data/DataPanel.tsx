import type { ReactNode } from 'react'
import type { Pagination } from '@/types/models'
import { DataTable, type Column, type PhoneRow } from './DataTable'
import { Pager } from './Pager'
import { Panel } from './Panel'
import { ErrorState } from './States'

type DataPanelProps<T> = {
  toolbar?: ReactNode
  columns: Column<T>[]
  phoneRow: (row: T) => PhoneRow
  rows: T[] | undefined
  rowKey: (row: T) => string
  onOpen?: (row: T) => void
  query: { isLoading: boolean; isError: boolean; isPlaceholderData: boolean; refetch: () => void }
  empty: ReactNode
  pagination?: Pagination
  onPageChange?: (page: number) => void
}

/** A list with its search bar, table, page buttons and all four states. */
export const DataPanel = <T,>({
  toolbar,
  query,
  rows = [],
  empty,
  pagination,
  onPageChange,
  ...table
}: DataPanelProps<T>) => {
  const renderBody = () => {
    if (query.isError) return <ErrorState onRetry={query.refetch} />
    // Rows of the previous filter are kept while the next ones load. With none to keep,
    // show the loading rows, not a message that belongs to the old filter.
    const isWaiting = query.isLoading || (query.isPlaceholderData && rows.length === 0)
    if (!isWaiting && rows.length === 0) return empty
    return (
      <DataTable
        {...table}
        rows={rows}
        isLoading={isWaiting}
        isRefreshing={query.isPlaceholderData}
      />
    )
  }

  return (
    <Panel>
      {toolbar}
      {renderBody()}
      {pagination && onPageChange && !query.isError && (
        <Pager pagination={pagination} onChange={onPageChange} />
      )}
    </Panel>
  )
}
