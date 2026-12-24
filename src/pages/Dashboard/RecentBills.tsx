import { Box, HStack, Stack, Text } from '@chakra-ui/react'
import type { OpenedBill } from '@/components/bill/openedBill'
import { SettlementBadge } from '@/components/data/StatusBadge'
import type { Settlement } from '@/types/models'
import { formatShortDate } from '@/utils/dates'
import { rupees } from './dashboardFormat'

export type RecentBill = OpenedBill & {
  name?: string
  date: string
  amount: number
  settlement: Settlement
}

type RecentBillsProps = {
  bills: RecentBill[]
  emptyText: string
  onOpen: (bill: OpenedBill) => void
}

export const RecentBills = ({ bills, emptyText, onOpen }: RecentBillsProps) => {
  if (bills.length === 0) {
    return (
      <Text fontSize="sm" color="gray.500" py="4">
        {emptyText}
      </Text>
    )
  }
  return (
    <Stack gap="0">
      {bills.map(({ id, title, name, date, amount, settlement }) => (
        <HStack
          key={id}
          as="button"
          onClick={() => onOpen({ id, title })}
          w="full"
          minH="58px"
          py="2"
          gap="3"
          textAlign="left"
          cursor="pointer"
          borderTopWidth="1px"
          borderColor="gray.100"
          _first={{ borderTopWidth: 0 }}
        >
          <Box flex="1" minW="0">
            <Text fontSize="sm" fontWeight="600" color="gray.900" truncate>
              {name ?? title}
            </Text>
            <Text fontSize="xs" color="gray.500" truncate>
              {name ? `${title}, ` : ''}
              {formatShortDate(date)}
            </Text>
          </Box>
          <Stack gap="1" align="flex-end">
            <Text fontSize="sm" fontWeight="700" color="gray.900" fontVariantNumeric="tabular-nums">
              {rupees(amount)}
            </Text>
            <SettlementBadge value={settlement} />
          </Stack>
        </HStack>
      ))}
    </Stack>
  )
}
