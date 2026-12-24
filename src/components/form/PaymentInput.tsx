import { Box, Button, HStack, IconButton, Stack } from '@chakra-ui/react'
import { Plus, Trash2 } from 'lucide-react'
import { PAYMENT_MODES, splitTotal, type SplitDraft } from '@/utils/paymentSplits'
import { formatMoney, round2 } from '@/utils/format'
import { NumberInput, SelectInput } from './fields'

type PaymentInputProps = {
  splits: SplitDraft[]
  onChange: (splits: SplitDraft[]) => void
  /** Full amount, offered as a one-tap fill. */
  fullAmount: number
  autoFocus?: boolean
}

/** One amount with its mode. More rows only when the payment is split. */
export const PaymentInput = ({ splits, onChange, fullAmount, autoFocus }: PaymentInputProps) => {
  const update = (index: number, change: Partial<SplitDraft>) =>
    onChange(splits.map((split, i) => (i === index ? { ...split, ...change } : split)))

  const remaining = round2(fullAmount - splitTotal(splits))
  const unusedMode = PAYMENT_MODES.find(
    ({ value }) => !splits.some((split) => split.mode === value),
  )

  const fillRemaining = () => {
    const last = splits.length - 1
    const amount = round2(remaining + Number(splits[last].amount || 0))
    update(last, { amount: String(amount) })
  }

  return (
    <Stack gap="2">
      {splits.map((split, index) => (
        <HStack key={index} gap="2">
          <Box w="116px" flexShrink={0}>
            <SelectInput
              aria-label="Payment mode"
              value={split.mode}
              options={PAYMENT_MODES}
              onChange={(mode) => update(index, { mode })}
            />
          </Box>
          <NumberInput
            aria-label="Amount paid"
            prefix="₹"
            placeholder="0"
            value={split.amount}
            autoFocus={autoFocus && index === 0}
            onChange={(amount) => update(index, { amount })}
          />
          {splits.length > 1 && (
            <IconButton
              aria-label="Remove this payment"
              variant="ghost"
              boxSize="44px"
              onClick={() => onChange(splits.filter((_, i) => i !== index))}
            >
              <Trash2 size={16} />
            </IconButton>
          )}
        </HStack>
      ))}
      <HStack gap="2" wrap="wrap">
        {remaining > 0 && (
          <Button
            variant="outline"
            size="sm"
            h={{ base: '40px', md: '32px' }}
            onClick={fillRemaining}
          >
            Pay full {formatMoney(fullAmount)}
          </Button>
        )}
        {unusedMode && (
          <Button
            variant="ghost"
            size="sm"
            h={{ base: '40px', md: '32px' }}
            onClick={() => onChange([...splits, { mode: unusedMode.value, amount: '' }])}
          >
            <Plus size={14} /> Split payment
          </Button>
        )}
      </HStack>
    </Stack>
  )
}
