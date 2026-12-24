import { Box, Button, HStack, Input, InputGroup, Stack } from '@chakra-ui/react'
import { ListFilter, Search, X } from 'lucide-react'
import { useState } from 'react'
import { SelectField, SelectInput, Segments, type Option } from '@/components/form/fields'
import { ResponsiveModal } from '@/components/form/ResponsiveModal'
import type { ListState } from '@/hooks/useListState'

export type FilterConfig<K extends string = string> = {
  key: K
  label: string
  /** Text of the "no filter" choice, for example "All categories". */
  allLabel: string
  options: readonly Option[]
}

type ListToolbarProps<K extends string> = {
  list: ListState<K>
  searchPlaceholder: string
  /** The main split of the list, always visible. */
  tabs?: { key: K; label: string; options: readonly Option[] }
  filters?: FilterConfig<K>[]
}

export const ListToolbar = <K extends string>({
  list,
  searchPlaceholder,
  tabs,
  filters = [],
}: ListToolbarProps<K>) => {
  const { searchText, setSearchText: onSearch, filters: values, clearAll: onClear } = list
  const [isSheetOpen, setSheetOpen] = useState(false)
  const activeCount = filters.filter((filter) => values[filter.key]).length
  const setValue = (key: K, value: string) =>
    list.setFilters({ [key]: value } as Partial<Record<K, string>>)

  // Its place is always kept, so nothing moves when it appears or goes away.
  const canClear = !!searchText || activeCount > 0
  const clearButton = (
    <Button
      variant="ghost"
      // Phones clear from inside the filter sheet, where there is room.
      hideBelow="md"
      h="40px"
      px="3"
      flexShrink={0}
      aria-label="Clear filters"
      opacity={canClear ? 1 : 0}
      visibility={canClear ? 'visible' : 'hidden'}
      transition="opacity 100ms, visibility 100ms"
      onClick={onClear}
    >
      <X size={16} aria-hidden />
      Clear
    </Button>
  )

  return (
    <Stack p={{ base: '3', md: '4' }} gap="3">
      {tabs && (
        <HStack justify="space-between" gap="2">
          <Segments
            label={tabs.label}
            options={tabs.options}
            value={values[tabs.key]}
            onChange={(value) => setValue(tabs.key, value)}
          />
          {clearButton}
        </HStack>
      )}
      <HStack gap="2" wrap={{ base: 'nowrap', md: 'wrap' }}>
        <InputGroup
          flex="1"
          minW={{ base: '0', md: '220px' }}
          startElement={<Search size={16} aria-hidden />}
          endElement={
            searchText && (
              <Box
                as="button"
                aria-label="Clear search"
                p="2"
                mr="-2"
                cursor="pointer"
                onClick={() => onSearch('')}
              >
                <X size={14} />
              </Box>
            )
          }
        >
          <Input
            aria-label={searchPlaceholder}
            placeholder={searchPlaceholder}
            value={searchText}
            onChange={(event) => onSearch(event.target.value)}
            h={{ base: '44px', md: '40px' }}
            bg="surface"
            borderColor="line.strong"
            borderRadius="10px"
            fontSize={{ base: '16px', md: 'sm' }}
            _placeholder={{ fontSize: 'sm' }}
          />
        </InputGroup>
        {filters.map((filter) => (
          <Box key={filter.key} hideBelow="md" w="170px">
            <SelectInput
              aria-label={filter.label}
              placeholder={filter.allLabel}
              options={filter.options}
              value={values[filter.key]}
              onChange={(value) => setValue(filter.key, value)}
            />
          </Box>
        ))}
        {!tabs && filters.length > 0 && clearButton}
        {filters.length > 0 && (
          <Button
            hideFrom="md"
            variant="outline"
            h="44px"
            px="3.5"
            aria-label="Filters"
            color={activeCount ? 'accent.text' : 'ink'}
            onClick={() => setSheetOpen(true)}
          >
            <ListFilter size={17} />
            {activeCount > 0 && activeCount}
          </Button>
        )}
      </HStack>

      <ResponsiveModal
        open={isSheetOpen}
        onClose={() => setSheetOpen(false)}
        title="Filters"
        footer={
          <>
            <Button variant="outline" onClick={onClear}>
              Clear all
            </Button>
            <Button onClick={() => setSheetOpen(false)}>Show results</Button>
          </>
        }
      >
        <Stack gap="4">
          {filters.map((filter) => (
            <SelectField
              key={filter.key}
              label={filter.label}
              placeholder={filter.allLabel}
              options={filter.options}
              value={values[filter.key]}
              onChange={(value) => setValue(filter.key, value)}
            />
          ))}
        </Stack>
      </ResponsiveModal>
    </Stack>
  )
}
