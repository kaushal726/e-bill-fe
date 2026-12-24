import { Truck } from 'lucide-react'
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
import { PartyDrawer } from '@/components/party/PartyDrawer'
import { SupplierForm } from '@/components/party/SupplierForm'
import { Page } from '@/components/shell/Page'
import { useApiMutation, useApiQuery } from '@/hooks/useApi'
import { useListState } from '@/hooks/useListState'
import type { DuesSummary, Pagination, Supplier } from '@/types/models'
import { formatDate } from '@/utils/dates'
import { formatMoney, formatQty, pluralize } from '@/utils/format'

const BALANCE_TABS = [
  { value: '', label: 'All' },
  { value: 'due', label: 'To pay' },
  { value: 'advance', label: 'Advance' },
  { value: 'settled', label: 'Settled' },
] as const

const COLUMNS: Column<Supplier>[] = [
  {
    header: 'Supplier',
    width: '36%',
    render: (row) => <TwoLine title={row.name} text={row.mobileNumber} />,
  },
  { header: 'Last purchase', wideOnly: true, render: (row) => formatDate(row.lastTransactionDate) },
  {
    header: 'Total purchased',
    align: 'right',
    render: (row) => formatMoney(row.totalPurchaseAmount),
  },
  {
    header: 'Balance',
    align: 'right',
    render: (row) => <BalanceText type="supplier" value={row.pendingAmount} />,
  },
]

type SupplierReply = { suppliers: Supplier[]; pagination: Pagination }
type OpenModal = 'add' | 'edit' | 'delete' | null

const SupplierFacts = ({ supplier }: { supplier: Supplier }) => (
  <>
    <DetailSection title="Details">
      <Facts
        items={[
          { label: 'Code', value: supplier.supplierId },
          { label: 'Mobile', value: supplier.mobileNumber },
          { label: 'Address', value: supplier.address },
          { label: 'GST number', value: supplier.gstNumber },
          { label: 'Total purchased', value: formatMoney(supplier.totalPurchaseAmount) },
        ]}
      />
    </DetailSection>
    {supplier.bankAccountNumber && (
      <DetailSection title="Bank account">
        <Facts
          items={[
            { label: 'Bank', value: supplier.bankName },
            { label: 'Account holder', value: supplier.accountHolderName },
            { label: 'Account number', value: supplier.bankAccountNumber },
            { label: 'IFSC', value: supplier.ifscCode },
          ]}
        />
      </DetailSection>
    )}
  </>
)

const Suppliers = () => {
  const list = useListState(['balanceType'])
  const [opened, setOpened] = useState<Supplier | null>(null)
  const [modal, setModal] = useState<OpenModal>(null)
  const query = useApiQuery<SupplierReply>(API_ENDPOINTS.SUPPLIERS.BASE, {
    page: list.page,
    limit: 20,
    search: list.search,
    ...list.filters,
  })
  const { data: dues, isLoading: isDuesLoading } = useApiQuery<DuesSummary>(
    API_ENDPOINTS.PAYMENT.SUMMARY,
  )
  const everyone = useApiQuery<SupplierReply>(API_ENDPOINTS.SUPPLIERS.BASE, { page: 1, limit: 1 })
  const remove = useApiMutation(
    (id: string) => request('delete', `${API_ENDPOINTS.SUPPLIERS.DELETE}/${id}`),
    'Supplier deleted',
  )
  const summary = dues?.supplier

  return (
    <Page
      title="Suppliers"
      actions={
        <>
          <MoreMenu baseUrl="/supplier" filename="suppliers" />
          <AddButton label="Add supplier" onClick={() => setModal('add')} />
        </>
      }
    >
      <StatStrip
        isLoading={isDuesLoading}
        stats={[
          {
            label: 'To pay',
            value: formatMoney(summary?.payableAmount),
            hint: `to ${pluralize(summary?.dueCount ?? 0, 'supplier')}, walk-ins included`,
          },
          { label: 'Advance paid', value: formatMoney(summary?.advancePaidAmount) },
          { label: 'Suppliers', value: formatQty(everyone.data?.pagination.totalCount) },
        ]}
      />
      <DataPanel
        query={query}
        rows={query.data?.suppliers}
        rowKey={(row) => row._id}
        columns={COLUMNS}
        onOpen={setOpened}
        phoneRow={(row) => ({
          avatar: row.name,
          title: row.name,
          subtitle: row.mobileNumber,
          value: <BalanceText type="supplier" value={row.pendingAmount} stacked />,
        })}
        pagination={query.data?.pagination}
        onPageChange={list.setPage}
        toolbar={
          <ListToolbar
            list={list}
            searchPlaceholder="Search name, mobile or address"
            tabs={{ key: 'balanceType', label: 'Balance', options: BALANCE_TABS }}
          />
        }
        empty={
          <ListEmpty
            icon={Truck}
            hasFilters={list.hasFilters}
            onClear={list.clearAll}
            title="No suppliers yet"
            text="Add the shops and companies you buy from."
            actionLabel="Add supplier"
            onAction={() => setModal('add')}
          />
        }
      />

      <PartyDrawer
        party={opened && { type: 'supplier', id: opened._id, ...opened }}
        onClose={() => setOpened(null)}
        facts={opened && <SupplierFacts supplier={opened} />}
        manageActions={
          <>
            <DeleteButton onClick={() => setModal('delete')} />
            <EditButton onClick={() => setModal('edit')} />
          </>
        }
      />
      {(modal === 'add' || modal === 'edit') && (
        <SupplierForm
          supplier={modal === 'edit' ? (opened ?? undefined) : undefined}
          onClose={() => setModal(null)}
          onSaved={modal === 'edit' ? setOpened : undefined}
        />
      )}
      <ConfirmModal
        open={modal === 'delete'}
        onClose={() => setModal(null)}
        title="Delete this supplier?"
        text="Old purchases stay as they are. A supplier with a balance cannot be deleted."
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

export default Suppliers
