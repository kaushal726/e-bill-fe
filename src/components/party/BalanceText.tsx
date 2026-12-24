import { Box, Text } from '@chakra-ui/react'
import type { PartyType } from '@/types/models'
import { formatMoney } from '@/utils/format'

type BalanceTextProps = {
  type: PartyType
  value: number
  /** Meaning under the amount, for phones where there is no column title. */
  stacked?: boolean
}

const describe = (type: PartyType, value: number) => {
  if (value > 0) return { label: type === 'customer' ? 'to collect' : 'to pay', color: 'bad' }
  if (value < 0) return { label: 'advance', color: 'good' }
  return { label: 'settled', color: 'ink.muted' }
}

export const BalanceText = ({ type, value, stacked }: BalanceTextProps) => {
  const { label, color } = describe(type, value)
  const amount = formatMoney(Math.abs(value))
  if (stacked) {
    return (
      <Box textAlign="right">
        <Text color={color}>{amount}</Text>
        <Text fontSize="xs" fontWeight="500" color="ink.muted">
          {label}
        </Text>
      </Box>
    )
  }
  return (
    <Text as="span" fontWeight="600" color={color}>
      {amount}
      {value < 0 && ' advance'}
    </Text>
  )
}
