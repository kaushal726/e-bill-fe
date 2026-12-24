import { Box, Button, Flex, Grid, HStack, IconButton, Stack, Text } from '@chakra-ui/react'
import { PackageSearch, Trash2 } from 'lucide-react'
import { Panel } from '@/components/data/Panel'
import { EmptyState } from '@/components/data/States'
import {
  FieldShell,
  NumberField,
  NumberInput,
  QUANTITY_DECIMALS,
  SelectInput,
  type Option,
} from '@/components/form/fields'
import { ProductPicker } from '@/components/products/ProductPicker'
import type { DiscountType } from '@/types/models'
import { lineTotals, type BillLine } from '@/utils/billMath'
import { formatMoney, formatQty, toNumber } from '@/utils/format'
import { BILL_KINDS } from './billKinds'
import { BillInfoPart, ExtrasPart, PartyPart, PaymentPart, TotalsPart } from './parts'
import type { BillEditorState } from './useBillDraft'

const LINE_GRID = 'minmax(0, 0.7fr) minmax(0, 1fr) minmax(0, 1.2fr) minmax(0, 1.25fr)'
const DISCOUNT_UNITS: Option<DiscountType>[] = [
  { value: 'percentage', label: '%' },
  { value: 'absolute', label: '₹' },
]
const GST_MODES: Option<'add' | 'incl'>[] = [
  { value: 'add', label: 'Add' },
  { value: 'incl', label: 'Incl.' },
]

const Line = ({ line, state }: { line: BillLine; state: BillEditorState }) => {
  const set = (changes: Partial<BillLine>) => state.changeLine(line.key, changes)
  const isShort = line.available !== undefined && toNumber(line.quantity) > line.available

  return (
    <Stack gap="3" px="5" py="4" borderTopWidth="1px" borderColor="line">
      <HStack gap="3" align="flex-start">
        <Box flex="1" minW="0">
          <Text fontSize="sm" fontWeight="600">
            {line.name}
          </Text>
          <Text fontSize="xs" color={isShort ? 'bad' : 'ink.muted'}>
            {line.available === undefined
              ? line.unit
              : `${formatQty(line.available)} ${line.unit} in stock`}
          </Text>
        </Box>
        <Text fontWeight="700" fontVariantNumeric="tabular-nums">
          {formatMoney(lineTotals(line).total)}
        </Text>
        <IconButton
          aria-label="Remove item"
          variant="ghost"
          size="sm"
          mt="-1.5"
          mr="-2"
          onClick={() => state.removeLine(line.key)}
        >
          <Trash2 size={16} />
        </IconButton>
      </HStack>
      <Grid templateColumns={LINE_GRID} gap="3">
        <NumberField
          label="Quantity"
          decimals={QUANTITY_DECIMALS}
          value={line.quantity}
          onChange={(quantity) => set({ quantity })}
        />
        <NumberField
          label="Price"
          prefix="₹"
          value={line.price}
          onChange={(price) => set({ price })}
        />
        <FieldShell label="Discount">
          <HStack gap="1" w="full">
            <NumberInput
              aria-label="Discount"
              value={line.discountValue}
              onChange={(discountValue) => set({ discountValue })}
            />
            <Box w="68px" flexShrink={0}>
              <SelectInput
                aria-label="Discount in"
                value={line.discountType}
                options={DISCOUNT_UNITS}
                onChange={(discountType) => set({ discountType })}
              />
            </Box>
          </HStack>
        </FieldShell>
        <FieldShell label="GST %">
          <HStack gap="1" w="full">
            <NumberInput
              aria-label="GST percent"
              value={line.gstPercentage}
              onChange={(gstPercentage) => set({ gstPercentage })}
            />
            {state.draft.kind === 'sale' && (
              <Box w="78px" flexShrink={0}>
                <SelectInput
                  aria-label="GST type"
                  value={line.gstInclusive ? 'incl' : 'add'}
                  options={GST_MODES}
                  onChange={(mode) => set({ gstInclusive: mode === 'incl' })}
                />
              </Box>
            )}
          </HStack>
        </FieldShell>
      </Grid>
    </Stack>
  )
}

/** Wide screens: items on the left, everything about money on the right. */
export const DesktopBill = ({ state }: { state: BillEditorState }) => {
  const { draft, addProduct, save, isSaving } = state
  const kind = BILL_KINDS[draft.kind]

  return (
    <Flex gap="4" align="flex-start" direction={{ base: 'column', xl: 'row' }}>
      <Stack flex="1" gap="4" minW="0" w="full">
        <Panel title="Items">
          <Box px="5" pb="4">
            <ProductPicker
              clearOnSelect
              placeholder="Search a product to add it"
              onSelect={addProduct}
            />
          </Box>
          {draft.lines.length === 0 ? (
            <EmptyState
              icon={PackageSearch}
              title="No items yet"
              text="Search above to add the first one."
            />
          ) : (
            draft.lines.map((line) => <Line key={line.key} line={line} state={state} />)
          )}
        </Panel>
        <Panel title="More details">
          <Box px="5" pb="5">
            <ExtrasPart state={state} />
          </Box>
        </Panel>
      </Stack>

      <Stack
        w={{ base: 'full', xl: '370px' }}
        flexShrink={0}
        gap="4"
        position={{ xl: 'sticky' }}
        top="88px"
      >
        <Panel title={kind.partyLabel}>
          <Stack px="5" pb="5" gap="4">
            <PartyPart state={state} />
            <BillInfoPart state={state} />
          </Stack>
        </Panel>
        <Panel title="Payment">
          <Stack px="5" pb="5" gap="5">
            <PaymentPart state={state} />
            <TotalsPart state={state} />
            <Button h="48px" loading={isSaving} onClick={save}>
              {kind.saveLabel}
            </Button>
          </Stack>
        </Panel>
      </Stack>
    </Flex>
  )
}
