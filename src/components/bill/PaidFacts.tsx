import { DetailSection, Facts } from '@/components/details/DetailParts'
import type { PaymentSplit } from '@/types/models'
import { formatMoney, round2 } from '@/utils/format'
import { MODE_LABELS } from '@/utils/paymentSplits'

type PaidFactsProps = {
  bill: {
    paymentSplits: PaymentSplit[]
    paidAmount: number
    laterPaidAmount?: number
    dueAmount: number
    outstanding: number
  }
}

export const PaidFacts = ({ bill }: PaidFactsProps) => {
  const recorded = bill.paymentSplits.reduce((sum, split) => sum + split.amount, 0)
  const later = bill.laterPaidAmount ?? 0
  const unknownMode = round2(bill.paidAmount - later - recorded)
  const cleared = round2(Math.max(0, bill.dueAmount) - bill.outstanding)

  return (
    <DetailSection title="Payment">
      <Facts
        items={[
          ...bill.paymentSplits.map(({ mode, amount }) => ({
            label: `Paid by ${MODE_LABELS[mode]}`,
            value: formatMoney(amount),
          })),
          unknownMode > 0 && { label: 'Paid', value: formatMoney(unknownMode) },
          later > 0 && { label: 'Paid later', value: formatMoney(later) },
          cleared > 0 && { label: 'Cleared from account payments', value: formatMoney(cleared) },
          bill.outstanding > 0
            ? {
                label: 'Still due',
                value: formatMoney(bill.outstanding),
                strong: true,
                tone: 'bad',
              }
            : { label: 'Still due', value: 'Nothing', strong: true, tone: 'good' },
        ]}
      />
    </DetailSection>
  )
}
