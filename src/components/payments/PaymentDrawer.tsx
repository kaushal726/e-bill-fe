import { useState } from 'react'
import { API_ENDPOINTS } from '@/api/apiEndpoints'
import { request } from '@/api/request'
import { StatusBadge } from '@/components/data/StatusBadge'
import { DeleteButton } from '@/components/details/DetailActions'
import { BigFigure, DetailSection, Facts } from '@/components/details/DetailParts'
import { DetailsDrawer } from '@/components/details/DetailsDrawer'
import { ConfirmModal } from '@/components/form/ConfirmModal'
import { useApiMutation } from '@/hooks/useApi'
import type { Payment } from '@/types/models'
import { formatDate, formatDateTime } from '@/utils/dates'
import { formatMoney } from '@/utils/format'
import { MODE_LABELS } from '@/utils/paymentSplits'

type PaymentDrawerProps = { payment: Payment; onClose: () => void }

export const PaymentDrawer = ({ payment, onClose }: PaymentDrawerProps) => {
  const [isDeleting, setDeleting] = useState(false)
  const isReceived = payment.paidToType === 'customer'
  const remove = useApiMutation(
    () => request('delete', `${API_ENDPOINTS.PAYMENT.DELETE}/${payment._id}`),
    'Payment deleted',
  )
  const splits = payment.paymentSplits.length
    ? payment.paymentSplits
    : [{ mode: payment.paymentMode, amount: payment.amount }]

  return (
    <>
      <DetailsDrawer
        open
        onClose={onClose}
        title={payment.party.name}
        badge={
          <StatusBadge tone={isReceived ? 'good' : 'warn'}>
            {isReceived ? 'Received' : 'Paid'}
          </StatusBadge>
        }
        subtitle={formatDate(payment.paymentDate)}
        actions={payment.canDelete && <DeleteButton onClick={() => setDeleting(true)} />}
      >
        <BigFigure
          label={isReceived ? 'Money received' : 'Money paid'}
          value={formatMoney(payment.amount)}
          tone={isReceived ? 'good' : undefined}
        />
        <DetailSection title="Paid by">
          <Facts
            items={splits.map(({ mode, amount }) => ({
              label: MODE_LABELS[mode],
              value: formatMoney(amount),
            }))}
          />
        </DetailSection>
        <DetailSection title="Details">
          <Facts
            items={[
              { label: isReceived ? 'From' : 'To', value: payment.party.name },
              { label: 'Mobile', value: payment.party.mobileNumber },
              { label: 'Account', value: payment.party.isWalkIn ? 'Walk-in' : 'Saved' },
              { label: 'Payment date', value: formatDate(payment.paymentDate) },
              { label: 'Entered on', value: formatDateTime(payment.createdAt) },
              { label: 'Note', value: payment.note },
            ]}
          />
        </DetailSection>
      </DetailsDrawer>
      <ConfirmModal
        open={isDeleting}
        onClose={() => setDeleting(false)}
        title="Delete this payment?"
        text="The amount becomes due again. This cannot be undone."
        isWorking={remove.isPending}
        onConfirm={() =>
          remove.mutate(undefined, { onSuccess: onClose, onError: () => setDeleting(false) })
        }
      />
    </>
  )
}
