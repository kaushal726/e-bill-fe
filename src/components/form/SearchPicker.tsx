import { Combobox, createListCollection, HStack, Portal, Spinner, Text } from '@chakra-ui/react'
import { useEffect, useMemo, useState } from 'react'
import { useApiQuery } from '@/hooks/useApi'
import { useDebounced } from '@/hooks/useDebounced'

export type PickerOption<T> = { value: string; label: string; hint?: string; record: T }

type SearchPickerProps<TReply, T> = {
  /** Search address of the list and how to read its rows. */
  url: string
  readRows: (reply: TReply) => T[]
  toOption: (row: T) => Omit<PickerOption<T>, 'record'>
  /** Text of the current choice, or empty. */
  selectedLabel: string
  onSelect: (row: T) => void
  onClear?: () => void
  placeholder: string
  'aria-label'?: string
  invalid?: boolean
  disabled?: boolean
  /** Empties the box after each pick, for adding many rows one after another. */
  clearOnSelect?: boolean
}

const RESULT_LIMIT = 20

/** Type-to-search box that looks through the whole list on the server. */
export const SearchPicker = <TReply, T>({
  url,
  readRows,
  toOption,
  selectedLabel,
  onSelect,
  onClear,
  placeholder,
  'aria-label': ariaLabel,
  invalid,
  disabled,
  clearOnSelect,
}: SearchPickerProps<TReply, T>) => {
  const [text, setText] = useState(selectedLabel)
  const [isOpen, setOpen] = useState(false)
  const typed = text === selectedLabel ? '' : text
  const search = useDebounced(typed.trim())

  useEffect(() => setText(selectedLabel), [selectedLabel])

  const { data, isFetching } = useApiQuery<TReply>(
    url,
    { search, page: 1, limit: RESULT_LIMIT },
    { enabled: isOpen },
  )

  const collection = useMemo(() => {
    const rows = data ? readRows(data) : []
    const items: PickerOption<T>[] = rows.map((row) => ({ ...toOption(row), record: row }))
    return createListCollection({ items })
    // readRows and toOption are plain readers, so only new data matters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data])

  const handleSelect = (value: string) => {
    const option = collection.find(value)
    if (!option) return
    setText(clearOnSelect ? '' : option.label)
    onSelect(option.record)
  }

  return (
    <Combobox.Root
      collection={collection}
      value={[]}
      inputValue={text}
      open={isOpen}
      onOpenChange={(event) => setOpen(event.open)}
      onInputValueChange={(event) => {
        if (event.reason !== 'input-change') return
        setText(event.inputValue)
        if (!event.inputValue) onClear?.()
      }}
      onValueChange={(event) => handleSelect(event.value[0])}
      onInteractOutside={() => setText(selectedLabel)}
      openOnClick
      disabled={disabled}
      invalid={invalid}
      positioning={{ strategy: 'fixed', sameWidth: true }}
      width="full"
    >
      <Combobox.Control>
        <Combobox.Input
          placeholder={placeholder}
          aria-label={ariaLabel ?? placeholder}
          h="44px"
          bg="surface"
          borderColor={invalid ? 'bad' : 'line.strong'}
          borderRadius="10px"
          fontSize={{ base: '16px', md: 'sm' }}
          _placeholder={{ fontSize: 'sm' }}
          onFocus={(event) => event.target.select()}
        />
        <Combobox.IndicatorGroup>
          {isOpen && isFetching && <Spinner size="xs" color="ink.muted" />}
          <Combobox.Trigger />
        </Combobox.IndicatorGroup>
      </Combobox.Control>
      <Portal>
        <Combobox.Positioner zIndex="popover !important">
          <Combobox.Content bg="surface" borderRadius="12px" maxH="300px" p="1.5">
            {collection.items.length === 0 && (
              <Text px="3" py="4" fontSize="sm" color="ink.muted">
                {isFetching ? 'Searching...' : 'Nothing found'}
              </Text>
            )}
            {collection.items.map((option) => (
              <Combobox.Item key={option.value} item={option} minH="44px" borderRadius="8px">
                <HStack flex="1" minW="0" justify="space-between" gap="3">
                  <Combobox.ItemText truncate>{option.label}</Combobox.ItemText>
                  {option.hint && (
                    <Text fontSize="xs" color="ink.muted" flexShrink={0}>
                      {option.hint}
                    </Text>
                  )}
                </HStack>
              </Combobox.Item>
            ))}
          </Combobox.Content>
        </Combobox.Positioner>
      </Portal>
    </Combobox.Root>
  )
}
