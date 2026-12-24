import { Button } from '@chakra-ui/react'
import { useState } from 'react'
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
import { FieldShell, NoteField, TextField } from '@/components/form/fields'
import { FormModal } from '@/components/form/FormModal'
import { PaymentInput } from '@/components/form/PaymentInput'
import { PaymentModal, targetFromBill } from '@/components/payments/PaymentModal'
import { useApiMutation, useApiQuery } from '@/hooks/useApi'
import type { Purchase, PurchaseItem } from '@/types/models'
import { purchaseLineAmounts } from '@/utils/billMath'
import { formatDate, toDay } from '@/utils/dates'
import { formatMoney, formatQty, round2 } from '@/utils/format'
import { splitsFromBill, toSplitPayload } from '@/utils/paymentSplits'
import { BillButtons } from './BillButtons'
import { billHeadline } from './billHeadline'
import { PaidFacts } from './PaidFacts'

const describeItem = (item: PurchaseItem) => {
  const parts = [
    `${formatQty(item.quantity)} ${item.productId?.unit ?? ''} x ${formatMoney(item.invoicePrice)}`,
  ]
  const { discount, gst } = purchaseLineAmounts(item)
  if (discount > 0) parts.push(`${formatMoney(discount)} off`)
  if (gst > 0) parts.push(`${formatMoney(gst)} GST`)
  return parts.join(', ')
}

const PurchaseAmounts = ({ purchase }: { purchase: Purchase }) => {
  const lines = purchase.items.map(purchaseLineAmounts)
  const items = round2(lines.reduce((sum, { base }) => sum + base, 0))
  const discount = round2(lines.reduce((sum, line) => sum + line.discount, 0))
  // Taken from the total, so that the rows always add up to it.
  const gst = round2(purchase.totalAmount - items + discount)
  return (
    <DetailSection title="Bill amount">
      <Facts
        items={[
          { label: 'Items', value: formatMoney(items) },
          discount > 0 && { label: 'Discount', value: `- ${formatMoney(discount)}` },
          gst > 0 && { label: 'GST', value: formatMoney(gst) },
          { label: 'Total', value: formatMoney(purchase.totalAmount), strong: true },
        ]}
      />
    </DetailSection>
  )
}

const PurchaseEditForm = ({ purchase, onClose }: { purchase: Purchase; onClose: () => void }) => {
  const [invoiceNumber, setInvoiceNumber] = useState(purchase.invoiceNumber)
  const [purchaseDate, setPurchaseDate] = useState(toDay(purchase.purchaseDate))
  const [splits, setSplits] = useState(() => splitsFromBill(purchase))
  const [note, setNote] = useState(purchase.note ?? '')
  const save = useApiMutation(
    (body: object) =>
      request('patch', `${API_ENDPOINTS.PURCHASE.UPDATE}/${purchase._id}`, { body }),
    'Purchase saved',
  )
  const submit = () =>
    save.mutate(
      {
        invoiceNumber: invoiceNumber.trim(),
        purchaseDate,
        paymentSplits: toSplitPayload(splits),
        note: note.trim(),
      },
      { onSuccess: onClose },
    )

  return (
    <FormModal
      open
      onClose={onClose}
      onSubmit={submit}
      title="Edit purchase"
      submitLabel="Save"
      isSaving={save.isPending}
    >
      <TextField label="Supplier's bill number" value={invoiceNumber} onChange={setInvoiceNumber} />
      <TextField
        label="Date"
        type="date"
        max={toDay()}
        value={purchaseDate}
        onChange={setPurchaseDate}
      />
      <FieldShell
        label="Paid when buying"
        hint="Items cannot be changed here. Delete the purchase and add it again for that."
      >
        <PaymentInput splits={splits} onChange={setSplits} fullAmount={purchase.totalAmount} />
      </FieldShell>
      <NoteField value={note} onChange={setNote} />
    </FormModal>
  )
}

const PurchaseDetails = ({ purchase }: { purchase: Purchase }) => (
  <>
    <BigFigure {...billHeadline(purchase)} />
    <BillButtons
      url={`${API_ENDPOINTS.PURCHASE.GET_BY_ID}/${purchase._id}/invoice`}
      invoiceNumber={purchase.invoiceNumber}
    />
    <DetailSection title={`Items (${purchase.items.length})`}>
      <LineList>
        {purchase.items.map((item, index) => (
          <LineRow
            key={index}
            title={item.productId?.name ?? 'Deleted product'}
            text={describeItem(item)}
            value={formatMoney(item.totalPrice)}
          />
        ))}
      </LineList>
    </DetailSection>
    <PurchaseAmounts purchase={purchase} />
    <PaidFacts bill={purchase} />
    {purchase.note && <Facts items={[{ label: 'Note', value: purchase.note }]} />}
  </>
)

type PurchaseDrawerProps = { purchaseId: string; title: string; onClose: () => void }

export const PurchaseDrawer = ({ purchaseId, title, onClose }: PurchaseDrawerProps) => {
  const [modal, setModal] = useState<'pay' | 'edit' | 'delete' | null>(null)
  const query = useApiQuery<Purchase>(`${API_ENDPOINTS.PURCHASE.GET_BY_ID}/${purchaseId}`)
  const remove = useApiMutation(
    () => request('delete', `${API_ENDPOINTS.PURCHASE.DELETE}/${purchaseId}`),
    'Purchase deleted',
  )
  const purchase = query.data

  return (
    <>
      <DetailsDrawer
        open
        onClose={onClose}
        title={purchase?.invoiceNumber ?? title}
        badge={purchase && <SettlementBadge value={purchase.settlement} />}
        subtitle={purchase && `${purchase.supplierName}, ${formatDate(purchase.purchaseDate)}`}
        actions={
          purchase && (
            <>
              <DeleteButton onClick={() => setModal('delete')} />
              <EditButton onClick={() => setModal('edit')} />
              {purchase.outstanding > 0 && <Button onClick={() => setModal('pay')}>Pay now</Button>}
            </>
          )
        }
      >
        {query.isError && <ErrorState onRetry={query.refetch} />}
        {query.isLoading && <DetailsLoading />}
        {purchase && <PurchaseDetails purchase={purchase} />}
      </DetailsDrawer>
      {purchase && modal === 'edit' && (
        <PurchaseEditForm purchase={purchase} onClose={() => setModal(null)} />
      )}
      {purchase && (
        <PaymentModal
          open={modal === 'pay'}
          onClose={() => setModal(null)}
          target={targetFromBill('supplier', purchase, purchase.supplierName, purchase.supplierId)}
        />
      )}
      <ConfirmModal
        open={modal === 'delete'}
        onClose={() => setModal(null)}
        title="Delete this purchase?"
        text="Its items are taken out of stock and its amount is taken off the supplier's balance. This cannot be undone."
        isWorking={remove.isPending}
        onConfirm={() =>
          remove.mutate(undefined, { onSuccess: onClose, onError: () => setModal(null) })
        }
      />
    </>
  )
}
