import type { Option } from '@/components/form/fields'
import type { SundayPolicy } from '@/types/models'

export const SUNDAY_POLICIES: Option<SundayPolicy>[] = [
  { value: 'regular', label: 'Like any other day' },
  { value: 'paid_off', label: 'Paid holiday' },
  { value: 'halfday_paid_full', label: 'Half day, full pay' },
]

export const sundayLabel = (policy: SundayPolicy) =>
  SUNDAY_POLICIES.find(({ value }) => value === policy)?.label
