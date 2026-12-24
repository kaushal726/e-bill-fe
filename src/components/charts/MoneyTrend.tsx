import { Box } from '@chakra-ui/react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { CashflowPoint } from '@/types/models'
import { formatMonth, formatShortDate } from '@/utils/dates'
import { formatMoney, formatMoneyShort } from '@/utils/format'
import { AXIS, CHART_ANIMATION_MS, CHART_COLORS } from './chartStyle'

type MoneyTrendProps = { points: CashflowPoint[]; unit: 'day' | 'month' }

export const MoneyTrend = ({ points, unit }: MoneyTrendProps) => {
  const label = (date: string) =>
    unit === 'month'
      ? formatMonth(date.slice(0, 7)).replace(/^(\w{3})\w* (\d{4})$/, '$1 $2')
      : formatShortDate(date)

  return (
    <Box h={{ base: '220px', md: '290px' }} aria-label="Money received and paid over time">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={points} margin={{ top: 8, right: 4, left: 0, bottom: 0 }} barGap={2}>
          <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} vertical={false} />
          <XAxis dataKey="date" tickFormatter={label} minTickGap={24} {...AXIS} />
          <YAxis tickFormatter={formatMoneyShort} width={56} {...AXIS} />
          <Tooltip
            formatter={(value: number) => formatMoney(value)}
            labelFormatter={(date) => label(String(date))}
            cursor={{ fill: 'rgba(15,23,42,0.04)' }}
          />
          <Legend iconType="circle" iconSize={9} itemSorter={null} />
          <Bar
            animationDuration={CHART_ANIMATION_MS}
            name="Received"
            dataKey="moneyIn"
            fill={CHART_COLORS.in}
            radius={[6, 6, 0, 0]}
            maxBarSize={28}
          />
          <Bar
            animationDuration={CHART_ANIMATION_MS}
            name="Paid"
            dataKey="moneyOut"
            fill={CHART_COLORS.out}
            radius={[6, 6, 0, 0]}
            maxBarSize={28}
          />
        </BarChart>
      </ResponsiveContainer>
    </Box>
  )
}
