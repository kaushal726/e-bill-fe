/** Same colours as the dashboard: orange for money in, teal for money out. */
export const CHART_COLORS = { in: '#f97316', out: '#0f766e', grid: '#e2e8f0' } as const

export const AXIS = {
  tickLine: false,
  axisLine: false,
  // As a style: the page's own text size wins over a plain fontSize here.
  tick: { fill: '#64748b', style: { fontSize: '12px' } },
} as const

/** The chart library's own default is 1.5 seconds. */
export const CHART_ANIMATION_MS = 300
