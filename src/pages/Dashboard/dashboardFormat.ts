import { formatMoney } from '@/utils/format'

/** Whole rupees: paise only add noise on a dashboard. */
export const rupees = (value: number) => formatMoney(Math.round(value || 0))

export const signedPercent = (value: number) => {
  const safe = Number.isFinite(value) ? value : 0
  return `${safe > 0 ? '+' : ''}${safe.toFixed(1)}%`
}
