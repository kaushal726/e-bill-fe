import { Box, HStack, Text } from '@chakra-ui/react'
import { ReceiptIndianRupee } from 'lucide-react'

export const Brand = ({ compact = false }: { compact?: boolean }) => (
  <HStack gap="2.5">
    <Box bg="accent" color="white" p="1.5" borderRadius="9px" flexShrink={0}>
      <ReceiptIndianRupee size={18} aria-hidden />
    </Box>
    {!compact && (
      <Text fontWeight="700" fontSize="md" letterSpacing="-0.01em">
        e-BillX
      </Text>
    )}
  </HStack>
)
