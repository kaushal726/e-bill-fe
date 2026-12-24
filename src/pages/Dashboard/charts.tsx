import { Box } from '@chakra-ui/react'
import type { ReactElement } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { AXIS, CHART_ANIMATION_MS, CHART_COLORS } from '@/components/charts/chartStyle'
import type { DashboardStats } from '@/hooks/useDashboardStats'
import { formatMoneyShort, formatQty, titleCase } from '@/utils/format'
import { rupees } from './dashboardFormat'

type Charts = DashboardStats['charts']

const PIE_COLORS = ['#ea580c', '#0f766e', '#2563eb', '#7c3aed']
const PROFIT_COLOR = '#2563eb'
const MARGIN = { top: 10, right: 10, left: 0, bottom: 0 }

const Frame = ({ height, children }: { height: string; children: ReactElement }) => (
  <Box h={height}>
    <ResponsiveContainer width="100%" height="100%">
      {children}
    </ResponsiveContainer>
  </Box>
)

type WeekChartProps = { data: Charts['daily7']; height?: string; compact?: boolean }

export const WeekChart = ({ data, height = '300px', compact = false }: WeekChartProps) => (
  <Frame height={height}>
    <AreaChart data={data} margin={MARGIN}>
      <defs>
        <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="5%" stopColor={CHART_COLORS.in} stopOpacity={0.45} />
          <stop offset="95%" stopColor={CHART_COLORS.in} stopOpacity={0} />
        </linearGradient>
        <linearGradient id="purchaseGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="5%" stopColor={CHART_COLORS.out} stopOpacity={0.4} />
          <stop offset="95%" stopColor={CHART_COLORS.out} stopOpacity={0} />
        </linearGradient>
      </defs>
      <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} vertical={false} />
      <XAxis dataKey="label" padding={{ left: 8, right: 8 }} {...AXIS} />
      <YAxis tickFormatter={formatMoneyShort} width={52} hide={compact} {...AXIS} />
      <Tooltip formatter={(value: number) => rupees(value)} />
      <Legend itemSorter={null} />
      <Area
        animationDuration={CHART_ANIMATION_MS}
        type="monotone"
        name="Sales"
        dataKey="sales"
        stroke={CHART_COLORS.in}
        fill="url(#salesGradient)"
        strokeWidth={3}
      />
      <Area
        animationDuration={CHART_ANIMATION_MS}
        type="monotone"
        name="Purchases"
        dataKey="purchases"
        stroke={CHART_COLORS.out}
        fill="url(#purchaseGradient)"
        strokeWidth={3}
      />
    </AreaChart>
  </Frame>
)

export const PaymentMixChart = ({ data }: { data: Charts['salesByStatus'] }) => (
  <Frame height="300px">
    <PieChart>
      <Pie
        animationDuration={CHART_ANIMATION_MS}
        data={data}
        dataKey="value"
        nameKey="label"
        innerRadius={68}
        outerRadius={104}
        paddingAngle={4}
      >
        {data.map((entry, index) => (
          <Cell key={entry.label} fill={PIE_COLORS[index % PIE_COLORS.length]} />
        ))}
      </Pie>
      <Tooltip formatter={(value: number) => rupees(value)} />
      <Legend itemSorter={null} />
    </PieChart>
  </Frame>
)

export const MonthlyChart = ({ data }: { data: Charts['monthly6'] }) => (
  <Frame height="290px">
    <ComposedChart data={data} margin={MARGIN}>
      <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} vertical={false} />
      <XAxis dataKey="label" {...AXIS} />
      <YAxis tickFormatter={formatMoneyShort} width={56} {...AXIS} />
      <Tooltip formatter={(value: number) => rupees(value)} />
      <Legend itemSorter={null} />
      <Bar
        animationDuration={CHART_ANIMATION_MS}
        name="Sales"
        dataKey="sales"
        fill={CHART_COLORS.in}
        radius={[8, 8, 0, 0]}
      />
      <Bar
        animationDuration={CHART_ANIMATION_MS}
        name="Purchases"
        dataKey="purchases"
        fill={CHART_COLORS.out}
        radius={[8, 8, 0, 0]}
      />
      <Line
        animationDuration={CHART_ANIMATION_MS}
        type="monotone"
        name="Profit"
        dataKey="profit"
        stroke={PROFIT_COLOR}
        strokeWidth={3}
        dot={{ r: 3 }}
      />
    </ComposedChart>
  </Frame>
)

export const CategoryStockChart = ({ data }: { data: Charts['stockByCategory'] }) => (
  <Frame height="290px">
    <BarChart data={data} layout="vertical" margin={{ ...MARGIN, left: 10 }}>
      <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} horizontal={false} />
      <XAxis type="number" tickFormatter={formatQty} {...AXIS} />
      <YAxis dataKey="label" type="category" width={96} tickFormatter={titleCase} {...AXIS} />
      <Tooltip
        formatter={(value: number) => formatQty(value)}
        labelFormatter={(label) => titleCase(String(label))}
      />
      <Bar
        animationDuration={CHART_ANIMATION_MS}
        name="In stock"
        dataKey="value"
        radius={[0, 10, 10, 0]}
        fill={CHART_COLORS.out}
      />
    </BarChart>
  </Frame>
)

/** Fits on two lines beside the bars. */
const LABEL_LENGTH = 34
const shorten = (label: string) =>
  label.length > LABEL_LENGTH ? `${label.slice(0, LABEL_LENGTH - 1).trim()}…` : label

const PRODUCT_ROW_PX = 42
/** The two number lines and the legend. */
const AXES_AND_LEGEND_PX = 90

/** One row for each product, so long names never run into each other. */
export const TopProductsChart = ({ data }: { data: Charts['topSellingProducts'] }) => (
  <Frame height={`${data.length * PRODUCT_ROW_PX + AXES_AND_LEGEND_PX}px`}>
    <BarChart data={data} layout="vertical" margin={MARGIN} barGap={2}>
      <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} horizontal={false} />
      <YAxis
        dataKey="label"
        type="category"
        width={172}
        tickFormatter={shorten}
        interval={0}
        {...AXIS}
      />
      <XAxis
        xAxisId="quantity"
        type="number"
        orientation="top"
        tickFormatter={formatQty}
        {...AXIS}
      />
      <XAxis xAxisId="sales" type="number" tickFormatter={formatMoneyShort} {...AXIS} />
      <Tooltip
        formatter={(value: number, name: string) =>
          name === 'Sales' ? rupees(value) : formatQty(value)
        }
      />
      <Legend itemSorter={null} />
      <Bar
        animationDuration={CHART_ANIMATION_MS}
        xAxisId="quantity"
        name="Quantity"
        dataKey="qtySold"
        fill={CHART_COLORS.out}
        radius={[0, 8, 8, 0]}
      />
      <Bar
        animationDuration={CHART_ANIMATION_MS}
        xAxisId="sales"
        name="Sales"
        dataKey="revenue"
        fill={CHART_COLORS.in}
        radius={[0, 8, 8, 0]}
      />
    </BarChart>
  </Frame>
)
