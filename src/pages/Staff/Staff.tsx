import { UserCog } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { API_ENDPOINTS } from '@/api/apiEndpoints'
import { AddButton } from '@/components/data/AddButton'
import { DataPanel } from '@/components/data/DataPanel'
import { TwoLine, type Column } from '@/components/data/DataTable'
import { ListEmpty } from '@/components/data/ListEmpty'
import { ListToolbar } from '@/components/data/ListToolbar'
import { MoreMenu } from '@/components/data/MoreMenu'
import { StatStrip } from '@/components/data/StatStrip'
import { StatusBadge } from '@/components/data/StatusBadge'
import { StaffDrawer } from '@/components/staff/StaffDrawer'
import { StaffForm } from '@/components/staff/StaffForm'
import { Page } from '@/components/shell/Page'
import { useApiQuery } from '@/hooks/useApi'
import { useListState } from '@/hooks/useListState'
import type { AttendanceRecord, Pagination, SalarySummary, Staff as StaffRow } from '@/types/models'
import { currentMonth, formatDate, toDay } from '@/utils/dates'
import { formatMoney, formatQty, titleCase } from '@/utils/format'

const STATUS_TABS = [
  { value: '', label: 'All' },
  { value: 'active', label: 'Working' },
  { value: 'inactive', label: 'Left' },
] as const

const WorkingBadge = ({ isActive }: { isActive: boolean }) => (
  <StatusBadge tone={isActive ? 'good' : 'neutral'}>{isActive ? 'Working' : 'Left'}</StatusBadge>
)

const COLUMNS: Column<StaffRow>[] = [
  {
    header: 'Name',
    width: '34%',
    render: (row) => <TwoLine title={row.name} text={row.mobileNumber} />,
  },
  { header: 'Work', render: (row) => titleCase(row.role) },
  { header: 'Joined', wideOnly: true, render: (row) => formatDate(row.joinDate) },
  { header: 'Monthly salary', align: 'right', render: (row) => formatMoney(row.baseSalary) },
  { header: 'Status', width: '120px', render: (row) => <WorkingBadge isActive={row.isActive} /> },
]

const IN_SHOP = ['present', 'halfday']

const Staff = () => {
  const navigate = useNavigate()
  const list = useListState(['status'])
  const [opened, setOpened] = useState<StaffRow | null>(null)
  const [isAdding, setAdding] = useState(false)
  const query = useApiQuery<{ staff: StaffRow[]; pagination: Pagination }>(
    API_ENDPOINTS.STAFF.BASE,
    {
      page: list.page,
      limit: 20,
      search: list.search,
      ...list.filters,
    },
  )
  const pay = useApiQuery<SalarySummary>(API_ENDPOINTS.ATTENDANCE.MONTHLY_SALARY, {
    month: currentMonth(),
  })
  const today = useApiQuery<AttendanceRecord[]>(API_ENDPOINTS.ATTENDANCE.DATE, { date: toDay() })
  const team = pay.data?.totals.staffCount ?? 0
  const inShop = today.data?.filter(({ status }) => IN_SHOP.includes(status)).length ?? 0

  return (
    <Page
      title="Staff"
      actions={
        <>
          <MoreMenu baseUrl="/staff" filename="staff" />
          <AddButton label="Add staff" onClick={() => setAdding(true)} />
        </>
      }
    >
      <StatStrip
        isLoading={pay.isLoading}
        stats={[
          {
            label: 'Salary earned this month',
            value: formatMoney(pay.data?.totals.totalPayable),
            hint: 'till today, without incentive',
            onClick: () => navigate('/attendance?tab=pay'),
          },
          { label: 'Working', value: formatQty(team) },
          {
            label: 'In shop today',
            value: `${inShop} of ${team}`,
            onClick: () => navigate('/attendance'),
          },
        ]}
      />
      <DataPanel
        query={query}
        rows={query.data?.staff}
        rowKey={(row) => row._id}
        columns={COLUMNS}
        onOpen={setOpened}
        phoneRow={(row) => ({
          avatar: row.name,
          title: row.name,
          subtitle: titleCase(row.role),
          value: formatMoney(row.baseSalary),
          badge: !row.isActive && <WorkingBadge isActive={false} />,
        })}
        pagination={query.data?.pagination}
        onPageChange={list.setPage}
        toolbar={
          <ListToolbar
            list={list}
            searchPlaceholder="Search name, mobile or work"
            tabs={{ key: 'status', label: 'Status', options: STATUS_TABS }}
          />
        }
        empty={
          <ListEmpty
            icon={UserCog}
            hasFilters={list.hasFilters}
            onClear={list.clearAll}
            title="No staff yet"
            text="Add your team to mark attendance and work out salary."
            actionLabel="Add staff"
            onAction={() => setAdding(true)}
          />
        }
      />
      {opened && <StaffDrawer staff={opened} onClose={() => setOpened(null)} />}
      {isAdding && <StaffForm onClose={() => setAdding(false)} />}
    </Page>
  )
}

export default Staff
