import type { Settlement } from '@/types/models'
import type { Option } from '@/components/form/fields'
import { periodRange, PERIODS, type PeriodKey } from '@/utils/dates'
import type { FilterConfig } from './ListToolbar'

export const BILL_TABS: Option<'' | 'due' | Extract<Settlement, 'paid' | 'advance'>>[] = [
  { value: '', label: 'All' },
  { value: 'due', label: 'Due' },
  { value: 'paid', label: 'Paid' },
  { value: 'advance', label: 'Advance' },
]

export const PERIOD_FILTER: FilterConfig<'period'> = {
  key: 'period',
  label: 'Date',
  allLabel: 'All time',
  options: PERIODS.filter(({ value }) => value !== 'all'),
}

/** Date limits for the value of PERIOD_FILTER. Empty means all time. */
export const periodParams = (period: string) => periodRange((period || 'all') as PeriodKey)
