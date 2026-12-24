import type { PaymentMode, PaymentSplit, RecordedMode } from '@/types/models'
import { round2, toNumber } from './format'

export type SplitDraft = { mode: PaymentMode; amount: string }

export const PAYMENT_MODES: { value: PaymentMode; label: string }[] = [
  { value: 'cash', label: 'Cash' },
  { value: 'upi', label: 'UPI' },
  { value: 'card', label: 'Card' },
  { value: 'cheque', label: 'Cheque' },
]

export const MODE_LABELS: Record<RecordedMode, string> = {
  cash: 'Cash',
  upi: 'UPI',
  card: 'Card',
  cheque: 'Cheque',
  bank: 'Bank transfer',
  other: 'Not recorded',
}

export const EMPTY_SPLITS: SplitDraft[] = [{ mode: 'cash', amount: '' }]

export const splitTotal = (splits: SplitDraft[]) =>
  round2(splits.reduce((sum, split) => sum + toNumber(split.amount), 0))

export const toSplitPayload = (splits: SplitDraft[]): PaymentSplit[] =>
  splits
    .map(({ mode, amount }) => ({ mode, amount: round2(toNumber(amount)) }))
    .filter((split) => split.amount > 0)

type PaidBill = { paymentSplits?: PaymentSplit[]; paidAmount: number; laterPaidAmount?: number }

/** What was paid when the bill was made. Old bills may have an amount but no mode. */
export const splitsFromBill = (bill: PaidBill): SplitDraft[] => {
  if (bill.paymentSplits?.length) {
    return bill.paymentSplits.map(({ mode, amount }) => ({ mode, amount: String(amount) }))
  }
  const paid = round2(bill.paidAmount - (bill.laterPaidAmount ?? 0))
  return paid > 0 ? [{ mode: 'cash', amount: String(paid) }] : EMPTY_SPLITS
}

export const describeModes = (splits: PaymentSplit[], fallback: RecordedMode) =>
  splits.length ? splits.map((split) => MODE_LABELS[split.mode]).join(' + ') : MODE_LABELS[fallback]
