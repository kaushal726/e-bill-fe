import { Box, HStack, Text } from '@chakra-ui/react'
import { useState } from 'react'
import { API_ENDPOINTS } from '@/api/apiEndpoints'
import { request } from '@/api/request'
import { notify } from '@/components/common/notify'
import { FieldShell, NoteField, Segments, TextField } from '@/components/form/fields'
import { FormModal } from '@/components/form/FormModal'
import { PaymentInput } from '@/components/form/PaymentInput'
import { PartyPicker } from '@/components/party/PartyPicker'
import { useApiMutation } from '@/hooks/useApi'
import { useConfirm } from '@/hooks/useConfirm'
import type { PartyType } from '@/types/models'
import { toDay } from '@/utils/dates'
import { formatMoney } from '@/utils/format'
import { EMPTY_SPLITS, splitTotal, toSplitPayload } from '@/utils/paymentSplits'
import { createSaveKey } from '@/utils/saveKey'

export type PaymentTarget = {
  type: PartyType
  /** Missing for walk-ins, who are matched by name. */
  partyId?: string | null
  name: string
  due: number
  /** Walk-ins often share a name, so a payment from a bill goes to that bill only. */
  billId?: string
}

/** A payment made from one bill still goes to the account of a saved customer or supplier. */
export const targetFromBill = (
  type: PartyType,
  bill: { _id: string; outstanding: number },
  name: string,
  party?: { _id: string; balance?: number; pendingAmount?: number } | null,
): PaymentTarget => ({
  type,
  name,
  partyId: party?._id,
  due: party?.balance ?? party?.pendingAmount ?? bill.outstanding,
  billId: party ? undefined : bill._id,
})

const TYPE_OPTIONS = [
  { value: 'customer', label: 'Money received' },
  { value: 'supplier', label: 'Money paid' },
] as const

const describeDue = ({ type, due }: PaymentTarget) => {
  if (due > 0) return `${type === 'customer' ? 'They owe you' : 'You owe them'} ${formatMoney(due)}`
  if (due < 0) return `Advance of ${formatMoney(-due)}`
  return 'Nothing due'
}

type PaymentModalProps = { target?: PaymentTarget; onClose: () => void }

const PaymentForm = ({ target: fixedTarget, onClose }: PaymentModalProps) => {
  const [type, setType] = useState<PartyType>(fixedTarget?.type ?? 'customer')
  const [picked, setPicked] = useState<PaymentTarget>()
  const [splits, setSplits] = useState(EMPTY_SPLITS)
  const [paymentDate, setPaymentDate] = useState(toDay())
  const [note, setNote] = useState('')
  const [saveKey] = useState(createSaveKey)
  const target = fixedTarget ?? picked
  const amount = splitTotal(splits)
  const due = Math.max(0, target?.due ?? 0)
  const isWalkIn = !!target && !target.partyId

  const confirm = useConfirm()
  const save = useApiMutation(
    (body: object) => request('post', API_ENDPOINTS.PAYMENT.CREATE, { body, saveKey }),
    type === 'customer' ? 'Money received' : 'Payment saved',
  )

  const submit = async () => {
    if (!target) return notify('Choose who the payment is for', 'error')
    if (amount <= 0) return notify('Enter an amount', 'error')
    // A walk-in has no account to keep extra money in.
    if (isWalkIn && amount > due) return notify('Amount is more than what is due', 'error')
    const isReceived = type === 'customer'
    const isConfirmed = await confirm({
      title: isReceived ? 'Save money received?' : 'Save money paid?',
      text: `${formatMoney(amount)} ${isReceived ? 'from' : 'to'} ${target.name}.`,
      confirmLabel: 'Save payment',
    })
    if (!isConfirmed) return
    save.mutate(
      {
        paidToType: type,
        ...(target.partyId
          ? { [`${type}Id`]: target.partyId }
          : { [`${type}Name`]: target.name, billId: target.billId }),
        paymentSplits: toSplitPayload(splits),
        paymentDate,
        note: note.trim(),
      },
      { onSuccess: onClose },
    )
  }

  const left = due - amount

  return (
    <FormModal
      open
      onClose={onClose}
      onSubmit={submit}
      title={fixedTarget ? (type === 'customer' ? 'Receive money' : 'Pay supplier') : 'New payment'}
      submitLabel={amount > 0 ? `Save ${formatMoney(amount)}` : 'Save'}
      isSaving={save.isPending}
    >
      {!fixedTarget && (
        <>
          <Segments
            fill
            label="Payment type"
            value={type}
            options={TYPE_OPTIONS}
            onChange={(value) => {
              setType(value)
              setPicked(undefined)
            }}
          />
          <FieldShell label={type === 'customer' ? 'Received from' : 'Paid to'} required>
            <PartyPicker
              key={type}
              type={type}
              selectedLabel={picked?.name ?? ''}
              onSelect={({ id, name, due: partyDue }) =>
                setPicked({ type, partyId: id, name, due: partyDue })
              }
              onClear={() => setPicked(undefined)}
            />
          </FieldShell>
        </>
      )}

      {target && (
        <HStack bg="surface.muted" borderRadius="12px" px="4" py="3" justify="space-between">
          <Box minW="0">
            <Text fontWeight="600" fontSize="sm" truncate>
              {target.name}
            </Text>
            <Text fontSize="sm" color="ink.muted">
              {describeDue(target)}
            </Text>
            {target.partyId && due > 0 && (
              <Text fontSize="xs" color="ink.muted">
                Oldest bills are cleared first
              </Text>
            )}
          </Box>
          {amount > 0 && due > 0 && (
            <Box textAlign="right" flexShrink={0}>
              <Text fontSize="xs" color="ink.muted">
                {left >= 0 ? 'Left after this' : 'Goes to advance'}
              </Text>
              <Text fontSize="sm" fontWeight="700" fontVariantNumeric="tabular-nums">
                {formatMoney(Math.abs(left))}
              </Text>
            </Box>
          )}
        </HStack>
      )}

      <FieldShell label="Amount" required>
        <Box w="full">
          <PaymentInput
            splits={splits}
            onChange={setSplits}
            fullAmount={due}
            autoFocus={!!fixedTarget}
          />
        </Box>
      </FieldShell>
      <TextField
        label="Date"
        type="date"
        max={toDay()}
        value={paymentDate}
        onChange={setPaymentDate}
      />
      <NoteField value={note} onChange={setNote} />
    </FormModal>
  )
}

type OpenablePaymentModalProps = PaymentModalProps & { open: boolean }

export const PaymentModal = ({ open, ...form }: OpenablePaymentModalProps) =>
  open ? <PaymentForm {...form} /> : null
