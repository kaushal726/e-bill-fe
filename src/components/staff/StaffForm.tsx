import { SimpleGrid } from '@chakra-ui/react'
import { API_ENDPOINTS } from '@/api/apiEndpoints'
import { request } from '@/api/request'
import { NumberField, SelectField, TextField, type Option } from '@/components/form/fields'
import { FormModal } from '@/components/form/FormModal'
import { useApiMutation } from '@/hooks/useApi'
import { useForm } from '@/hooks/useForm'
import type { Staff } from '@/types/models'
import { toDay } from '@/utils/dates'
import { round2, titleCase, toNumber } from '@/utils/format'
import { collectErrors, isMobile } from '@/utils/validate'
import { SUNDAY_POLICIES } from './sundayPolicies'

const WEEKS_PER_YEAR = 52
const MONTHS_PER_YEAR = 12

const STATUS: Option<'active' | 'inactive'>[] = [
  { value: 'active', label: 'Working' },
  { value: 'inactive', label: 'Left' },
]

const weeklyFromMonthly = (monthly: string) =>
  round2((toNumber(monthly) * MONTHS_PER_YEAR) / WEEKS_PER_YEAR)

/** Empty when it only follows the monthly salary, so that it changes along with it. */
const ownWeekly = (staff?: Staff) => {
  if (!staff?.salaryPerWeek) return ''
  const follows = staff.salaryPerWeek === weeklyFromMonthly(String(staff.baseSalary))
  return follows ? '' : String(staff.salaryPerWeek)
}

const toValues = (staff?: Staff) => ({
  name: staff?.name ?? '',
  mobileNumber: staff?.mobileNumber ?? '',
  role: staff ? titleCase(staff.role) : '',
  baseSalary: staff?.baseSalary ? String(staff.baseSalary) : '',
  salaryPerWeek: ownWeekly(staff),
  sundayPolicy: staff?.sundayPolicy ?? ('regular' as const),
  joinDate: toDay(staff?.joinDate),
  status: (staff?.isActive === false ? 'inactive' : 'active') as 'active' | 'inactive',
})

type StaffValues = ReturnType<typeof toValues>

const validate = (form: StaffValues) =>
  collectErrors<keyof StaffValues>({
    name: !form.name.trim() && 'Name is required',
    mobileNumber: !isMobile(form.mobileNumber) && 'Enter a 10 digit mobile number',
    joinDate: !form.joinDate && 'Choose a date',
  })

const toPayload = ({ status, ...form }: StaffValues) => ({
  ...form,
  name: form.name.trim(),
  mobileNumber: form.mobileNumber.trim(),
  role: form.role.trim().toLowerCase(),
  baseSalary: toNumber(form.baseSalary),
  salaryPerWeek: form.salaryPerWeek
    ? toNumber(form.salaryPerWeek)
    : weeklyFromMonthly(form.baseSalary),
  isActive: status === 'active',
})

type StaffFormProps = { staff?: Staff; onClose: () => void; onSaved?: (staff: Staff) => void }

export const StaffForm = ({ staff, onClose, onSaved }: StaffFormProps) => {
  const { values, errors, set, submit } = useForm(toValues(staff), validate)
  const save = useApiMutation(
    (body: ReturnType<typeof toPayload>) =>
      staff
        ? request<Staff>('patch', `${API_ENDPOINTS.STAFF.UPDATE}/${staff._id}`, { body })
        : request<Staff>('post', API_ENDPOINTS.STAFF.CREATE, { body }),
    'Staff saved',
  )

  const handleSave = () =>
    submit((form) =>
      save.mutate(toPayload(form), {
        onSuccess: (saved) => {
          onSaved?.(saved)
          onClose()
        },
      }),
    )

  return (
    <FormModal
      open
      onClose={onClose}
      onSubmit={handleSave}
      title={staff ? 'Edit staff' : 'New staff'}
      submitLabel="Save"
      isSaving={save.isPending}
    >
      <TextField
        label="Name"
        required
        autoFocus
        value={values.name}
        error={errors.name}
        onChange={set('name')}
      />
      <SimpleGrid columns={2} gap="4">
        <TextField
          label="Mobile number"
          required
          type="tel"
          maxLength={10}
          value={values.mobileNumber}
          error={errors.mobileNumber}
          onChange={set('mobileNumber')}
        />
        <TextField label="Work" placeholder="Salesman" value={values.role} onChange={set('role')} />
        <NumberField
          label="Monthly salary"
          prefix="₹"
          value={values.baseSalary}
          onChange={set('baseSalary')}
        />
        <NumberField
          label="Weekly salary"
          prefix="₹"
          value={values.salaryPerWeek}
          placeholder={values.baseSalary ? String(weeklyFromMonthly(values.baseSalary)) : undefined}
          hint="Filled from monthly when empty"
          onChange={set('salaryPerWeek')}
        />
        <TextField
          label="Joined on"
          type="date"
          value={values.joinDate}
          error={errors.joinDate}
          onChange={set('joinDate')}
        />
        <SelectField
          label="Sundays"
          value={values.sundayPolicy}
          options={SUNDAY_POLICIES}
          onChange={set('sundayPolicy')}
        />
      </SimpleGrid>
      {staff && (
        <SelectField
          label="Status"
          value={values.status}
          options={STATUS}
          onChange={set('status')}
        />
      )}
    </FormModal>
  )
}
