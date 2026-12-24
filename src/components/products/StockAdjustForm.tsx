import { Text } from '@chakra-ui/react'
import { useState } from 'react'
import { API_ENDPOINTS } from '@/api/apiEndpoints'
import { request } from '@/api/request'
import { notify } from '@/components/common/notify'
import {
  FieldShell,
  NoteField,
  NumberField,
  QUANTITY_DECIMALS,
  Segments,
  type Option,
} from '@/components/form/fields'
import { FormModal } from '@/components/form/FormModal'
import { useApiMutation } from '@/hooks/useApi'
import { useConfirm } from '@/hooks/useConfirm'
import type { Product } from '@/types/models'
import { formatQty, toNumber } from '@/utils/format'
import { createSaveKey } from '@/utils/saveKey'
import { ProductPicker } from './ProductPicker'

type Reason = 'IN' | 'OUT' | 'damage'

const REASONS: Option<Reason>[] = [
  { value: 'IN', label: 'Stock in' },
  { value: 'OUT', label: 'Stock out' },
  { value: 'damage', label: 'Damaged' },
]

type StockAdjustFormProps = {
  /** Fixed product, or empty to choose one. */
  product?: Product
  onClose: () => void
  onSaved?: () => void
}

export const StockAdjustForm = ({ product: fixed, onClose, onSaved }: StockAdjustFormProps) => {
  const [picked, setPicked] = useState<Product | undefined>(fixed)
  const [reason, setReason] = useState<Reason>('IN')
  const [quantity, setQuantity] = useState('')
  const [note, setNote] = useState('')
  const [saveKey] = useState(createSaveKey)
  const change = toNumber(quantity) * (reason === 'IN' ? 1 : -1)
  const stockAfter = (picked?.stock ?? 0) + change

  const confirm = useConfirm()
  const save = useApiMutation(
    (body: object) => request('post', API_ENDPOINTS.STOCK_HISTORY.ADJUST, { body, saveKey }),
    'Stock updated',
  )

  const submit = async () => {
    if (!picked) return notify('Choose a product', 'error')
    if (change === 0) return notify('Enter a quantity', 'error')
    if (stockAfter < 0) return notify('There is not that much in stock', 'error')
    const isConfirmed = await confirm({
      title: 'Change the stock?',
      text: `It goes from ${formatQty(picked.stock)} to ${formatQty(stockAfter)} ${picked.unit}.`,
      confirmLabel: 'Change stock',
    })
    if (!isConfirmed) return
    save.mutate(
      {
        productId: picked._id,
        type: reason === 'IN' ? 'IN' : 'OUT',
        source: reason === 'damage' ? 'damage' : 'adjustment',
        quantity: Math.abs(change),
        note: note.trim(),
      },
      {
        onSuccess: () => {
          onSaved?.()
          onClose()
        },
      },
    )
  }

  return (
    <FormModal
      open
      onClose={onClose}
      onSubmit={submit}
      title="Change stock"
      submitLabel="Save"
      isSaving={save.isPending}
      width="460px"
    >
      {fixed ? (
        <Text fontSize="sm" fontWeight="600">
          {fixed.name}
        </Text>
      ) : (
        <FieldShell label="Product" required>
          <ProductPicker selectedLabel={picked?.name ?? ''} onSelect={setPicked} />
        </FieldShell>
      )}
      <Segments fill label="Reason" value={reason} options={REASONS} onChange={setReason} />
      <NumberField
        label="Quantity"
        decimals={QUANTITY_DECIMALS}
        required
        value={quantity}
        suffix={picked?.unit}
        onChange={setQuantity}
        hint={
          picked &&
          `${formatQty(picked.stock)} now${change ? `, ${formatQty(stockAfter)} after this` : ''}`
        }
      />
      <NoteField value={note} onChange={setNote} />
    </FormModal>
  )
}
