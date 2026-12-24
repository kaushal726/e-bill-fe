import { useState } from 'react'
import { API_ENDPOINTS } from '@/api/apiEndpoints'
import { request } from '@/api/request'
import { StatusBadge } from '@/components/data/StatusBadge'
import { Stepper } from '@/components/data/Stepper'
import { DeleteButton, EditButton } from '@/components/details/DetailActions'
import { BigFigure, DetailSection, DetailsLoading, Facts } from '@/components/details/DetailParts'
import { DetailsDrawer } from '@/components/details/DetailsDrawer'
import { ConfirmModal } from '@/components/form/ConfirmModal'
import { useApiMutation, useApiQuery } from '@/hooks/useApi'
import type { AttendanceRecord, SalarySummary, Staff } from '@/types/models'
import { currentMonth, formatDate, formatMonth, monthDays, shiftMonth } from '@/utils/dates'
import { formatMoney, formatQty, pluralize, round2, titleCase } from '@/utils/format'
import { AttendanceCalendar } from './AttendanceCalendar'
import { StaffForm } from './StaffForm'
import { sundayLabel } from './sundayPolicies'

const MonthPay = ({ staff, month }: { staff: Staff; month: string }) => {
  const { from, to } = monthDays(month)
  const pay = useApiQuery<SalarySummary>(API_ENDPOINTS.ATTENDANCE.MONTHLY_SALARY, { month })
  const incentive = useApiQuery<{ totalIncentive: number; saleCount: number }>(
    `${API_ENDPOINTS.SALE.STAFF_MONTHLY_INCENTIVE}/${staff._id}`,
    { month },
  )
  const attendance = useApiQuery<AttendanceRecord[]>(
    `${API_ENDPOINTS.ATTENDANCE.STAFF}/${staff._id}`,
    { startDate: from, endDate: to },
  )
  if (!pay.data || !incentive.data || !attendance.data) return <DetailsLoading />

  const row = pay.data.summary.find(({ staffId }) => staffId === staff._id)
  const extra = incentive.data.totalIncentive
  return (
    <>
      <BigFigure
        label="Pay earned"
        value={formatMoney(round2((row?.payableAmount ?? 0) + extra))}
        hint={
          row
            ? `${formatQty(row.payableDays)} of ${Number(to.slice(-2))} days, on ${formatMoney(row.monthlyRate)} a month`
            : 'Salary is only worked out for staff who are working'
        }
      />
      <Facts
        items={[
          { label: 'Salary', value: formatMoney(row?.payableAmount) },
          {
            label: `Incentive (${pluralize(incentive.data.saleCount, 'bill')})`,
            value: formatMoney(extra),
          },
          row && {
            label: 'Days',
            value: `${row.attendance.present} present, ${row.attendance.halfday} half, ${row.attendance.absent} absent`,
          },
        ]}
      />
      <DetailSection title="Attendance">
        <AttendanceCalendar month={month} records={attendance.data} />
      </DetailSection>
    </>
  )
}

type StaffDrawerProps = { staff: Staff; month?: string; onClose: () => void }

export const StaffDrawer = ({ staff: opened, month: openedMonth, onClose }: StaffDrawerProps) => {
  const [staff, setStaff] = useState(opened)
  const [month, setMonth] = useState(openedMonth ?? currentMonth())
  const [modal, setModal] = useState<'edit' | 'delete' | null>(null)
  const remove = useApiMutation(
    () => request('delete', `${API_ENDPOINTS.STAFF.DELETE}/${staff._id}`),
    'Staff removed',
  )

  return (
    <>
      <DetailsDrawer
        open
        onClose={onClose}
        title={staff.name}
        subtitle={titleCase(staff.role)}
        badge={
          <StatusBadge tone={staff.isActive ? 'good' : 'neutral'}>
            {staff.isActive ? 'Working' : 'Left'}
          </StatusBadge>
        }
        actions={
          <>
            <DeleteButton onClick={() => setModal('delete')} />
            <EditButton onClick={() => setModal('edit')} />
          </>
        }
      >
        <Stepper
          label={formatMonth(month)}
          unit="month"
          canGoNext={month < currentMonth()}
          onStep={(by) => setMonth(shiftMonth(month, by))}
        />
        <MonthPay staff={staff} month={month} />
        <DetailSection title="Details">
          <Facts
            items={[
              { label: 'Mobile', value: staff.mobileNumber },
              { label: 'Monthly salary', value: formatMoney(staff.baseSalary) },
              { label: 'Weekly salary', value: formatMoney(staff.salaryPerWeek) },
              { label: 'Sundays', value: sundayLabel(staff.sundayPolicy) },
              { label: 'Joined on', value: formatDate(staff.joinDate) },
            ]}
          />
        </DetailSection>
      </DetailsDrawer>
      {modal === 'edit' && (
        <StaffForm staff={staff} onClose={() => setModal(null)} onSaved={setStaff} />
      )}
      <ConfirmModal
        open={modal === 'delete'}
        onClose={() => setModal(null)}
        title="Remove this person?"
        text="Anyone with attendance or bills is marked as left, so old records stay."
        isWorking={remove.isPending}
        onConfirm={() =>
          remove.mutate(undefined, { onSuccess: onClose, onError: () => setModal(null) })
        }
      />
    </>
  )
}
