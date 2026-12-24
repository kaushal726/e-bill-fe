import { Box, Center, HStack, Skeleton, Stack, Table, Text } from '@chakra-ui/react'
import { ChevronRight } from 'lucide-react'
import type { KeyboardEvent, ReactNode } from 'react'
import { initials } from '@/utils/format'

export type Column<T> = {
  header: string
  render: (row: T) => ReactNode
  /** Share of the table width, for example "30%". Keeps columns still between pages. */
  width?: string
  align?: 'left' | 'right'
  /** Hidden on tablets, where there is less room. */
  wideOnly?: boolean
}

/** What one row shows on a phone, where there are no columns. */
export type PhoneRow = {
  /** Name used for the round initials, for people and shops. */
  avatar?: string
  title: ReactNode
  subtitle?: ReactNode
  value?: ReactNode
  badge?: ReactNode
}

type DataTableProps<T> = {
  columns: Column<T>[]
  phoneRow: (row: T) => PhoneRow
  rows: T[]
  rowKey: (row: T) => string
  onOpen?: (row: T) => void
  isLoading?: boolean
  isRefreshing?: boolean
}

const SKELETON_ROWS = 8

const openOnKey = (open?: () => void) => (event: KeyboardEvent) => {
  if (event.key !== 'Enter' && event.key !== ' ') return
  event.preventDefault()
  open?.()
}

const PhoneList = <T,>({ rows, phoneRow, rowKey, onOpen }: DataTableProps<T>) => (
  <Stack gap="0" hideFrom="md">
    {rows.map((row) => {
      const { avatar, title, subtitle, value, badge } = phoneRow(row)
      return (
        <HStack
          key={rowKey(row)}
          as={onOpen ? 'button' : 'div'}
          onClick={onOpen && (() => onOpen(row))}
          gap="3"
          px="4"
          py="3"
          minH="64px"
          w="full"
          textAlign="left"
          borderTopWidth="1px"
          borderColor="line"
          _active={{ bg: 'surface.muted' }}
        >
          {avatar && (
            <Center
              boxSize="40px"
              borderRadius="14px"
              bg="accent.soft"
              color="accent.text"
              fontSize="sm"
              fontWeight="700"
              flexShrink={0}
            >
              {initials(avatar)}
            </Center>
          )}
          <Box flex="1" minW="0">
            <Box fontSize="sm" fontWeight="600" truncate>
              {title}
            </Box>
            {subtitle && (
              <Box fontSize="xs" color="ink.muted" mt="0.5" truncate>
                {subtitle}
              </Box>
            )}
          </Box>
          <Stack align="flex-end" gap="1" flexShrink={0}>
            {value && (
              <Box fontSize="sm" fontWeight="700" fontVariantNumeric="tabular-nums">
                {value}
              </Box>
            )}
            {badge}
          </Stack>
        </HStack>
      )
    })}
  </Stack>
)

const LoadingRows = () => (
  <Stack gap="0" aria-label="Loading">
    {Array.from({ length: SKELETON_ROWS }, (_, index) => (
      <HStack key={index} px="5" h="52px" borderTopWidth="1px" borderColor="line" gap="6">
        <Skeleton h="12px" flex="2" />
        <Skeleton h="12px" flex="1" />
        <Skeleton h="12px" flex="1" hideBelow="md" />
        <Skeleton h="12px" w="70px" />
      </HStack>
    ))}
  </Stack>
)

/**
 * Compact list: only the columns needed to find a row. Everything else is in the
 * details drawer that opens when the row is clicked.
 */
export const DataTable = <T,>(props: DataTableProps<T>) => {
  const { columns, rows, rowKey, onOpen, isLoading, isRefreshing } = props
  if (isLoading) return <LoadingRows />

  return (
    <Box
      opacity={isRefreshing ? 0.5 : 1}
      transition="opacity 80ms"
      animation={isRefreshing ? undefined : 'riseIn'}
    >
      <PhoneList {...props} />
      <Table.Root size="md" hideBelow="md" tableLayout="fixed" bg="surface">
        <Table.Header>
          <Table.Row bg="surface.muted">
            {columns.map((column) => (
              <Table.ColumnHeader
                key={column.header}
                w={column.width}
                hideBelow={column.wideOnly ? 'xl' : undefined}
                textAlign={column.align}
                h="38px"
                py="0"
                px={{ base: '3', xl: '5' }}
                fontSize="xs"
                fontWeight="600"
                color="ink.muted"
                borderColor="line"
              >
                {column.header}
              </Table.ColumnHeader>
            ))}
            {onOpen && <Table.ColumnHeader w="44px" p="0" borderColor="line" />}
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {rows.map((row) => (
            <Table.Row
              key={rowKey(row)}
              bg="surface"
              tabIndex={onOpen ? 0 : undefined}
              onClick={onOpen && (() => onOpen(row))}
              onKeyDown={onOpen && openOnKey(() => onOpen(row))}
              cursor={onOpen ? 'pointer' : 'default'}
              _hover={{ bg: 'surface.muted' }}
              _focusVisible={{
                outline: '2px solid',
                outlineColor: 'accent',
                outlineOffset: '-2px',
              }}
              css={{ '&:last-of-type td': { borderBottomWidth: 0 } }}
            >
              {columns.map((column) => (
                <Table.Cell
                  key={column.header}
                  hideBelow={column.wideOnly ? 'xl' : undefined}
                  textAlign={column.align}
                  h="52px"
                  py="0"
                  px={{ base: '3', xl: '5' }}
                  fontSize="sm"
                  borderColor="line"
                  fontVariantNumeric="tabular-nums"
                  truncate
                >
                  {column.render(row)}
                </Table.Cell>
              ))}
              {onOpen && (
                <Table.Cell p="0" color="ink.muted" borderColor="line">
                  <ChevronRight size={16} aria-hidden />
                </Table.Cell>
              )}
            </Table.Row>
          ))}
        </Table.Body>
      </Table.Root>
    </Box>
  )
}

/** Name with a quiet second line, used in the first column of most tables. */
export const TwoLine = ({ title, text }: { title: ReactNode; text?: ReactNode }) => (
  <Box minW="0">
    <Text as="div" fontWeight="600" truncate>
      {title}
    </Text>
    {text && (
      <Text as="div" fontSize="xs" color="ink.muted" truncate>
        {text}
      </Text>
    )}
  </Box>
)
