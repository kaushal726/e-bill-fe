import { Box, Button, Center, HStack, IconButton, SimpleGrid, Stack, Text } from '@chakra-ui/react'
import { ChevronDown, Minus, Plus } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Panel } from '@/components/data/Panel'
import {
  NumberField,
  QUANTITY_DECIMALS,
  Segments,
  SelectField,
  type Option,
} from '@/components/form/fields'
import { ResponsiveModal } from '@/components/form/ResponsiveModal'
import { ProductPicker } from '@/components/products/ProductPicker'
import type { DiscountType } from '@/types/models'
import { lineTotals, type BillLine } from '@/utils/billMath'
import { formatMoney, formatQty, pluralize, roundQty, toNumber } from '@/utils/format'
import { BILL_KINDS } from './billKinds'
import { BillInfoPart, ExtrasPart, PartyPart, PaymentPart, TotalsPart } from './parts'
import type { BillEditorState } from './useBillDraft'

const DISCOUNT_UNITS: Option<DiscountType>[] = [
  { value: 'percentage', label: '% off' },
  { value: 'absolute', label: '₹ off' },
]
const GST_MODES: Option<'add' | 'incl'>[] = [
  { value: 'add', label: 'Add on top' },
  { value: 'incl', label: 'Included' },
]

type LineProps = { line: BillLine; state: BillEditorState }

const LineSheet = ({ line, state, onClose }: LineProps & { onClose: () => void }) => {
  const set = (changes: Partial<BillLine>) => state.changeLine(line.key, changes)
  return (
    <ResponsiveModal
      open
      onClose={onClose}
      title={line.name}
      footer={
        <>
          <Button
            variant="outline"
            color="bad"
            onClick={() => {
              state.removeLine(line.key)
              onClose()
            }}
          >
            Remove
          </Button>
          <Button onClick={onClose}>Done</Button>
        </>
      }
    >
      <SimpleGrid columns={2} gap="4">
        <NumberField
          label="Quantity"
          decimals={QUANTITY_DECIMALS}
          suffix={line.unit}
          value={line.quantity}
          hint={line.available === undefined ? undefined : `${formatQty(line.available)} in stock`}
          onChange={(quantity) => set({ quantity })}
        />
        <NumberField
          label="Price"
          prefix="₹"
          value={line.price}
          onChange={(price) => set({ price })}
        />
        <NumberField
          label="Discount"
          value={line.discountValue}
          onChange={(discountValue) => set({ discountValue })}
        />
        <SelectField
          label="Discount in"
          value={line.discountType}
          options={DISCOUNT_UNITS}
          onChange={(discountType) => set({ discountType })}
        />
      </SimpleGrid>
      <Stack mt="4" gap="3">
        <NumberField
          label="GST"
          suffix="%"
          value={line.gstPercentage}
          onChange={(gstPercentage) => set({ gstPercentage })}
        />
        {state.draft.kind === 'sale' && (
          <Segments
            fill
            label="GST type"
            value={line.gstInclusive ? 'incl' : 'add'}
            options={GST_MODES}
            onChange={(mode) => set({ gstInclusive: mode === 'incl' })}
          />
        )}
      </Stack>
      <HStack justify="space-between" mt="5" mb="2" fontWeight="700">
        <Text>Item total</Text>
        <Text>{formatMoney(lineTotals(line).total)}</Text>
      </HStack>
    </ResponsiveModal>
  )
}

const StepButton = ({
  label,
  onClick,
  children,
}: {
  label: string
  onClick: () => void
  children: ReactNode
}) => (
  <IconButton aria-label={label} variant="ghost" boxSize="40px" minW="40px" onClick={onClick}>
    {children}
  </IconButton>
)

const LineRow = ({ line, state }: LineProps) => {
  const [isOpen, setOpen] = useState(false)
  const quantity = toNumber(line.quantity)
  const isShort = line.available !== undefined && quantity > line.available
  const step = (by: number) => {
    const next = roundQty(quantity + by)
    if (next <= 0) state.removeLine(line.key)
    else state.changeLine(line.key, { quantity: String(next) })
  }

  return (
    <HStack px="4" py="3" gap="3" borderTopWidth="1px" borderColor="line">
      <Box as="button" flex="1" minW="0" textAlign="left" onClick={() => setOpen(true)}>
        <Text fontSize="sm" fontWeight="600" lineClamp={2}>
          {line.name}
        </Text>
        <Text fontSize="xs" color={isShort ? 'bad' : 'ink.muted'}>
          {isShort
            ? `Only ${formatQty(line.available)} ${line.unit} in stock`
            : `${formatMoney(toNumber(line.price))} each, tap to edit`}
        </Text>
      </Box>
      <Stack align="flex-end" gap="1">
        <Text fontSize="sm" fontWeight="700" fontVariantNumeric="tabular-nums">
          {formatMoney(lineTotals(line).total)}
        </Text>
        <HStack gap="0" borderWidth="1px" borderColor="line.strong" borderRadius="12px">
          <StepButton label="One less" onClick={() => step(-1)}>
            <Minus size={15} />
          </StepButton>
          <Text minW="28px" textAlign="center" fontSize="sm" fontWeight="700">
            {line.quantity || '0'}
          </Text>
          <StepButton label="One more" onClick={() => step(1)}>
            <Plus size={15} />
          </StepButton>
        </HStack>
      </Stack>
      {isOpen && <LineSheet line={line} state={state} onClose={() => setOpen(false)} />}
    </HStack>
  )
}

const MoreDetails = ({ state }: { state: BillEditorState }) => {
  const [isOpen, setOpen] = useState(false)
  return (
    <Panel>
      <HStack
        as="button"
        w="full"
        px="4"
        minH="52px"
        justify="space-between"
        aria-expanded={isOpen}
        onClick={() => setOpen(!isOpen)}
      >
        <Text fontWeight="600" fontSize="sm">
          Date, bill number and more
        </Text>
        <Center transform={isOpen ? 'rotate(180deg)' : undefined} transition="transform 150ms">
          <ChevronDown size={18} aria-hidden />
        </Center>
      </HStack>
      {isOpen && (
        <Stack px="4" pb="4" gap="4">
          <BillInfoPart state={state} />
          <ExtrasPart state={state} />
        </Stack>
      )}
    </Panel>
  )
}

/** Phones: a basket you tap through, with the total always in reach at the bottom. */
export const PhoneBill = ({ state }: { state: BillEditorState }) => {
  const { draft, totals, left, paid, addProduct, save, isSaving } = state
  const kind = BILL_KINDS[draft.kind]

  return (
    <Stack gap="3" pb="84px">
      <Panel p="4">
        <PartyPart state={state} />
      </Panel>
      <Panel>
        <Box p="4">
          <ProductPicker
            clearOnSelect
            placeholder="Search a product to add it"
            onSelect={addProduct}
          />
        </Box>
        {draft.lines.map((line) => (
          <LineRow key={line.key} line={line} state={state} />
        ))}
      </Panel>
      {draft.lines.length > 0 && (
        <Panel p="4">
          <Stack gap="5">
            <PaymentPart state={state} />
            <TotalsPart state={state} />
          </Stack>
        </Panel>
      )}
      <MoreDetails state={state} />

      <HStack
        position="fixed"
        insetX="0"
        bottom="0"
        zIndex="docked"
        bg="navy"
        color="white"
        px="4"
        pt="3"
        pb="calc(12px + env(safe-area-inset-bottom))"
        borderTopRadius="22px"
        gap="4"
      >
        <Box flex="1" minW="0">
          <Text
            fontSize="lg"
            fontWeight="800"
            letterSpacing="-0.02em"
            fontVariantNumeric="tabular-nums"
          >
            {formatMoney(totals.total)}
          </Text>
          <Text fontSize="xs" color="whiteAlpha.700" truncate>
            {paid > 0 && left > 0
              ? `${formatMoney(left)} left`
              : pluralize(draft.lines.length, 'item')}
          </Text>
        </Box>
        <Button h="48px" px="6" bg="warm" _hover={{ bg: 'warm' }} loading={isSaving} onClick={save}>
          {kind.saveLabel}
        </Button>
      </HStack>
    </Stack>
  )
}
