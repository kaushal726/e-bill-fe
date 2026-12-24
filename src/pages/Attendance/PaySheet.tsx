import { Box, Flex } from '@chakra-ui/react'
import { Wallet } from 'lucide-react'
import { useState } from 'react'
import { API_ENDPOINTS } from '@/api/apiEndpoints'
import { DataPanel } from '@/components/data/DataPanel'
import { TwoLine, type Column } from '@/components/data/DataTable'
import { EmptyState } from '@/components/data/States'
import { StatStrip } from '@/components/data/StatStrip'
import { Stepper } from '@/components/data/Stepper'
import { Segments } from '@/components/form/fields'
import { StaffDrawer } from '@/components/staff/StaffDrawer'
import { useApiQuery } from '@/hooks/useApi'
import type { SalaryRow, SalarySummary, Staff } from '@/types/models'
import {
  currentMonth,
  formatMonth,
  formatShortDate,
  shiftDay,
  shiftMonth,
  toDay,
} from '@/utils/dates'
import { formatMoney, formatQty, titleCase } from '@/utils/format'

type PayCycle = 'month' | 'week'

const CYCLES = [
  { value: 'month', label: 'Monthly' },
  { value: 'week', label: 'Weekly' },
] as const

const DAYS_IN_WEEK = 7

/** Monday of the week a day is in. */
const weekStartOf = (day: string) =>
  shiftDay(day, -((new Date(day).getUTCDay() + DAYS_IN_WEEK - 1) % DAYS_IN_WEEK))

const COLUMNS: Column<SalaryRow>[] = [
  {
    header: 'Name',
    width: '30%',
    render: (row) => <TwoLine title={row.name} text={titleCase(row.role)} />,
  },
  { header: 'Present', align: 'right', render: (row) => row.attendance.present },
  { header: 'Half days', align: 'right', render: (row) => row.attendance.halfday },
  {
    header: 'Absent or leave',
    align: 'right',
    wideOnly: true,
    render: (row) => row.attendance.absent + row.attendance.leave,
  },
  { header: 'Paid days', align: 'right', render: (row) => formatQty(row.payableDays) },
  {
    header: 'Salary',
    align: 'right',
    render: (row) => <strong>{formatMoney(row.payableAmount)}</strong>,
  },
]

export const PaySheet = () => {
  const [cycle, setCycle] = useState<PayCycle>('month')
  const [month, setMonth] = useState(currentMonth())
  const [week, setWeek] = useState(weekStartOf(toDay()))
  const [openedId, setOpenedId] = useState<string | null>(null)
  const isMonth = cycle === 'month'
  const query = useApiQuery<SalarySummary>(
    isMonth ? API_ENDPOINTS.ATTENDANCE.MONTHLY_SALARY : API_ENDPOINTS.ATTENDANCE.WEEKLY_SALARY,
    isMonth ? { month } : { weekStart: week },
  )
  const team = useApiQuery<{ staff: Staff[] }>(API_ENDPOINTS.STAFF.BASE, { page: 1, limit: 100 })
  const opened = team.data?.staff.find(({ _id }) => _id === openedId)
  const isCurrent = isMonth ? month >= currentMonth() : week >= weekStartOf(toDay())
  const label = isMonth
    ? formatMonth(month)
    : `${formatShortDate(week)} to ${formatShortDate(shiftDay(week, DAYS_IN_WEEK - 1))}`

  return (
    <>
      <StatStrip
        isLoading={query.isLoading}
        stats={[
          {
            label: 'Salary to pay',
            value: formatMoney(query.data?.totals.totalPayable),
            hint: isCurrent ? `${label}, till today` : label,
          },
          { label: 'Staff', value: formatQty(query.data?.totals.staffCount) },
        ]}
      />
      <DataPanel
        query={query}
        rows={query.data?.summary}
        rowKey={(row) => row.staffId}
        columns={COLUMNS}
        onOpen={(row) => setOpenedId(row.staffId)}
        phoneRow={(row) => ({
          avatar: row.name,
          title: row.name,
          subtitle: `${formatQty(row.payableDays)} paid days, ${row.attendance.absent} absent`,
          value: formatMoney(row.payableAmount),
        })}
        toolbar={
          <Flex p="4" gap="3" direction={{ base: 'column', md: 'row' }} align={{ md: 'center' }}>
            <Segments label="Pay cycle" value={cycle} options={CYCLES} onChange={setCycle} />
            <Box w={{ base: 'full', md: '250px' }}>
              <Stepper
                label={label}
                unit={cycle}
                canGoNext={!isCurrent}
                onStep={(by) =>
                  isMonth
                    ? setMonth(shiftMonth(month, by))
                    : setWeek(shiftDay(week, by * DAYS_IN_WEEK))
                }
              />
            </Box>
          </Flex>
        }
        empty={
          <EmptyState icon={Wallet} title="No staff yet" text="Add your team to work out salary." />
        }
      />
      {opened && (
        <StaffDrawer
          staff={opened}
          month={isMonth ? month : week.slice(0, 7)}
          onClose={() => setOpenedId(null)}
        />
      )}
    </>
  )
}
