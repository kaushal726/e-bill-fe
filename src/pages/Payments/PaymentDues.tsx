import { Box } from '@chakra-ui/react'
import { HandCoins } from 'lucide-react'
import { useMemo, useState } from 'react'
import { API_ENDPOINTS } from '@/api/apiEndpoints'
import { AddButton } from '@/components/data/AddButton'
import { DataPanel } from '@/components/data/DataPanel'
import { TwoLine, type Column } from '@/components/data/DataTable'
import { ListEmpty } from '@/components/data/ListEmpty'
import { ListToolbar } from '@/components/data/ListToolbar'
import { Panel } from '@/components/data/Panel'
import { StatStrip } from '@/components/data/StatStrip'
import { StatusBadge } from '@/components/data/StatusBadge'
import { PartyDrawer } from '@/components/party/PartyDrawer'
import { AgeingBar } from '@/components/payments/AgeingBar'
import { PaymentModal } from '@/components/payments/PaymentModal'
import { Page } from '@/components/shell/Page'
import { useApiQuery } from '@/hooks/useApi'
import { useListState } from '@/hooks/useListState'
import type { Dues, PartyDue } from '@/types/models'
import { formatDate } from '@/utils/dates'
import { formatMoney, formatQty, pluralize } from '@/utils/format'
import { matchesText, paginate } from '@/utils/paging'

const SIDES = [
  { value: '', label: 'To collect' },
  { value: 'supplier', label: 'To pay' },
] as const

const SORTS = [
  { value: 'oldest', label: 'Waiting longest' },
  { value: 'name', label: 'Name' },
]

const SORTERS: Record<string, (a: PartyDue, b: PartyDue) => number> = {
  '': (a, b) => b.totalDue - a.totalDue,
  oldest: (a, b) => b.oldestDueDays - a.oldestDueDays,
  name: (a, b) => a.partyName.localeCompare(b.partyName),
}

const OLD_AFTER_DAYS = 30
const VERY_OLD_AFTER_DAYS = 60

const WaitBadge = ({ days }: { days: number }) => {
  const tone = days > VERY_OLD_AFTER_DAYS ? 'bad' : days > OLD_AFTER_DAYS ? 'warn' : 'neutral'
  return <StatusBadge tone={tone}>{days > 0 ? pluralize(days, 'day') : 'New'}</StatusBadge>
}

const COLUMNS: Column<PartyDue>[] = [
  {
    header: 'Name',
    width: '34%',
    render: (row) => <TwoLine title={row.partyName} text={row.mobileNumber || 'Walk-in'} />,
  },
  { header: 'Open bills', render: (row) => formatQty(row.openBills) },
  { header: 'Last bill', wideOnly: true, render: (row) => formatDate(row.lastTransactionDate) },
  { header: 'Waiting', width: '120px', render: (row) => <WaitBadge days={row.oldestDueDays} /> },
  { header: 'Due', align: 'right', render: (row) => <strong>{formatMoney(row.totalDue)}</strong> },
]

const dueKey = (row: PartyDue) => `${row.paidToType}-${row.partyId ?? row.partyName}`

const PaymentDues = () => {
  const list = useListState(['type', 'sort'])
  const [opened, setOpened] = useState<PartyDue | null>(null)
  const [isPaying, setPaying] = useState(false)
  const query = useApiQuery<Dues>(API_ENDPOINTS.PAYMENT.DUES)
  const isSupplier = list.filters.type === 'supplier'
  const summary = query.data?.summary
  const side = isSupplier ? summary?.supplier : summary?.customer

  const { rows, pagination } = useMemo(() => {
    const all = (isSupplier ? query.data?.suppliers : query.data?.customers) ?? []
    const found = all
      .filter((row) => matchesText(list.search, row.partyName, row.mobileNumber))
      .sort(SORTERS[list.filters.sort] ?? SORTERS[''])
    return paginate(found, list.page)
  }, [query.data, isSupplier, list.search, list.filters.sort, list.page])

  const net = summary?.netOutstanding ?? 0

  return (
    <Page title="Dues" actions={<AddButton label="Add payment" onClick={() => setPaying(true)} />}>
      <StatStrip
        isLoading={query.isLoading}
        stats={[
          {
            label: 'To collect',
            value: formatMoney(summary?.customer.receivableAmount),
            hint: `from ${pluralize(summary?.customer.dueCount ?? 0, 'person', 'people')}`,
            onClick: () => list.setFilters({ type: '' }),
          },
          {
            label: 'To pay',
            value: formatMoney(summary?.supplier.payableAmount),
            hint: `to ${pluralize(summary?.supplier.dueCount ?? 0, 'supplier')}`,
            tone: 'bad',
            onClick: () => list.setFilters({ type: 'supplier' }),
          },
          {
            label: net >= 0 ? 'Left with you after both' : 'Short after both',
            value: formatMoney(Math.abs(net)),
            tone: net >= 0 ? 'good' : 'bad',
          },
        ]}
      />
      {side && side.dueCount > 0 && (
        <Panel title={isSupplier ? 'How long you owe it' : 'How long it is pending'}>
          <Box px={{ base: '4', md: '5' }} pb="5">
            <AgeingBar ageing={side.ageing} />
          </Box>
        </Panel>
      )}
      <DataPanel
        query={query}
        rows={rows}
        rowKey={dueKey}
        columns={COLUMNS}
        onOpen={setOpened}
        phoneRow={(row) => ({
          avatar: row.partyName,
          title: row.partyName,
          subtitle: row.openBills
            ? pluralize(row.openBills, 'open bill')
            : row.mobileNumber || 'Walk-in',
          value: formatMoney(row.totalDue),
          badge: <WaitBadge days={row.oldestDueDays} />,
        })}
        pagination={pagination}
        onPageChange={list.setPage}
        toolbar={
          <ListToolbar
            list={list}
            searchPlaceholder="Search name or mobile"
            tabs={{ key: 'type', label: 'Side', options: SIDES }}
            filters={[{ key: 'sort', label: 'Sort by', allLabel: 'Biggest first', options: SORTS }]}
          />
        }
        empty={
          <ListEmpty
            icon={HandCoins}
            hasFilters={!!list.search}
            onClear={list.clearAll}
            title={isSupplier ? 'You owe nothing' : 'Nobody owes you'}
            text="Every bill is settled."
          />
        }
      />
      <PartyDrawer
        party={
          opened && {
            type: opened.paidToType,
            id: opened.partyId,
            name: opened.partyName,
            mobileNumber: opened.mobileNumber,
          }
        }
        onClose={() => setOpened(null)}
      />
      <PaymentModal open={isPaying} onClose={() => setPaying(false)} />
    </Page>
  )
}

export default PaymentDues
