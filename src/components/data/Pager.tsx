import { Button, HStack, Text } from '@chakra-ui/react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { Pagination } from '@/types/models'
import { formatQty } from '@/utils/format'

type PagerProps = { pagination: Pagination; onChange: (page: number) => void }

export const Pager = ({ pagination, onChange }: PagerProps) => {
  const { currentPage, totalPages, totalCount, limit } = pagination
  if (totalCount === 0) return null
  const from = (currentPage - 1) * limit + 1
  const to = Math.min(currentPage * limit, totalCount)

  return (
    <HStack px={{ base: '4', md: '5' }} minH="56px" borderTopWidth="1px" borderColor="line" gap="2">
      <Text flex="1" fontSize="xs" color="ink.muted" fontVariantNumeric="tabular-nums">
        {formatQty(from)}-{formatQty(to)} of {formatQty(totalCount)}
      </Text>
      {totalPages > 1 && (
        <>
          <Button
            aria-label="Previous page"
            variant="outline"
            h={{ base: '44px', md: '34px' }}
            minW={{ base: '44px', md: '34px' }}
            px="0"
            disabled={currentPage <= 1}
            onClick={() => onChange(currentPage - 1)}
          >
            <ChevronLeft size={16} />
          </Button>
          <Text fontSize="xs" fontWeight="600" px="1" fontVariantNumeric="tabular-nums">
            {currentPage} / {totalPages}
          </Text>
          <Button
            aria-label="Next page"
            variant="outline"
            h={{ base: '44px', md: '34px' }}
            minW={{ base: '44px', md: '34px' }}
            px="0"
            disabled={currentPage >= totalPages}
            onClick={() => onChange(currentPage + 1)}
          >
            <ChevronRight size={16} />
          </Button>
        </>
      )}
    </HStack>
  )
}
