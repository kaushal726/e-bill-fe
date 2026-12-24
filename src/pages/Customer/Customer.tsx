import { Users } from 'lucide-react'
import { useState } from 'react'
import { API_ENDPOINTS } from '@/api/apiEndpoints'
import { request } from '@/api/request'
import { AddButton } from '@/components/data/AddButton'
import { DataPanel } from '@/components/data/DataPanel'
import { TwoLine, type Column } from '@/components/data/DataTable'
import { ListEmpty } from '@/components/data/ListEmpty'
import { ListToolbar } from '@/components/data/ListToolbar'
import { MoreMenu } from '@/components/data/MoreMenu'
import { StatStrip } from '@/components/data/StatStrip'
import { DeleteButton, EditButton } from '@/components/details/DetailActions'
import { DetailSection, Facts } from '@/components/details/DetailParts'
import { ConfirmModal } from '@/components/form/ConfirmModal'
import { BalanceText } from '@/components/party/BalanceText'
import { CustomerForm } from '@/components/party/CustomerForm'
import { PartyDrawer } from '@/components/party/PartyDrawer'
import { Page } from '@/components/shell/Page'
import { useApiMutation, useApiQuery } from '@/hooks/useApi'
import { useListState } from '@/hooks/useListState'
import type { Customer as CustomerRow, DuesSummary, Pagination } from '@/types/models'
import { formatMoney, formatQty, pluralize } from '@/utils/format'

const BALANCE_TABS = [
  { value: '', label: 'All' },
  { value: 'due', label: 'Due' },
  { value: 'advance', label: 'Advance' },
  { value: 'settled', label: 'Settled' },
] as const

const COLUMNS: Column<CustomerRow>[] = [
  {
    header: 'Customer',
    width: '40%',
    render: (row) => <TwoLine title={row.name} text={row.mobileNumber} />,
  },
  { header: 'Total bought', align: 'right', render: (row) => formatMoney(row.totalPurchases) },
  {
    header: 'Balance',
    align: 'right',
    render: (row) => <BalanceText type="customer" value={row.balance} />,
  },
]

type CustomerReply = { customers: CustomerRow[]; pagination: Pagination }
type OpenModal = 'add' | 'edit' | 'delete' | null

const Customer = () => {
  const list = useListState(['balanceType'])
  const [opened, setOpened] = useState<CustomerRow | null>(null)
  const [modal, setModal] = useState<OpenModal>(null)
  const query = useApiQuery<CustomerReply>(API_ENDPOINTS.CUSTOMERS.SEARCH, {
    page: list.page,
    limit: 20,
    search: list.search,
    ...list.filters,
  })
  const { data: dues, isLoading: isDuesLoading } = useApiQuery<DuesSummary>(
    API_ENDPOINTS.PAYMENT.SUMMARY,
  )
  const everyone = useApiQuery<CustomerReply>(API_ENDPOINTS.CUSTOMERS.SEARCH, { page: 1, limit: 1 })
  const remove = useApiMutation(
    (id: string) => request('delete', `${API_ENDPOINTS.CUSTOMERS.DELETE}/${id}`),
    'Customer deleted',
  )
  const summary = dues?.customer

  return (
    <Page
      title="Customers"
      actions={
        <>
          <MoreMenu baseUrl="/customers" filename="customers" />
          <AddButton label="Add customer" onClick={() => setModal('add')} />
        </>
      }
    >
      <StatStrip
        isLoading={isDuesLoading}
        stats={[
          {
            label: 'To collect',
            value: formatMoney(summary?.receivableAmount),
            hint: `from ${pluralize(summary?.dueCount ?? 0, 'person', 'people')}, walk-ins included`,
          },
          { label: 'Advance with you', value: formatMoney(summary?.advanceAmount) },
          { label: 'Customers', value: formatQty(everyone.data?.pagination.totalCount) },
        ]}
      />
      <DataPanel
        query={query}
        rows={query.data?.customers}
        rowKey={(row) => row._id}
        columns={COLUMNS}
        onOpen={setOpened}
        phoneRow={(row) => ({
          avatar: row.name,
          title: row.name,
          subtitle: row.mobileNumber,
          value: <BalanceText type="customer" value={row.balance} stacked />,
        })}
        pagination={query.data?.pagination}
        onPageChange={list.setPage}
        toolbar={
          <ListToolbar
            list={list}
            searchPlaceholder="Search name or mobile"
            tabs={{ key: 'balanceType', label: 'Balance', options: BALANCE_TABS }}
          />
        }
        empty={
          <ListEmpty
            icon={Users}
            hasFilters={list.hasFilters}
            onClear={list.clearAll}
            title="No customers yet"
            text="Add one, or import your list from Excel."
            actionLabel="Add customer"
            onAction={() => setModal('add')}
          />
        }
      />

      <PartyDrawer
        party={opened && { type: 'customer', id: opened._id, ...opened }}
        onClose={() => setOpened(null)}
        facts={
          opened && (
            <DetailSection title="Details">
              <Facts
                items={[
                  { label: 'Mobile', value: opened.mobileNumber },
                  { label: 'Email', value: opened.email },
                  { label: 'Address', value: opened.address },
                  { label: 'Total bought', value: formatMoney(opened.totalPurchases) },
                ]}
              />
            </DetailSection>
          )
        }
        manageActions={
          <>
            <DeleteButton onClick={() => setModal('delete')} />
            <EditButton onClick={() => setModal('edit')} />
          </>
        }
      />
      {(modal === 'add' || modal === 'edit') && (
        <CustomerForm
          customer={modal === 'edit' ? (opened ?? undefined) : undefined}
          onClose={() => setModal(null)}
          onSaved={modal === 'edit' ? setOpened : undefined}
        />
      )}
      <ConfirmModal
        open={modal === 'delete'}
        onClose={() => setModal(null)}
        title="Delete this customer?"
        text="Old bills stay as they are. A customer with a balance cannot be deleted."
        isWorking={remove.isPending}
        onConfirm={() =>
          opened &&
          remove.mutate(opened._id, {
            onSuccess: () => setOpened(null),
            onSettled: () => setModal(null),
          })
        }
      />
    </Page>
  )
}

export default Customer
