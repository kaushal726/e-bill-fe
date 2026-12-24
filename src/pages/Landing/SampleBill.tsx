import { Box, Center, HStack, Stack, Text } from '@chakra-ui/react'
import { Check } from 'lucide-react'
import { formatMoney } from '@/utils/format'

const ITEMS = [
  { name: 'Wall Putty 40kg', detail: '2 bag x ₹850', amount: 1700 },
  { name: 'LED Bulb 9W', detail: '6 pcs x ₹110', amount: 660 },
  { name: 'PVC Pipe 1 inch', detail: '4 pcs x ₹295', amount: 1180 },
]
const TOTAL = ITEMS.reduce((sum, { amount }) => sum + amount, 0)

/** A small picture of a bill, drawn with the app's own look. */
export const SampleBill = () => (
  <Box
    bg="surface"
    color="ink"
    borderRadius="24px"
    p={{ base: '5', lg: '7' }}
    w="full"
    maxW="400px"
  >
    <HStack justify="space-between" align="flex-start">
      <Box>
        <Text fontWeight="800" fontSize="lg">
          Sample bill
        </Text>
        <Text fontSize="sm" color="ink.muted">
          26-27/001
        </Text>
      </Box>
      <HStack bg="good.soft" color="good" px="3" py="1.5" borderRadius="full" gap="1.5">
        <Center>
          <Check size={14} strokeWidth={3} aria-hidden />
        </Center>
        <Text fontSize="xs" fontWeight="700">
          Paid
        </Text>
      </HStack>
    </HStack>
    <Stack gap="0" mt="4">
      {ITEMS.map(({ name, detail, amount }) => (
        <HStack key={name} py="3" borderTopWidth="1px" borderColor="line" justify="space-between">
          <Box>
            <Text fontSize="sm" fontWeight="600">
              {name}
            </Text>
            <Text fontSize="xs" color="ink.muted">
              {detail}
            </Text>
          </Box>
          <Text fontSize="sm" fontWeight="700">
            {formatMoney(amount)}
          </Text>
        </HStack>
      ))}
    </Stack>
    <HStack
      bg="navy"
      color="white"
      borderRadius="14px"
      px="4"
      py="3.5"
      mt="2"
      justify="space-between"
    >
      <Text fontWeight="600">Total</Text>
      <Text fontWeight="800" fontSize="xl">
        {formatMoney(TOTAL)}
      </Text>
    </HStack>
  </Box>
)
