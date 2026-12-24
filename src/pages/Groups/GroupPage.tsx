import type { LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@chakra-ui/react'
import { request } from '@/api/request'
import { API_ENDPOINTS } from '@/api/apiEndpoints'
import { AddButton } from '@/components/data/AddButton'
import { DataPanel } from '@/components/data/DataPanel'
import type { Column } from '@/components/data/DataTable'
import { ListEmpty } from '@/components/data/ListEmpty'
import { ListToolbar } from '@/components/data/ListToolbar'
import { MoreMenu } from '@/components/data/MoreMenu'
import { DeleteButton, EditButton } from '@/components/details/DetailActions'
import {
  BigFigure,
  DetailSection,
  DetailsLoading,
  Facts,
  LineList,
  LineRow,
} from '@/components/details/DetailParts'
import { DetailsDrawer } from '@/components/details/DetailsDrawer'
import { ConfirmModal } from '@/components/form/ConfirmModal'
import { TextField } from '@/components/form/fields'
import { FormModal } from '@/components/form/FormModal'
import { Page } from '@/components/shell/Page'
import { useApiMutation, useApiQuery } from '@/hooks/useApi'
import { useForm } from '@/hooks/useForm'
import { useListState } from '@/hooks/useListState'
import type { Pagination, Product, ProductGroup } from '@/types/models'
import { formatDate } from '@/utils/dates'
import { formatMoney, formatQty, pluralize, titleCase } from '@/utils/format'
import { collectErrors } from '@/utils/validate'

/** Categories and brands work the same way; only these parts differ. */
export type GroupConfig = {
  title: string
  one: string
  icon: LucideIcon
  baseUrl: string
  listKey: 'categories' | 'brands'
  productFilter: 'categoryId' | 'brandId'
}

type GroupReply = { categories?: ProductGroup[]; brands?: ProductGroup[]; pagination: Pagination }

const DRAWER_PRODUCTS = 20

const COLUMNS: Column<ProductGroup>[] = [
  { header: 'Name', width: '50%', render: (row) => <strong>{titleCase(row.name)}</strong> },
  { header: 'Products', align: 'right', render: (row) => formatQty(row.productCount) },
  { header: 'Added on', align: 'right', render: (row) => formatDate(row.createdAt) },
]

type GroupFormProps = { config: GroupConfig; group?: ProductGroup; onClose: () => void }

const GroupForm = ({ config, group, onClose }: GroupFormProps) => {
  const form = useForm({ name: group ? titleCase(group.name) : '' }, ({ name }) =>
    collectErrors<'name'>({ name: !name.trim() && 'Name is required' }),
  )
  const save = useApiMutation(
    (body: { name: string }) =>
      group
        ? request('patch', `${config.baseUrl}/update/${group._id}`, { body })
        : request('post', `${config.baseUrl}/create`, { body }),
    'Saved',
  )
  return (
    <FormModal
      open
      onClose={onClose}
      onSubmit={() => form.submit((values) => save.mutate(values, { onSuccess: onClose }))}
      title={group ? `Edit ${config.one}` : `New ${config.one}`}
      submitLabel="Save"
      isSaving={save.isPending}
      width="420px"
    >
      <TextField
        label="Name"
        required
        autoFocus
        value={form.values.name}
        error={form.errors.name}
        onChange={form.set('name')}
      />
    </FormModal>
  )
}

const GroupProducts = ({ config, group }: { config: GroupConfig; group: ProductGroup }) => {
  const navigate = useNavigate()
  const { data } = useApiQuery<{ products: Product[] }>(API_ENDPOINTS.PRODUCTS.SEARCH, {
    [config.productFilter]: group._id,
    page: 1,
    limit: DRAWER_PRODUCTS,
  })
  if (!data) return <DetailsLoading />
  if (data.products.length === 0) return null

  return (
    <DetailSection
      title="Products"
      action={
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate(`/products?${config.productFilter}=${group._id}`)}
        >
          Open in Products
        </Button>
      }
    >
      <LineList>
        {data.products.map((product) => (
          <LineRow
            key={product._id}
            title={product.name}
            text={`${formatQty(product.stock)} ${product.unit} in stock`}
            value={formatMoney(product.sellingPrice)}
          />
        ))}
      </LineList>
    </DetailSection>
  )
}

export const GroupPage = ({ config }: { config: GroupConfig }) => {
  const list = useListState([])
  const [opened, setOpened] = useState<ProductGroup | null>(null)
  const [modal, setModal] = useState<'add' | 'edit' | 'delete' | null>(null)
  const query = useApiQuery<GroupReply>(`${config.baseUrl}/search`, {
    page: list.page,
    limit: 20,
    search: list.search,
  })
  const remove = useApiMutation(
    (id: string) => request('delete', `${config.baseUrl}/delete/${id}`),
    'Deleted',
  )

  const closeAll = () => {
    setModal(null)
    setOpened(null)
  }

  return (
    <Page
      title={config.title}
      actions={
        <>
          <MoreMenu baseUrl={config.baseUrl} filename={config.title.toLowerCase()} />
          <AddButton label={`Add ${config.one}`} onClick={() => setModal('add')} />
        </>
      }
    >
      <DataPanel
        query={query}
        rows={query.data?.[config.listKey]}
        rowKey={(row) => row._id}
        columns={COLUMNS}
        onOpen={setOpened}
        phoneRow={(row) => ({
          avatar: row.name,
          title: titleCase(row.name),
          subtitle: pluralize(row.productCount, 'product'),
        })}
        pagination={query.data?.pagination}
        onPageChange={list.setPage}
        toolbar={
          <ListToolbar list={list} searchPlaceholder={`Search ${config.title.toLowerCase()}`} />
        }
        empty={
          <ListEmpty
            icon={config.icon}
            hasFilters={list.hasFilters}
            onClear={list.clearAll}
            title={`No ${config.title.toLowerCase()} yet`}
            text="They help you group and find products."
            actionLabel={`Add ${config.one}`}
            onAction={() => setModal('add')}
          />
        }
      />

      {opened && (
        <DetailsDrawer
          open
          onClose={() => setOpened(null)}
          title={titleCase(opened.name)}
          subtitle={titleCase(config.one)}
          actions={
            <>
              <DeleteButton onClick={() => setModal('delete')} />
              <EditButton onClick={() => setModal('edit')} />
            </>
          }
        >
          <BigFigure label="Products" value={formatQty(opened.productCount)} />
          <Facts items={[{ label: 'Added on', value: formatDate(opened.createdAt) }]} />
          <GroupProducts config={config} group={opened} />
        </DetailsDrawer>
      )}
      {(modal === 'add' || modal === 'edit') && (
        <GroupForm
          config={config}
          group={modal === 'edit' ? (opened ?? undefined) : undefined}
          onClose={closeAll}
        />
      )}
      <ConfirmModal
        open={modal === 'delete'}
        onClose={() => setModal(null)}
        title={`Delete this ${config.one}?`}
        text="It can only be deleted when no product uses it."
        isWorking={remove.isPending}
        onConfirm={() =>
          opened &&
          remove.mutate(opened._id, {
            onSuccess: closeAll,
            onError: () => setModal(null),
          })
        }
      />
    </Page>
  )
}
