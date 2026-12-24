import { Box, Flex, HStack, SimpleGrid, Text } from '@chakra-ui/react'
import type { Ageing } from '@/types/models'
import { formatMoney } from '@/utils/format'

const BUCKETS: { key: keyof Ageing; label: string; color: string }[] = [
  { key: 'upTo30', label: '0-30 days', color: '#14b8a6' },
  { key: 'upTo60', label: '31-60 days', color: '#fbbf24' },
  { key: 'upTo90', label: '61-90 days', color: '#f97316' },
  { key: 'over90', label: 'Over 90 days', color: '#b91c1c' },
  { key: 'undated', label: 'Old balance', color: '#64748b' },
]

/** How long the open money has been waiting. */
export const AgeingBar = ({ ageing }: { ageing: Ageing }) => {
  const buckets = BUCKETS.filter(({ key }) => key !== 'undated' || ageing.undated > 0)
  return (
    <Box>
      <Flex
        h="12px"
        borderRadius="full"
        overflow="hidden"
        bg="surface.sunken"
        gap="2px"
        aria-hidden
      >
        {buckets
          .filter(({ key }) => ageing[key] > 0)
          .map(({ key, color }) => (
            <Box key={key} flexGrow={ageing[key]} flexBasis="0" minW="6px" bg={color} />
          ))}
      </Flex>
      <SimpleGrid columns={{ base: 2, md: buckets.length }} gapX="4" gapY="3" mt="4">
        {buckets.map(({ key, label, color }) => (
          <Box key={key}>
            <HStack gap="1.5">
              <Box boxSize="8px" borderRadius="full" bg={color} aria-hidden />
              <Text fontSize="xs" color="ink.muted">
                {label}
              </Text>
            </HStack>
            <Text fontSize="sm" fontWeight="700" fontVariantNumeric="tabular-nums">
              {formatMoney(ageing[key])}
            </Text>
          </Box>
        ))}
      </SimpleGrid>
    </Box>
  )
}
