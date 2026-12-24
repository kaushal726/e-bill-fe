import { Button } from '@chakra-ui/react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { API_ENDPOINTS } from '@/api/apiEndpoints'
import { request } from '@/api/request'
import { ErrorState } from '@/components/data/States'
import { SettlementBadge } from '@/components/data/StatusBadge'
import { DeleteButton, EditButton } from '@/components/details/DetailActions'
import {
  BigFigure,
  DetailSection,
  DetailsLoading,
  Facts,
  LineList,
  LineRow,
} from '@/components/details/DetailParts'
import { DetailsDrawer } from '@/components/details/DetailsDrawer'
import { ConfirmModal } from '@/components/form/ConfirmModal'
import { PaymentModal, targetFromBill } from '@/components/payments/PaymentModal'
import { useApiMutation, useApiQuery } from '@/hooks/useApi'
import type { Sale, SaleItem } from '@/types/models'
import { formatDate } from '@/utils/dates'
import { formatMoney, formatQty } from '@/utils/format'
import { BillButtons } from './BillButtons'
import { billHeadline } from './billHeadline'
import { PaidFacts } from './PaidFacts'

const describeItem = (item: SaleItem) => {
  const parts = [
    `${formatQty(item.quantity)} ${item.productId?.unit ?? ''} x ${formatMoney(item.price)}`,
  ]
  if (item.lineDiscountAmount > 0) parts.push(`${formatMoney(item.lineDiscountAmount)} off`)
  if (item.gstPercentage > 0) {
    parts.push(`${formatQty(item.gstPercentage)}% GST${item.gstInclusive ? ' included' : ''}`)
  }
  return parts.join(', ')
}

const SaleDetails = ({ sale }: { sale: Sale }) => (
  <>
    <BigFigure {...billHeadline(sale)} />
    <BillButtons
      url={`${API_ENDPOINTS.SALE.GET_BY_ID}/${sale._id}/invoice`}
      invoiceNumber={sale.invoiceNumber}
    />
    <DetailSection title={`Items (${sale.items.length})`}>
      <LineList>
        {sale.items.map((item, index) => (
          <LineRow
            key={index}
            title={item.productId?.name ?? 'Deleted product'}
            text={describeItem(item)}
            value={formatMoney(item.lineTotalAmount)}
          />
        ))}
      </LineList>
    </DetailSection>
    <DetailSection title="Bill amount">
      <Facts
        items={[
          { label: 'Items', value: formatMoney(sale.subtotalAmount) },
          sale.totalDiscountAmount > 0 && {
            label: 'Discount',
            value: `- ${formatMoney(sale.totalDiscountAmount)}`,
          },
          sale.totalGstAmount > 0 && { label: 'GST', value: formatMoney(sale.totalGstAmount) },
          ...sale.extraCharges.map(({ label, amount }) => ({ label, value: formatMoney(amount) })),
          { label: 'Total', value: formatMoney(sale.totalAmount), strong: true },
        ]}
      />
    </DetailSection>
    <PaidFacts bill={sale} />
    {(sale.staffId || sale.note) && (
      <DetailSection title="Other">
        <Facts
          items={[
            { label: 'Sold by', value: sale.staffId?.name },
            {
              label: 'Staff incentive',
              value: sale.staffIncentive && formatMoney(sale.staffIncentive),
            },
            { label: 'Note', value: sale.note },
          ]}
        />
      </DetailSection>
    )}
  </>
)

type SaleDrawerProps = { saleId: string; title: string; onClose: () => void }

export const SaleDrawer = ({ saleId, title, onClose }: SaleDrawerProps) => {
  const navigate = useNavigate()
  const [modal, setModal] = useState<'pay' | 'delete' | null>(null)
  const query = useApiQuery<Sale>(`${API_ENDPOINTS.SALE.GET_BY_ID}/${saleId}`)
  const remove = useApiMutation(
    () => request('delete', `${API_ENDPOINTS.SALE.DELETE}/${saleId}`),
    'Bill deleted',
  )
  const sale = query.data

  return (
    <>
      <DetailsDrawer
        open
        onClose={onClose}
        title={title}
        badge={sale && <SettlementBadge value={sale.settlement} />}
        subtitle={sale && `${sale.customerName}, ${formatDate(sale.saleDate)}`}
        actions={
          sale && (
            <>
              <DeleteButton onClick={() => setModal('delete')} />
              <EditButton onClick={() => navigate(`/sales/${saleId}/edit`)} />
              {sale.outstanding > 0 && (
                <Button onClick={() => setModal('pay')}>Receive money</Button>
              )}
            </>
          )
        }
      >
        {query.isError && <ErrorState onRetry={query.refetch} />}
        {query.isLoading && <DetailsLoading />}
        {sale && <SaleDetails sale={sale} />}
      </DetailsDrawer>
      {sale && (
        <PaymentModal
          open={modal === 'pay'}
          onClose={() => setModal(null)}
          target={targetFromBill('customer', sale, sale.customerName, sale.customerId)}
        />
      )}
      <ConfirmModal
        open={modal === 'delete'}
        onClose={() => setModal(null)}
        title="Delete this bill?"
        text="Its items go back to stock and its amount is taken off the customer's balance. This cannot be undone."
        isWorking={remove.isPending}
        onConfirm={() =>
          remove.mutate(undefined, { onSuccess: onClose, onError: () => setModal(null) })
        }
      />
    </>
  )
}
