import type { Settlement } from '@/types/models'
import { formatMoney } from '@/utils/format'

type BillMoney = {
  settlement: Settlement
  outstanding: number
  dueAmount: number
  totalAmount: number
}

const describeClosedBill = ({ settlement, dueAmount }: BillMoney) => {
  if (settlement === 'advance') return `${formatMoney(Math.abs(dueAmount))} extra, kept as advance`
  return dueAmount > 0 ? 'Cleared by later payments' : 'Fully paid'
}

/** The headline of a bill: what is still open on it, or that it is done. */
export const billHeadline = (bill: BillMoney) =>
  bill.outstanding > 0
    ? {
        label: 'Still due',
        value: formatMoney(bill.outstanding),
        hint: `of ${formatMoney(bill.totalAmount)}`,
        tone: 'bad' as const,
      }
    : { label: 'Bill total', value: formatMoney(bill.totalAmount), hint: describeClosedBill(bill) }
