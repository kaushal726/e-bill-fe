const SHOP_TIMEZONE = 'Asia/Kolkata'
const DAY_MS = 24 * 60 * 60 * 1000

const isoDay = new Intl.DateTimeFormat('en-CA', { timeZone: SHOP_TIMEZONE })
const dayLabel = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: SHOP_TIMEZONE,
})
const shortDay = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  timeZone: SHOP_TIMEZONE,
})
const dayTime = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  hour: 'numeric',
  minute: '2-digit',
  timeZone: SHOP_TIMEZONE,
})
const monthLabel = new Intl.DateTimeFormat('en-IN', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

/** Calendar day in India as YYYY-MM-DD, whatever the device's own timezone is. */
export const toDay = (value: string | Date = new Date()) => isoDay.format(new Date(value))

export const shiftDay = (day: string, by: number) =>
  new Date(Date.parse(day) + by * DAY_MS).toISOString().slice(0, 10)

export const currentMonth = () => toDay().slice(0, 7)

export const shiftMonth = (month: string, by: number) => {
  const [year, monthNumber] = month.split('-').map(Number)
  return new Date(Date.UTC(year, monthNumber - 1 + by, 1)).toISOString().slice(0, 7)
}

export const monthDays = (month: string) => {
  const last = new Date(Date.parse(`${shiftMonth(month, 1)}-01`) - DAY_MS).toISOString()
  return { from: `${month}-01`, to: last.slice(0, 10) }
}

const formatWith = (formatter: Intl.DateTimeFormat) => (value?: string | null) =>
  value ? formatter.format(new Date(value)) : '-'

export const formatDate = formatWith(dayLabel)
export const formatShortDate = formatWith(shortDay)
export const formatDateTime = formatWith(dayTime)
export const formatMonth = (month: string) => monthLabel.format(new Date(`${month}-01`))

export const recentMonths = (count: number) =>
  Array.from({ length: count }, (_, index) => {
    const value = shiftMonth(currentMonth(), -index)
    return { value, label: formatMonth(value) }
  })

export type PeriodKey = 'today' | '7d' | '30d' | 'month' | 'lastMonth' | 'year' | 'all'

export const PERIODS: { value: PeriodKey; label: string }[] = [
  { value: 'today', label: 'Today' },
  { value: '7d', label: 'Last 7 days' },
  { value: 'month', label: 'This month' },
  { value: 'lastMonth', label: 'Last month' },
  { value: '30d', label: 'Last 30 days' },
  { value: 'year', label: 'Last 12 months' },
  { value: 'all', label: 'All time' },
]

export const periodRange = (period: PeriodKey): { fromDate?: string; toDate?: string } => {
  const today = toDay()
  const lastMonth = monthDays(shiftMonth(currentMonth(), -1))
  switch (period) {
    case 'today':
      return { fromDate: today, toDate: today }
    case '7d':
      return { fromDate: shiftDay(today, -6), toDate: today }
    case '30d':
      return { fromDate: shiftDay(today, -29), toDate: today }
    case 'month':
      return { fromDate: `${currentMonth()}-01`, toDate: today }
    case 'lastMonth':
      return { fromDate: lastMonth.from, toDate: lastMonth.to }
    case 'year':
      return { fromDate: `${shiftMonth(currentMonth(), -11)}-01`, toDate: today }
    case 'all':
      return {}
  }
}
